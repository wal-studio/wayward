@echo off
rem H-Canvas (image generation server for H-Engine games). Closing this window stops it.
rem It only starts the server: open the game (index.html) yourself. Extra options are passed on (e.g. start.cmd --port 8290).
rem Python: python\ (embedded, shipped with the game) > py -3 > python. If none, asks to download the embedded package.
rem Keep this file ASCII only: cmd reads batch files in the system code page, so non-ASCII text breaks the lines.
title H-Canvas
rem No __pycache__ / .pyc next to the game: Python reads the .py files every time,
rem and never reads a .pyc from the game folder (the cache lives outside it).
set "PYTHONDONTWRITEBYTECODE=1"
set "PYTHONPYCACHEPREFIX=%TEMP%\hengine-pycache"
cd /d "%~dp0h_canvas"
set "PYVER=3.13.1"
if exist "python\python.exe" goto embedded
where py >nul 2>nul
if errorlevel 1 goto trypython
py -3 h_canvas.py %*
goto end
:trypython
where python >nul 2>nul
if errorlevel 1 goto nopython
python -c "import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)" >nul 2>nul
if errorlevel 1 goto nopython
python h_canvas.py %*
goto end
:nopython
echo Python 3.10 or later was not found.
echo Download the official embedded Python %PYVER% (about 10 MB, no install) from python.org into python\ ?
choice /c YN /m "Download (Y) / Cancel (N)"
if errorlevel 2 goto cancel
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ProgressPreference='SilentlyContinue'; [Net.ServicePointManager]::SecurityProtocol='Tls12'; Invoke-WebRequest -UseBasicParsing -Uri 'https://www.python.org/ftp/python/%PYVER%/python-%PYVER%-embed-amd64.zip' -OutFile 'python.zip'; Expand-Archive -Force 'python.zip' 'python'; Remove-Item 'python.zip'"
if exist "python\python.exe" goto embedded
echo Download failed. Get the "Windows embeddable package" from https://www.python.org/downloads/windows/ and unzip it into python\
goto end
:embedded
"python\python.exe" h_canvas.py %*
goto end
:cancel
echo To play without generated pictures, open index.html directly.
:end
pause
