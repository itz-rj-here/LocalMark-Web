import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUILT_IN_PRESETS,
  DEFAULT_WATERMARK_SETTINGS,
  calculateLogoPlacement,
  calculateTargetDimensions,
  classifyResolutionGroup,
  createStoreZipArchive,
  evaluateSmartWarnings,
  formatOutputFilename,
  getEffectiveDimensions,
  getMergedSettingsForGroup,
  resolveCollisionFilename,
} from './watermarkEngine';

test('getEffectiveDimensions swaps width and height for EXIF orientation 5, 6, 7, 8 when rawWidth >= rawHeight', () => {
  assert.deepEqual(getEffectiveDimensions(6000, 4000, 6), { width: 4000, height: 6000 });
  assert.deepEqual(getEffectiveDimensions(6000, 4000, 8), { width: 4000, height: 6000 });
  assert.deepEqual(getEffectiveDimensions(6000, 4000, 1), { width: 6000, height: 4000 });
  assert.deepEqual(getEffectiveDimensions(4000, 6000, 6), { width: 4000, height: 6000 });
});

test('classifyResolutionGroup categorizes all 10 resolution groups in exact priority order', () => {
  // 1. Panoramic >= 2.05
  assert.equal(classifyResolutionGroup(5000, 2000), 'Panoramic');
  // 2. Square 1:1 (0.93 to 1.07)
  assert.equal(classifyResolutionGroup(1080, 1080), 'Square 1:1');
  assert.equal(classifyResolutionGroup(1000, 1050), 'Square 1:1');
  // 3. Portrait 9:16 (0.50 to 0.60)
  assert.equal(classifyResolutionGroup(1080, 1920), 'Portrait 9:16');
  // 4. Portrait 3:4 / 2:3 (0.60 to 0.92) — including 4000x6000 phone portrait before 4K check!
  assert.equal(classifyResolutionGroup(4000, 6000), 'Portrait 3:4 / 2:3');
  // Also raw 6000x4000 with EXIF orientation 6 must become 4000x6000 Portrait 3:4 / 2:3
  assert.equal(classifyResolutionGroup(6000, 4000, 6), 'Portrait 3:4 / 2:3');
  // 5. Portrait Ultra-Tall (< 0.50)
  assert.equal(classifyResolutionGroup(800, 2200), 'Portrait Ultra-Tall');
  // 6. Very Small (both < 800px)
  assert.equal(classifyResolutionGroup(640, 480), 'Very Small');
  // 7. Very Large (4K+) (landscape with dimension >= 4000px)
  assert.equal(classifyResolutionGroup(4096, 2304), 'Very Large (4K+)');
  assert.equal(classifyResolutionGroup(6000, 4000, 1), 'Very Large (4K+)');
  // 8. Landscape 16:9 (1.68 to 1.86)
  assert.equal(classifyResolutionGroup(1920, 1080), 'Landscape 16:9');
  assert.equal(classifyResolutionGroup(2560, 1440), 'Landscape 16:9');
  // 9. Landscape Standard (4:3, 3:2, etc.)
  assert.equal(classifyResolutionGroup(2400, 1600), 'Landscape Standard');
  // 10. Corrupted
  assert.equal(classifyResolutionGroup(0, 0), 'Corrupted');
  assert.equal(classifyResolutionGroup(1920, 1080, 1, true), 'Corrupted');
});

test('BUILT_IN_PRESETS contains all 5 required presets', () => {
  assert.equal(BUILT_IN_PRESETS.length, 5);
  const names = BUILT_IN_PRESETS.map((p) => p.name);
  assert.deepEqual(names, [
    'Photographer Signature',
    'Anti-Theft Diagonal Grid',
    'Confidential Center Stamp',
    'Discreet Footer Copyright',
    'Social Media Proof',
  ]);
});

test('getMergedSettingsForGroup applies per-group overrides accurately', () => {
  const settings = {
    ...DEFAULT_WATERMARK_SETTINGS,
    groupOverrides: {
      'Portrait 3:4 / 2:3': {
        position: 'bottom-center' as const,
        scale: 14,
      },
    },
  };
  const portraitMerged = getMergedSettingsForGroup(settings, 'Portrait 3:4 / 2:3');
  assert.equal(portraitMerged.position, 'bottom-center');
  assert.equal(portraitMerged.scale, 14);
  assert.equal(portraitMerged.opacity, 80);

  const landscapeMerged = getMergedSettingsForGroup(settings, 'Landscape 16:9');
  assert.equal(landscapeMerged.position, 'bottom-right');
  assert.equal(landscapeMerged.scale, 18);
});

