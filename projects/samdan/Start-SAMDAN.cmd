@echo off
setlocal
cd /d "%~dp0"
if exist "projects\samdan\preview.mjs" cd /d "%~dp0projects\samdan"
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Node.js 20 or later is required.
  pause
  exit /b 1
)
if not exist "dist\index.html" (
  echo Build the preview with npm ci and npm run build first.
  pause
  exit /b 1
)
node preview.mjs --open
