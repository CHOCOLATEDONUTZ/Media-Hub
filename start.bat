@echo off
echo Starting Media Hub...
cd /d "%~dp0"
node_modules\electron\dist\electron.exe