test('calculateLogoPlacement computes relative and fixed pixel watermark dimensions and margins', () => {
  const placement = calculateLogoPlacement(2000, 1000, DEFAULT_WATERMARK_SETTINGS, 2.0);
  // Shorter side = 1000, scale = 18% -> width = 180, height = 90
  assert.equal(placement.width, 180);
  assert.equal(placement.height, 90);
  // Margin = 3% of shorter side (1000) = 30px
  assert.equal(placement.marginPx, 30);
  // Bottom-right: x = 2000 - 180 - 30 = 1790, y = 1000 - 90 - 30 = 880
  assert.equal(placement.x, 1790);
  assert.equal(placement.y, 880);
});

test('evaluateSmartWarnings flags tiny watermark, >20% coverage, clipped boundary, and corrupted files', () => {
  const logo = {
    name: 'logo.png',
    dataUrl: 'data:image/png;base64,',
    width: 400,
    height: 200,
    sizeBytes: 1200,
    mimeType: 'image/png',
  };

  // Corrupted file
  const corruptedWarnings = evaluateSmartWarnings(
    { width: 0, height: 0, group: 'Corrupted', isCorrupted: true },
    DEFAULT_WATERMARK_SETTINGS,
    logo
  );
  assert.equal(corruptedWarnings.some((w) => w.id === 'corrupted_file'), true);

  // Tiny watermark
  const tinySettings = { ...DEFAULT_WATERMARK_SETTINGS, scale: 1 };
  const tinyWarnings = evaluateSmartWarnings(
    { width: 1000, height: 1000, group: 'Square 1:1' },
    tinySettings,
    logo
  );
  assert.equal(tinyWarnings.some((w) => w.id === 'tiny_watermark'), true);

  // Over 20% coverage
  const hugeSettings = { ...DEFAULT_WATERMARK_SETTINGS, scale: 75 };
  const hugeWarnings = evaluateSmartWarnings(
    { width: 1000, height: 1000, group: 'Square 1:1' },
    hugeSettings,
    logo
  );
  assert.equal(hugeWarnings.some((w) => w.id === 'large_coverage'), true);

  // Clipped boundary
  const clippedSettings = { ...DEFAULT_WATERMARK_SETTINGS, offsetX: 40 };
  const clippedWarnings = evaluateSmartWarnings(
    { width: 1000, height: 1000, group: 'Square 1:1' },
    clippedSettings,
    logo
  );
  assert.equal(clippedWarnings.some((w) => w.id === 'clipped_boundary'), true);
});

test('formatOutputFilename and resolveCollisionFilename handle tokens and duplicate collisions', () => {
  const formatted = formatOutputFilename(
    '{name}_watermarked_{date}_{index}.{ext}',
    'wedding_shoot.JPG',
    'webp',
    7,
    false,
    '2026-10-22'
  );
  assert.equal(formatted, 'wedding_shoot_watermarked_2026-10-22_007.webp');

  const used = new Set<string>();
  assert.equal(resolveCollisionFilename('photo_watermarked.jpg', used), 'photo_watermarked.jpg');
  assert.equal(resolveCollisionFilename('photo_watermarked.jpg', used), 'photo_watermarked_2.jpg');
  assert.equal(resolveCollisionFilename('photo_watermarked.jpg', used), 'photo_watermarked_3.jpg');
});

test('calculateTargetDimensions scales down proportionally when resizeEnabled is true', () => {
  assert.deepEqual(calculateTargetDimensions(4000, 2000, true, 2000, 1440), {
    width: 2000,
    height: 1000,
  });
  assert.deepEqual(calculateTargetDimensions(1920, 1080, false, 1280, 720), {
    width: 1920,
    height: 1080,
  });
});

