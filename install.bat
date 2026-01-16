@echo off
echo ====================================
echo Media Hub - Installation Script
echo ====================================
echo.

REM Clean up any previous failed installs
if exist node_modules (
    echo Cleaning up previous installation...
    rmdir /s /q node_modules 2>nul
)
if exist package-lock.json del package-lock.json 2>nul

echo Installing dependencies...
echo.

REM Set npm to be less strict about SSL certificates
set NODE_TLS_REJECT_UNAUTHORIZED=0
set ELECTRON_DISABLE_CERT_VALIDATION=1

npm install

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ====================================
    echo Installation failed!
    echo ====================================
    echo.
    echo This might be due to network/certificate issues.
    echo Try these alternatives:
    echo.
    echo 1. Disable your antivirus temporarily
    echo 2. If behind a corporate proxy, configure npm proxy settings
    echo 3. Try running: npm config set strict-ssl false
    echo    Then run: npm install
    echo.
    pause
    exit /b 1
)

echo.
echo ====================================
echo Installation Complete!
echo ====================================
echo.
echo To run the app: npm start
echo To build the app: npm run build
echo.
pause
