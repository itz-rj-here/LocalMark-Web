# Privacy Policy — LocalMark

**Effective Date:** December 2026  
**Author:** [Itz RJ](https://github.com/itz-rj-here)

LocalMark is a **100% client-side, offline-first bulk image and video watermarking studio**. Protecting your creative work and personal files is the core foundation of this application.

---

## 1. Zero Cloud Uploads & Local-Only Processing

- **All media stays on your device.** Every photo, video, and watermark logo you import is processed strictly inside your web browser's local memory using standard browser APIs (HTML5 Canvas, MediaRecorder, Blob URLs, and the File System Access API).
- **No backend media servers.** LocalMark never uploads, transmits, logs, or stores your images, videos, logos, or exported files on any external server or third-party service.

---

## 2. Information We Do Not Collect

LocalMark does **not** collect, track, or share:

- Uploaded or exported media files, thumbnails, or brand logos.
- EXIF camera metadata, location tags, filenames, or directory contents.
- Personal identifiers, user accounts, email addresses, or IP addresses.
- Analytics, crash telemetry, advertising trackers, or third-party tracking cookies.

---

## 3. Local Browser Storage (`localStorage`)

To improve your workflow between sessions, LocalMark saves lightweight UI preferences locally in your browser's `localStorage`:

- **Theme preference** (`localmark_theme_v1`): Dark or Light mode selection.
- **Custom watermark presets** (`localmark_custom_presets_v1`): Only presets you explicitly save.
- **Sound alert preferences** (`localmark_sound_settings_v1`): Toggle state, synthesized tone theme, and volume.
- **Recent folder names** (`localmark_recent_in_folders_v1`, `localmark_recent_out_folders_v1`): Names of folders you have personally selected during import or export.

This information remains exclusively inside your browser on your device and is never sent over the network.

---

## 4. File & Folder Permissions

- Selecting files or folders for import and clicking **Save All to Folder** rely strictly on explicit user actions and native browser permission prompts (such as the File System Access API `readwrite` folder prompt or the browser's multi-file download permission dialog).
- LocalMark cannot access any files or folders on your computer without your direct, per-action approval.

---

## 5. Data Retention & Removal

- Imported media files and rendered watermark outputs exist only in temporary browser memory and are discarded immediately when you click **Clear All**, **Reset All**, refresh, or close your browser tab.
- You may clear locally stored presets and preferences at any time by clearing site data in your browser settings.

---

## 6. Open Source Transparency

LocalMark is distributed under the **MIT License** ([`LICENSE`](./LICENSE)). Anyone can inspect, audit, or self-host the source code to verify these privacy commitments.

For questions or privacy feedback, please reach out via GitHub: [@itz-rj-here](https://github.com/itz-rj-here).