test('createStoreZipArchive produces a valid PKZIP buffer with EOCD signature', () => {
  const zipBytes = createStoreZipArchive([
    { name: 'test_001.txt', data: new TextEncoder().encode('LocalMark Offline ZIP Test') },
  ]);
  // Check local header signature PK\x03\x04
  assert.equal(zipBytes[0], 0x50);
  assert.equal(zipBytes[1], 0x4b);
  assert.equal(zipBytes[2], 0x03);
  assert.equal(zipBytes[3], 0x04);
  // Check EOCD signature PK\x05\x06 at end - 22
  const eocdOffset = zipBytes.length - 22;
  assert.equal(zipBytes[eocdOffset], 0x50);
  assert.equal(zipBytes[eocdOffset + 1], 0x4b);
  assert.equal(zipBytes[eocdOffset + 2], 0x05);
  assert.equal(zipBytes[eocdOffset + 3], 0x06);
});

import {
  DEFAULT_SOUND_SETTINGS,
  evaluateBatchSoundTrigger,
  getSoundSynthesizerNotes,
} from './soundAlerts';

test('evaluateBatchSoundTrigger respects enabled state, large-batch threshold, and critical error priority', () => {
  // Default enabled: plays completion sound on clean batch
  assert.equal(
    evaluateBatchSoundTrigger(DEFAULT_SOUND_SETTINGS, 'batch_complete', 10, 0),
    'completion'
  );

  // Critical error during batch triggers error sound
  assert.equal(
    evaluateBatchSoundTrigger(DEFAULT_SOUND_SETTINGS, 'critical_error', 10, 1),
    'error'
  );

  // Batch finishing with failed items triggers error sound when playOnCriticalError is true
  assert.equal(
    evaluateBatchSoundTrigger(DEFAULT_SOUND_SETTINGS, 'batch_complete', 10, 2),
    'error'
  );

  // Large batch threshold filter suppresses completion sound for small batches when onlyLargeBatches is true
  const largeOnlySettings = {
    ...DEFAULT_SOUND_SETTINGS,
    onlyLargeBatches: true,
    largeBatchMinItems: 50,
  };
  assert.equal(
    evaluateBatchSoundTrigger(largeOnlySettings, 'batch_complete', 10, 0),
    null
  );
  assert.equal(
    evaluateBatchSoundTrigger(largeOnlySettings, 'batch_complete', 50, 0),
    'completion'
  );

  // Disabled master toggle returns null
  assert.equal(
    evaluateBatchSoundTrigger({ ...DEFAULT_SOUND_SETTINGS, enabled: false }, 'batch_complete', 100, 0),
    null
  );
});

import {
  getExactResolutionKey,
  getMergedSettingsForItem,
  groupItemsByExactResolution,
} from './watermarkEngine';

test('getSoundSynthesizerNotes returns valid acoustic envelopes for all themes', () => {
  for (const theme of ['studio_chime', 'windows_chord', 'minimal_pulse'] as const) {
    const compNotes = getSoundSynthesizerNotes('completion', theme);
    const errNotes = getSoundSynthesizerNotes('error', theme);
    assert.equal(compNotes.length >= 2, true);
    assert.equal(errNotes.length >= 2, true);
    assert.equal(compNotes[0].freqHz > 0, true);
    assert.equal(errNotes[0].freqHz > 0, true);
  }
});

