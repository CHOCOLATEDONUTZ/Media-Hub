@echo off
echo ====================================
echo Media Hub - Electron Binary Installer
echo ====================================
echo.
echo This script will download the Electron binary manually.
echo.

cd /d "%~dp0"

REM Check if Node is available
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js is not installed or not in PATH
    pause
    exit /b 1
)

REM Check if node_modules exists
if not exist node_modules (
    echo ERROR: node_modules not found. Run install.bat first.
    pause
    exit /b 1
)

echo Downloading Electron binary...
echo This may take a few minutes depending on your connection.
echo.

REM Create a temp script to download with disabled cert check
echo const https = require('https'); > download_electron.js
echo const fs = require('fs'); >> download_electron.js
echo const path = require('path'); >> download_electron.js
echo const { execSync } = require('child_process'); >> download_electron.js
echo. >> download_electron.js
echo // Disable certificate validation >> download_electron.js
echo process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'; >> download_electron.js
echo. >> download_electron.js
echo const electronVersion = '28.0.0'; >> download_electron.js
echo const platform = 'win32'; >> download_electron.js
echo const arch = process.arch === 'x64' ? 'x64' : 'ia32'; >> download_electron.js
echo const filename = `electron-v${electronVersion}-${platform}-${arch}.zip`; >> download_electron.js
echo const url = `https://github.com/electron/electron/releases/download/v${electronVersion}/${filename}`; >> download_electron.js
echo const destDir = path.join(__dirname, 'node_modules', 'electron', 'dist'); >> download_electron.js
echo const zipPath = path.join(__dirname, filename); >> download_electron.js
echo. >> download_electron.js
echo console.log(`Downloading ${url}...`); >> download_electron.js
echo console.log(`This will take a few minutes...`); >> download_electron.js
echo. >> download_electron.js
echo // Use curl which respects system certs better >> download_electron.js
echo try { >> download_electron.js
echo   execSync(`curl -L -k -o "${zipPath}" "${url}"`, { stdio: 'inherit' }); >> download_electron.js
echo   console.log('Download complete!'); >> download_electron.js
echo   >> download_electron.js
echo   // Create dist directory >> download_electron.js
echo   if (!fs.existsSync(destDir)) { >> download_electron.js
echo     fs.mkdirSync(destDir, { recursive: true }); >> download_electron.js
echo   } >> download_electron.js
echo   >> download_electron.js
echo   // Extract using PowerShell >> download_electron.js
echo   console.log('Extracting...'); >> download_electron.js
echo   execSync(`powershell -Command "Expand-Archive -Path '${zipPath}' -DestinationPath '${destDir}' -Force"`, { stdio: 'inherit' }); >> download_electron.js
echo   >> download_electron.js
echo   // Create path.txt >> download_electron.js
echo   const pathTxt = path.join(__dirname, 'node_modules', 'electron', 'path.txt'); >> download_electron.js
echo   fs.writeFileSync(pathTxt, 'electron.exe'); >> download_electron.js
echo   >> download_electron.js
echo   // Cleanup >> download_electron.js
echo   fs.unlinkSync(zipPath); >> download_electron.js
echo   >> download_electron.js
echo   console.log('Electron installed successfully!'); >> download_electron.js
echo } catch (err) { >> download_electron.js
echo   console.error('Error:', err.message); >> download_electron.js
echo   process.exit(1); >> download_electron.js
echo } >> download_electron.js

node download_electron.js
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ====================================
    echo Installation failed!
    echo ====================================
    echo.
    echo Try downloading manually from:
    echo https://github.com/electron/electron/releases/download/v28.0.0/electron-v28.0.0-win32-x64.zip
    echo.
    echo Extract to: node_modules\electron\dist\
    echo Then create: node_modules\electron\path.txt containing "electron.exe"
    echo.
    pause
    exit /b 1
)

del download_electron.js 2>nul

echo.
echo ====================================
echo Installation Complete!
echo ====================================
echo.
echo Run start.bat to launch Media Hub
echo.
pause
