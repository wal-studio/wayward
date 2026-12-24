@echo off
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0EasyGen\make_shortcut.ps1" -Quiet >nul 2>&1
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0EasyGen\easygen.ps1"
pause