test('groupItemsByExactResolution and getMergedSettingsForItem support exact WxH resolution groups and 100% quality defaults', () => {
  assert.equal(DEFAULT_WATERMARK_SETTINGS.output.quality, 1.0);
  assert.equal(DEFAULT_WATERMARK_SETTINGS.output.preserveOriginalQuality, true);

  const key2560 = getExactResolutionKey(2560, 1440);
  assert.equal(key2560, 'RES:2560x1440');

  const mockItems = [
    {
      id: 'img_1',
      name: 'a.jpg',
      path: 'a.jpg',
      mediaType: 'image' as const,
      mimeType: 'image/jpeg',
      sizeBytes: 1000,
      rawWidth: 2560,
      rawHeight: 1440,
      width: 2560,
      height: 1440,
      exif: {},
      group: 'Landscape 16:9' as const,
      thumbnailUrl: '',
      status: 'waiting' as const,
      progress: 0,
    },
    {
      id: 'img_2',
      name: 'b.jpg',
      path: 'b.jpg',
      mediaType: 'image' as const,
      mimeType: 'image/jpeg',
      sizeBytes: 1000,
      rawWidth: 2560,
      rawHeight: 1440,
      width: 2560,
      height: 1440,
      exif: {},
      group: 'Landscape 16:9' as const,
      thumbnailUrl: '',
      status: 'waiting' as const,
      progress: 0,
    },
  ];

  const buckets = groupItemsByExactResolution(mockItems);
  assert.equal(buckets.length, 1);
  assert.equal(buckets[0].key, 'RES:2560x1440');
  assert.equal(buckets[0].count, 2);

  const settingsWithBothOverrides = {
    ...DEFAULT_WATERMARK_SETTINGS,
    groupOverrides: {
      'Landscape 16:9': { scale: 24, position: 'top-left' as const },
      'RES:2560x1440': { scale: 32 },
    },
  };

  // Exact resolution override (scale 32) takes precedence over category override (scale 24) while inheriting position 'top-left'
  const merged = getMergedSettingsForItem(settingsWithBothOverrides, mockItems[0]);
  assert.equal(merged.scale, 32);
  assert.equal(merged.position, 'top-left');

  // getMergedSettingsForGroup with parentCategoryGroup matches getMergedSettingsForItem
  const scopeMerged = getMergedSettingsForGroup(
    settingsWithBothOverrides,
    'RES:2560x1440',
    'Landscape 16:9'
  );
  assert.equal(scopeMerged.scale, 32);
  assert.equal(scopeMerged.position, 'top-left');
});

import {
  parseIsoBmffVideoMetadata,
  rebrandMp4ToMov,
  sanitizeFilenameForFs,
} from './watermarkEngine';

test('groupItemsByExactResolution tracks both imageCount and videoCount per exact resolution', () => {
  const mixed = [
    {
      id: 'img_1',
      name: 'frame.jpg',
      path: 'frame.jpg',
      mediaType: 'image' as const,
      mimeType: 'image/jpeg',
      sizeBytes: 1000,
      rawWidth: 1920,
      rawHeight: 1080,
      width: 1920,
      height: 1080,
      exif: {},
      group: 'Landscape 16:9' as const,
      thumbnailUrl: '',
      status: 'waiting' as const,
      progress: 0,
    },
    {
      id: 'vid_1',
      name: 'clip.mov',
      path: 'clip.mov',
      mediaType: 'video' as const,
      mimeType: 'video/quicktime',
      sizeBytes: 5000,
      rawWidth: 1920,
      rawHeight: 1080,
      width: 1920,
      height: 1080,
      exif: {},
      group: 'Landscape 16:9' as const,
      thumbnailUrl: '',
      status: 'waiting' as const,
      progress: 0,
    },
  ];
  const buckets = groupItemsByExactResolution(mixed);
  assert.equal(buckets.length, 1);
  assert.equal(buckets[0].count, 2);
  assert.equal(buckets[0].imageCount, 1);
  assert.equal(buckets[0].videoCount, 1);
});

test('formatOutputFilename supports JPG/PNG image conversion and MP4/MOV video conversion', () => {
  assert.equal(
    formatOutputFilename('{name}_wm.{ext}', 'photo.webp', 'jpeg', 1, false, '2026-12-10', 'original'),
    'photo_wm.jpg'
  );
  assert.equal(
    formatOutputFilename('{name}_wm.{ext}', 'photo.jpg', 'png', 1, false, '2026-12-10', 'original'),
    'photo_wm.png'
  );
  assert.equal(
    formatOutputFilename('{name}_wm.{ext}', 'reel.mp4', 'original', 1, true, '2026-12-10', 'mov'),
    'reel_wm.mov'
  );
  assert.equal(
    formatOutputFilename('{name}_wm.{ext}', 'camera.mov', 'original', 1, true, '2026-12-10', 'mp4'),
    'camera_wm.mp4'
  );
  assert.equal(
    formatOutputFilename('{name}_wm.{ext}', 'camera.mov', 'original', 1, true, '2026-12-10', 'original'),
    'camera_wm.mov'
  );
});

