# LocalMark — 100% Offline Bulk Watermark Studio

[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](./LICENSE)
[![Privacy: 100% Offline](https://img.shields.io/badge/Privacy-100%25%20Offline-10B981.svg)](./PRIVACY.md)
[![Support It'z RJ](https://img.shields.io/badge/SupportKori-Support%20It'z%20RJ-FFDD00?logo=buymeacoffee&logoColor=black)](https://www.supportkori.com/itzrjhere)
[![Built with React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Built with Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

**LocalMark** is a fast, privacy-first, **100% offline bulk image & video watermarking studio** that runs entirely inside your browser. It opens to a clean workspace with **zero preloaded dummy files or logos**, zero cloud uploads, and zero server dependencies—every photo and video is processed locally on your device while preserving **100% of your original resolution and quality**.

Created by **[Itz RJ](https://github.com/itz-rj-here)**.

---

## ✨ Key Features

### 🔒 100% Local & Privacy-First
- **Zero Cloud Uploads**: All imported media files, watermark logos, and exported files remain strictly inside your browser's local memory.
- **Clean Workspace on Launch**: Starts empty with no preloaded sample media, dummy logos, or placeholder paths.
- **Built-in Privacy Policy**: Full transparency accessible in-app (navigation bar & footer) and in [`PRIVACY.md`](./PRIVACY.md).
- **100% Original Resolution & Quality Preserved**: Exports at exact native pixel dimensions (`width × height`) with quality locked at 100% by default.
- **EXIF & Video Rotation Normalization**: Automatically parses camera EXIF orientation tags (`1`–`8`) on images and ISO BMFF (`tkhd`) rotation matrices on MP4/MOV videos so portrait and landscape files always detect exact display dimensions.

### 📂 Step 1: Add Photos, Videos & Watermark Logo
- **Drag-and-Drop Files or Entire Folders**: Recursively imports folders (up to 20 subfolder levels deep, up to 10,000 files per session) across images (`JPEG`, `PNG`, `WebP`, `GIF`, `BMP`, `TIFF`, `HEIC`, `AVIF`, `SVG`) and videos (`MP4`, `WebM`, `MOV`, `OGG`, `MKV`, `M4V`).
- **Automatic Exact Resolution & Aspect-Ratio Grouping**: Detects exact pixel dimensions for every image and video and groups them in two views:
  - **Exact `W × H` Resolution Groups** (e.g., `4000 × 6000`, `1920 × 1080`, `1080 × 1920`) with per-group image & video counts
  - **Aspect Ratio Categories** (`Landscape 16:9`, `Landscape Standard`, `Portrait 9:16`, `Portrait 3:4 / 2:3`, `Portrait Ultra-Tall`, `Square 1:1`, `Panoramic`, `Very Large (4K+)`, `Very Small`)
- **Direct Group Jump (`Edit →`)**: Click `Edit →` on any detected resolution group in Step 1 to jump straight into Step 2 with that exact resolution selected.
- **Custom Logo Upload**: Upload your own transparent `PNG`, `SVG`, `WebP`, or `JPG` brand logo (or use text-only watermarks).

### 🎨 Step 2: Per-Resolution Watermark Configuration
- **Per-Resolution Group Overrides**: Configure global defaults or customize placement, scale, opacity, margin, text, or tiling **independently for each exact `W × H` resolution or aspect category**—so you configure each resolution group once instead of editing every file one by one.
- **Quick Group Navigation**: Includes `← Prev Group` / `Next Group →` stepping and a live customized-group progress indicator.
- **Flexible Watermark Modes**:
  - **Logo Only**, **Text Only**, or **Both**
  - **9-Point Anchor Grid** (`TL` through `BR`) + **Custom X/Y** positioning + fine `Offset X/Y` nudging
  - **Relative (% of shorter or longer side)** or **Fixed Pixel Width** sizing
  - **Rotation & Repeating Tiled Grid** (customizable tile angle and spacing)
  - Text typography, color, outline stroke, and drop shadow controls
- **Live Split-Screen Preview**:
  - Interactive **Before / After Split Comparison**, **Before Only**, and **After Only** modes with zoom controls
  - Smart placement warnings (tiny logo, excessive coverage, clipping, or missing logo layer)
  - 50-state **Undo / Redo** history (`Ctrl+Z` / `Ctrl+Y`) and save/import/export custom presets (`.json`)
- **Output Format Conversion Controls**:
  - **Images**: Keep Original, convert to **JPG** (`.jpg`), **PNG** (`.png`), or **WebP** (`.webp`)
  - **Videos**: Keep Original, convert to **MP4** (`.mp4`), or **MOV** (`.mov`)

### ⚡ Step 3: Multi-Core Batch Processing & Export
- **Parallel Batch Engine**: Configurable CPU worker concurrency with real-time throughput (`items/sec`), elapsed time, ETA, Pause/Resume (`Space`), Cancel (`Esc`), and failed-item retry.
- **Global Bottom Progress Bar**: Persistent bottom progress strip displaying overall completion percentage and quick export actions.
- **Quick Format Switching**: Adjust Image Format (`Original` / `JPG` / `PNG` / `WebP`) and Video Format (`Original` / `MP4` / `MOV`) right before running your batch.
- **Reliable Multi-File Export**:
  - **Save All to Folder**: Requests explicit `readwrite` folder permission via the File System Access API (`showDirectoryPicker`) to write every completed file directly into your chosen folder with live progress and filename collision protection. When direct folder access is restricted (e.g., embedded previews or browsers without `showDirectoryPicker`), opens an explicit **Permission Required** multi-file download modal with paced sequential downloading and a 1-click ZIP option.
  - **Download as ZIP**: Zero-dependency Level-0 Store-Mode `.zip` builder for instant single-archive downloads with zero quality loss.
- **Optional Synthesized Audio Alerts**: Offline Web Audio API chimes for batch completion or critical errors (with volume, tone theme, and instant test buttons).

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + Z` | Undo watermark setting |
| `Ctrl + Y` / `Ctrl + Shift + Z` | Redo watermark setting |
| `Ctrl + S` | Save current watermark configuration as a custom preset |
| `Space` | Pause / Resume active batch processing in Step 3 |
| `Escape` | Close open modal or cancel active batch processing |

---

## 🔒 Privacy Policy

LocalMark processes **100% of your files locally in your browser**. No photos, videos, logos, EXIF metadata, or analytics are ever uploaded or collected.

Read the complete policy in [`PRIVACY.md`](./PRIVACY.md) or open **Privacy Policy** directly from the top navigation bar or footer inside the app.

---

## 🛠️ Tech Stack

- **Frontend Framework**: [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite](https://vite.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/vite`) with custom themed scrollbars
- **Icons**: [Lucide React](https://lucide.dev/)
- **Media & Archive Engines**: Native HTML5 2D Canvas API, MediaRecorder video compositing, ISO BMFF (`moov`/`tkhd`/`ftyp`) container parser/rebrander, zero-dependency CRC32 Store-Mode `.zip` builder, File System Access API, and Web Audio API

---

## 🚀 Getting Started (Local Development)

### Prerequisites
- **Node.js** `v18.0.0` or higher

### 1. Clone the repository
```bash
git clone https://github.com/itz-rj-here/localmark.git
cd localmark
```

### 2. Install dependencies
```bash
npm install
```

### 3. Start the development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Run unit tests & build for production
```bash
npx tsx --test src/utils/watermarkEngine.test.ts
npm run lint
npm run build
```

---

## 🌐 Deploying to Vercel

This project is pre-configured with [`vercel.json`](./vercel.json) and [`.npmrc`](./.npmrc) for zero-configuration deployment on **Vercel**.

### Option 1: Deploy via Vercel Dashboard (Recommended)
1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Open [vercel.com/new](https://vercel.com/new) and import your repository.
3. Vercel automatically detects the Vite configuration from `vercel.json`:
   - **Framework Preset**: `Vite`
   - **Install Command**: `npm install --legacy-peer-deps`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy**.

### Option 2: Deploy via Vercel CLI
```bash
npm i -g vercel
vercel --prod
```

---

## 📁 Project Structure

```text
├── src/
│   ├── components/
│   │   ├── Step1AddMedia.tsx            # File/folder ingestion, exact resolution grouping & logo uploader
│   │   ├── Step2ConfigureWatermark.tsx  # Live split preview, per-resolution overrides & format settings
│   │   ├── Step3ProcessExport.tsx       # Parallel batch queue, progress bar, folder save & ZIP export
│   │   └── PrivacyPolicyModal.tsx       # In-app Privacy Policy dialog
│   ├── types/
│   │   └── localmark.ts                 # TypeScript interfaces for media, resolution scopes & export formats
│   ├── utils/
│   │   ├── canvasRenderer.ts            # HTML5 Canvas & video MediaRecorder watermarking pipeline
│   │   ├── soundAlerts.ts               # Offline Web Audio API synthesized alert chimes
│   │   ├── watermarkEngine.ts           # Resolution grouping, EXIF/ISO BMFF parsers, filenames & ZIP builder
│   │   └── watermarkEngine.test.ts      # Deterministic node:test unit tests
│   ├── App.tsx                          # Root 3-step wizard, state management, modals & footer
│   ├── index.css                        # Tailwind CSS v4 & custom scrollbar styling
│   └── main.tsx                         # Application entry point
├── .npmrc                               # Peer-dependency resolution config for Vercel/CI
├── index.html                           # HTML entry point
├── LICENSE                              # MIT License
├── PRIVACY.md                           # Standalone Privacy Policy document
├── README.md                            # Project documentation
├── package.json                         # Dependencies and scripts
├── tsconfig.json                        # TypeScript configuration
├── vercel.json                          # Vercel SPA deployment configuration
└── vite.config.ts                       # Vite bundler configuration
```

---

## 💛 Support the Creator

LocalMark is completely free, open-source, and 100% offline with zero ads or paywalls. If LocalMark saves you time on bulk photo and video watermarking and you'd like to support future updates and maintenance, you can buy **Itz RJ** a coffee or leave a tip on **SupportKori**:

[![Support It'z RJ on SupportKori](https://img.shields.io/badge/Support%20It'z%20RJ-SupportKori-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black)](https://www.supportkori.com/itzrjhere)

👉 **[https://www.supportkori.com/itzrjhere](https://www.supportkori.com/itzrjhere)**

Every contribution—whether it's a tip, starring the repository, or sharing feedback—is genuinely appreciated!

---

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](./LICENSE) for full details.

---

## 👤 Author & Credits

Created with ❤️ by **Itz RJ**
- GitHub: [@itz-rj-here](https://github.com/itz-rj-here)
- Support: [supportkori.com/itzrjhere](https://www.supportkori.com/itzrjhere)
