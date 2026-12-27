@echo off
cd /d "%~dp0"
if exist "Aplicatie Windows\Reality Builder 3D.exe" exit /b 0
where node >nul 2>nul || (echo Instaleaza Node.js de la https://nodejs.org/ & exit /b 1)
if not exist "node_modules\electron\dist\electron.exe" (
  call npm.cmd ci --no-audit --no-fund --cache .npm-cache
  if errorlevel 1 exit /b 1
)
node build-desktop.mjs
exit /b %errorlevel%