test('sanitizeFilenameForFs strips illegal OS/FSAPI characters cleanly', () => {
  assert.equal(sanitizeFilenameForFs('shoot:01/test*file?.jpg'), 'shoot_01_test_file_.jpg');
  const used = new Set<string>();
  assert.equal(resolveCollisionFilename('a/b:c.png', used), 'a_b_c.png');
  assert.equal(resolveCollisionFilename('a/b:c.png', used), 'a_b_c_2.png');
});

test('parseIsoBmffVideoMetadata reads MP4/MOV dimensions and 90-degree rotation matrix, and rebrandMp4ToMov sets qt brand', () => {
  // Construct minimal valid ISOBMFF buffer: ftyp + moov(mvhd + trak(tkhd))
  const buildMiniMp4 = (w: number, h: number, rotated90: boolean): Uint8Array => {
    const tkhdSize = 8 + 84; // 8-byte header + 84-byte v0 tkhd payload
    const trakSize = 8 + tkhdSize;
    const mvhdSize = 8 + 20;
    const moovSize = 8 + mvhdSize + trakSize;
    const ftypSize = 16;
    const buf = new Uint8Array(ftypSize + moovSize);
    const view = new DataView(buf.buffer);
    const writeType = (off: number, s: string) => {
      for (let i = 0; i < 4; i++) buf[off + i] = s.charCodeAt(i);
    };

    // ftyp box ('isom')
    view.setUint32(0, ftypSize, false);
    writeType(4, 'ftyp');
    writeType(8, 'isom');
    view.setUint32(12, 512, false);

    // moov box
    let p = ftypSize;
    view.setUint32(p, moovSize, false);
    writeType(p + 4, 'moov');
    p += 8;

    // mvhd box (timescale=1000, duration=15000 -> 15s)
    view.setUint32(p, mvhdSize, false);
    writeType(p + 4, 'mvhd');
    view.setUint32(p + 8 + 12, 1000, false);
    view.setUint32(p + 8 + 16, 15000, false);
    p += mvhdSize;

    // trak box
    view.setUint32(p, trakSize, false);
    writeType(p + 4, 'trak');
    p += 8;

    // tkhd box (v0)
    view.setUint32(p, tkhdSize, false);
    writeType(p + 4, 'tkhd');
    const payload = p + 8;
    const matrixOff = payload + 40;
    if (rotated90) {
      // 90° rotation matrix: [0, 1, 0, -1, 0, 0, ...]
      view.setInt32(matrixOff, 0, false);
      view.setInt32(matrixOff + 4, 1 << 16, false);
      view.setInt32(matrixOff + 12, -(1 << 16), false);
      view.setInt32(matrixOff + 16, 0, false);
    } else {
      // Identity matrix: [1, 0, 0, 0, 1, 0, ...]
      view.setInt32(matrixOff, 1 << 16, false);
      view.setInt32(matrixOff + 16, 1 << 16, false);
    }
    view.setUint32(payload + 76, w * 65536, false);
    view.setUint32(payload + 80, h * 65536, false);
    return buf;
  };

  const landscapeMp4 = buildMiniMp4(1920, 1080, false);
  const meta1 = parseIsoBmffVideoMetadata(landscapeMp4);
  assert.deepEqual(meta1, { width: 1920, height: 1080, durationSec: 15 });

  const portraitPhoneMov = buildMiniMp4(1920, 1080, true);
  const meta2 = parseIsoBmffVideoMetadata(portraitPhoneMov);
  assert.deepEqual(meta2, { width: 1080, height: 1920, durationSec: 15 });

  const rebranded = rebrandMp4ToMov(landscapeMp4);
  assert.equal(String.fromCharCode(rebranded[8], rebranded[9], rebranded[10], rebranded[11]), 'qt  ');
});

import {
  formatCameraDisplayName,
  formatExifDate,
  hasDynamicExifTags,
  parseExifFromJpegBytes,
  resolveWatermarkText,
} from './watermarkEngine';

