@echo off
cd /d "%~dp0online-server"
echo Installing online server dependency...
npm install
if errorlevel 1 (
  echo Dependency installation failed. Check your internet connection.
  pause
  exit /b 1
)
echo Starting Ludo Legends online server on port 8787...
npm start
pause
