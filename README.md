# Media Hub

A unified media hub application for Windows 11 that provides seamless access to streaming services and local video playback.

## Features

- **Netflix** - Stream your Netflix content directly in the app
- **Amazon Prime Video** - Access Prime Video without opening a browser
- **Disney+** - Watch Disney+ content in a dedicated tab
- **Local Video Player** - Play local video files with drag-and-drop support

## Installation

### Step 1: Install Node.js Dependencies

The npm dependencies have been installed. However, due to TLS certificate verification issues on your network, the Electron binary could not be downloaded automatically.

### Step 2: Download Electron Binary Manually

1. Download Electron v28.0.0 for Windows x64 from:
   
   **[Download Electron](https://github.com/electron/electron/releases/download/v28.0.0/electron-v28.0.0-win32-x64.zip)**
   
   (If the link doesn't work, go to https://github.com/electron/electron/releases/tag/v28.0.0 and download `electron-v28.0.0-win32-x64.zip`)

2. Extract the ZIP file contents to:
   ```
   c:\AI\media-hub\node_modules\electron\dist\
   ```
   After extraction, you should see `electron.exe` inside the `dist` folder.

3. Create a file named `path.txt` in:
   ```
   c:\AI\media-hub\node_modules\electron\path.txt
   ```
   With the single line content: `electron.exe`

### Step 3: Run the App

Double-click `start.bat` or run:
```bash
npm start
```

## Usage

### Streaming Services
1. Click on Netflix, Prime Video, or Disney+ in the sidebar
2. Log in to your account (first time only - credentials are saved)
3. Browse and watch your content!

### Local Video Player
1. Click "My Videos" in the sidebar
2. Either:
   - Click "Open File" to browse for a video
   - Drag and drop a video file onto the player area
3. Use keyboard shortcuts:
   - `Space` - Play/Pause
   - `←/→` - Seek 10 seconds back/forward
   - `↑/↓` - Volume up/down
   - `F` - Toggle fullscreen
   - `M` - Toggle mute

## Supported Video Formats

- MP4, WebM, MKV, AVI, MOV, WMV, M4V, FLV, OGV

## Build for Distribution

To create a distributable Windows installer:
```bash
npm run build
```

## Troubleshooting

### TLS/Certificate Errors
If you encounter TLS errors when downloading Electron, your network may have a proxy or firewall intercepting HTTPS connections. Try:
1. Temporarily disable your antivirus
2. Connect to a different network
3. Download Electron manually as described above

### Video Won't Play
Some video formats may require additional codecs. Install the K-Lite Codec Pack for broader format support.