test('resolveWatermarkText substitutes EXIF metadata tags, deduplicates make/model, and cleans orphan separators', () => {
  assert.equal(formatCameraDisplayName('Canon', 'Canon EOS R5'), 'Canon EOS R5');
  assert.equal(formatCameraDisplayName('Sony', 'ILCE-7RM5'), 'Sony ILCE-7RM5');
  assert.equal(formatExifDate('2026:10:20 14:35:09', false), '2026-10-20');
  assert.equal(formatExifDate('2026:10:20 14:35:09', true), '2026-10-20 14:35');
  assert.equal(hasDynamicExifTags('{camera} · {shutter}'), true);
  assert.equal(hasDynamicExifTags('© Studio Watermark'), false);

  const fullPhoto = {
    name: 'sunset_0421.JPG',
    width: 6000,
    height: 4000,
    exif: {
      make: 'Canon',
      model: 'Canon EOS R5',
      lens: 'RF 85mm F1.2L',
      shutterSpeed: '1/1000s',
      aperture: 'f/2.8',
      iso: 400,
      focalLength: '85mm',
      dateTaken: '2026:10:20 14:35:09',
    },
  };

  assert.equal(
    resolveWatermarkText('{camera} · {focal} · {aperture} · {shutter} · {iso}', fullPhoto),
    'Canon EOS R5 · 85mm · f/2.8 · 1/1000s · ISO 400'
  );

  // Explicit "ISO {iso}" should not double up to "ISO ISO 400"
  assert.equal(
    resolveWatermarkText('{camera} · ISO {iso} · {date}', fullPhoto),
    'Canon EOS R5 · ISO 400 · 2026-10-20'
  );

  // Multi-line template + resolution + filename
  assert.equal(
    resolveWatermarkText('{camera} · {lens}\n{shutter} · {datetime} · {resolution} · {filename}', fullPhoto),
    'Canon EOS R5 · RF 85mm F1.2L\n1/1000s · 2026-10-20 14:35 · 6000×4000 · sunset_0421'
  );

  // Partial EXIF cleans up consecutive and leading/trailing separators cleanly
  const partialPhoto = {
    name: 'phone.jpg',
    width: 4032,
    height: 3024,
    exif: {
      model: 'Pixel 9 Pro',
      dateTaken: '2026:11:02 09:15:00',
    },
  };
  assert.equal(
    resolveWatermarkText('{camera} · {focal} · {aperture} · {shutter} · {iso} · {date}', partialPhoto),
    'Pixel 9 Pro · 2026-11-02'
  );

  // Missing EXIF yields empty string for pure EXIF template and triggers smart warning
  const noExifPhoto = {
    name: 'screenshot.png',
    width: 1920,
    height: 1080,
    group: 'Landscape 16:9' as const,
    exif: {},
  };
  assert.equal(resolveWatermarkText('{camera} · {shutter} · {date}', noExifPhoto), '');

  const exifSettings = {
    ...DEFAULT_WATERMARK_SETTINGS,
    watermarkType: 'text' as const,
    text: '{camera} · {shutter} · {date}',
  };
  const missingWarnings = evaluateSmartWarnings(noExifPhoto, exifSettings, null);
  assert.equal(missingWarnings.some((w) => w.id === 'missing_exif_for_tags'), true);

  const presentWarnings = evaluateSmartWarnings(
    { ...fullPhoto, group: 'Very Large (4K+)' as const },
    exifSettings,
    null
  );
  assert.equal(presentWarnings.some((w) => w.id === 'missing_exif_for_tags'), false);
});

