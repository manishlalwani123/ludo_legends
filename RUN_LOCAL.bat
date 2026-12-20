@echo off
cd /d "%~dp0"
echo Starting Ludo Legends local web client...
start "Ludo Legends" "http://localhost:8000/?server=ws://localhost:8787"
py -m http.server 8000 --directory "%~dp0crazygames-upload"
pause
