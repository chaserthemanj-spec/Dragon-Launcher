@echo off
setlocal
cd /d "%~dp0"
echo ==========================================
echo        DRAGON LAUNCHER - WINDOWS BUILD
echo ==========================================
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install the LTS version from https://nodejs.org/ and run this file again.
  pause
  exit /b 1
)
echo Installing app dependencies...
call npm install
if errorlevel 1 goto failed
echo Building standalone Windows installer...
call npm run dist:win
if errorlevel 1 goto failed
echo.
echo Build complete. Look in the dist folder for Dragon-Launcher-Setup-1.0.0.exe.
start "" "%~dp0dist"
pause
exit /b 0
:failed
echo.
echo Build failed. Check the messages above.
pause
exit /b 1