test('parseExifFromJpegBytes reads short inline ASCII (<=4 chars), shutter, aperture, ISO, focal length, and date taken', () => {
  // Build a minimal valid JPEG with APP1 EXIF segment (little-endian TIFF)
  const buf = new Uint8Array(512);
  const view = new DataView(buf.buffer);
  const writeAscii = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) buf[offset + i] = str.charCodeAt(i);
    buf[offset + str.length] = 0;
  };

  // SOI
  buf[0] = 0xff;
  buf[1] = 0xd8;
  // APP1 marker
  buf[2] = 0xff;
  buf[3] = 0xe1;
  // Exif\0\0
  writeAscii(6, 'Exif');
  buf[10] = 0;
  buf[11] = 0;

  const tiffStart = 12;
  // Little-endian 'II', magic 42, IFD0 offset = 8
  buf[tiffStart] = 0x49;
  buf[tiffStart + 1] = 0x49;
  view.setUint16(tiffStart + 2, 42, true);
  view.setUint32(tiffStart + 4, 8, true);

  // IFD0 at tiffStart + 8 (3 entries: Make="DJI\0" inline, Model="Mavic 3 Pro\0", ExifIFD ptr)
  const ifd0 = tiffStart + 8;
  view.setUint16(ifd0, 3, true);
  let e = ifd0 + 2;

  // Entry 1: Make (0x010f), ASCII(2), count=4 -> inline "DJI\0"
  view.setUint16(e, 0x010f, true);
  view.setUint16(e + 2, 2, true);
  view.setUint32(e + 4, 4, true);
  writeAscii(e + 8, 'DJI');
  e += 12;

  // Entry 2: Model (0x0110), ASCII(2), count=12 -> offset 100
  const modelRel = 100;
  view.setUint16(e, 0x0110, true);
  view.setUint16(e + 2, 2, true);
  view.setUint32(e + 4, 12, true);
  view.setUint32(e + 8, modelRel, true);
  writeAscii(tiffStart + modelRel, 'Mavic 3 Pro');
  e += 12;

  // Entry 3: ExifSubIFD (0x8769), LONG(4), count=1 -> offset 140
  const exifIfdRel = 140;
  view.setUint16(e, 0x8769, true);
  view.setUint16(e + 2, 4, true);
  view.setUint32(e + 4, 1, true);
  view.setUint32(e + 8, exifIfdRel, true);

  // ExifSubIFD at tiffStart + 140 (5 entries: ExposureTime, FNumber, ISO, DateTimeOriginal, FocalLength)
  const subIfd = tiffStart + exifIfdRel;
  view.setUint16(subIfd, 5, true);
  let se = subIfd + 2;
  let dataRel = 240;

  // ExposureTime (0x829a) = 1/500
  view.setUint16(se, 0x829a, true);
  view.setUint16(se + 2, 5, true);
  view.setUint32(se + 4, 1, true);
  view.setUint32(se + 8, dataRel, true);
  view.setUint32(tiffStart + dataRel, 1, true);
  view.setUint32(tiffStart + dataRel + 4, 500, true);
  dataRel += 8;
  se += 12;

  // FNumber (0x829d) = 28/10 -> f/2.8
  view.setUint16(se, 0x829d, true);
  view.setUint16(se + 2, 5, true);
  view.setUint32(se + 4, 1, true);
  view.setUint32(se + 8, dataRel, true);
  view.setUint32(tiffStart + dataRel, 28, true);
  view.setUint32(tiffStart + dataRel + 4, 10, true);
  dataRel += 8;
  se += 12;

  // ISO (0x8827) = 200
  view.setUint16(se, 0x8827, true);
  view.setUint16(se + 2, 3, true);
  view.setUint32(se + 4, 1, true);
  view.setUint16(se + 8, 200, true);
  se += 12;

  // DateTimeOriginal (0x9003) = "2026:10:20 17:45:12\0"
  view.setUint16(se, 0x9003, true);
  view.setUint16(se + 2, 2, true);
  view.setUint32(se + 4, 20, true);
  view.setUint32(se + 8, dataRel, true);
  writeAscii(tiffStart + dataRel, '2026:10:20 17:45:12');
  dataRel += 24;
  se += 12;

  // FocalLength (0x920a) = 24/1 -> 24mm
  view.setUint16(se, 0x920a, true);
  view.setUint16(se + 2, 5, true);
  view.setUint32(se + 4, 1, true);
  view.setUint32(se + 8, dataRel, true);
  view.setUint32(tiffStart + dataRel, 24, true);
  view.setUint32(tiffStart + dataRel + 4, 1, true);
  dataRel += 8;

  const segLength = tiffStart + dataRel - 4;
  view.setUint16(4, segLength, false);
  // EOI
  buf[tiffStart + dataRel] = 0xff;
  buf[tiffStart + dataRel + 1] = 0xd9;

  const parsed = parseExifFromJpegBytes(buf.subarray(0, tiffStart + dataRel + 2));
  assert.equal(parsed.make, 'DJI');
  assert.equal(parsed.model, 'Mavic 3 Pro');
  assert.equal(parsed.shutterSpeed, '1/500s');
  assert.equal(parsed.aperture, 'f/2.8');
  assert.equal(parsed.iso, 200);
  assert.equal(parsed.focalLength, '24mm');
  assert.equal(parsed.dateTaken, '2026:10:20 17:45:12');
});




