@echo off
cd /d "%~dp0"
echo Stopping CHANNEL EasyGen...
powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-CimInstance Win32_Process -Filter \"Name='powershell.exe'\" | Where-Object { $_.CommandLine -like '*easygen.ps1*' -and $_.ProcessId -ne $PID } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }"
timeout /t 1 /nobreak >nul
echo Starting CHANNEL EasyGen (the game tab stays open - just press Ctrl+F5 there)...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0EasyGen\easygen.ps1" -nobrowser
pause
