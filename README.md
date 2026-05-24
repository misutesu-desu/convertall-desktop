# ConvertAll Desktop

ConvertAll Desktop is a modern, high-performance, offline-first file converter application for Windows. It features a stunning glassmorphic user interface built with Electron, React, and Tailwind CSS, allowing you to convert images, documents, audio, and video files locally with 100% data privacy.

---

## 🔒 Security & Privacy by Design
Unlike online file converters, **ConvertAll Desktop does all conversions locally on your computer**.
* **Zero External APIs**: No internet connection required.
* **No File Size Limits**: Convert files of any size without restrictions.
* **100% Secure**: Your sensitive files, documents, and videos never leave your local machine.

---

## 🚀 Key Features

### 🖼️ Image Conversions
* **Supported Formats**: `PNG`, `JPG`, `WEBP`, `GIF`, `TIFF`, `BMP`, and `PDF` (Image-to-PDF).
* **Engine**: Powered by `sharp` for ultra-fast, native resizing and conversion.

### 📄 Document Conversions
* **Supported Conversions**:
  * Image to PDF (`PNG`/`JPG`/`WEBP` → `PDF`)
  * Plain Text to PDF (`TXT` → `PDF`)
  * Microsoft Word to PDF (`DOCX` → `PDF`)
  * Microsoft Word to Plain Text (`DOCX` → `TXT`)
* **Engine**: Powered by `pdf-lib` and `mammoth` for lightweight, dependency-free processing.

### 🎵 Audio & Video Conversions
* **Supported Formats**: `MP4`, `MKV`, `MOV`, `WEBM`, `MP3`, `WAV`, `OGG`, `AAC`.
* **Engine**: Spawns local instances of `fluent-ffmpeg` and bundles static `ffmpeg` binaries so you don't need to install anything else manually.

### 💻 Modern Desktop UX
* **Custom Window Frame**: Premium frameless layout with custom-designed Minimize, Maximize, and Close buttons.
* **Drag & Drop Workspace**: Centralized drop zone with support for multiple batch conversions.
* **Concurrency Controls**: Manage thread settings in the Settings panel to limit parallel conversions and avoid CPU choking.
* **History Log**: Keeps a visual, searchable log of recently converted files with a direct link to open the containing folder.

---

## 🛠️ Tech Stack
* **Framework**: [Electron](https://www.electronjs.org/) (Main Process) + [React](https://react.dev/) with [Vite](https://vite.dev/) (Renderer Process)
* **Language**: TypeScript
* **Styling**: Tailwind CSS v4 + [Framer Motion](https://www.framer.com/motion/) (smooth animations)
* **Icons**: Lucide React
* **Packaging**: `electron-builder`

---

## 📷 Screenshots
*(Placeholders - Add screenshots here)*

#### Convert Tab & Queue Workspace
`![ConvertTab Placeholder](assets/screenshots/convert_tab.png)`

#### Settings Tab
`![SettingsTab Placeholder](assets/screenshots/settings_tab.png)`

#### History Tab
`![HistoryTab Placeholder](assets/screenshots/history_tab.png)`

---

## 💻 Local Development & Installation

### Prerequisites
* [Node.js](https://nodejs.org/) v18.0.0 or higher.
* Windows OS.

### 1. Clone and Setup
```bash
git clone https://github.com/misutesu-desu/convertall-desktop.git
cd convertall-desktop
npm install
```

### 2. Run in Development Mode
Launches the Vite dev server for the React UI and spawns the Electron app with hot-reloading:
```bash
npm run dev
```

### 3. Rebuild Native Modules
If `sharp` or other native addons need to be compiled specifically for your Electron ABI version:
```bash
npm run rebuild
```

---

## 📦 Packaging and Building the .exe

To package the application into a portable, single-file `.exe` installer for Windows:
```bash
npm run package
```
This script will:
1. Compile the TypeScript and Vite assets to `dist/`.
2. Bundle the static FFmpeg binary into the app's `extraResources` path.
3. Package the app using `electron-builder` to output a standalone executable in `dist-package/ConvertAll Desktop 1.0.0.exe`.

---

## 📥 Download Pre-Compiled Releases
If you just want to use the application without setting up a development environment, you can download the latest pre-compiled **portable `.exe`** directly from the [Releases](https://github.com/misutesu-desu/convertall-desktop/releases) tab. Simply download and double-click to run!
