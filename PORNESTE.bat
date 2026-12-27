@echo off
cd /d "%~dp0"
if not exist "Aplicatie Windows\Reality Builder 3D.exe" (
  call INSTALARE.bat
  if errorlevel 1 (pause & exit /b 1)
)
start "" "%~dp0Aplicatie Windows\Reality Builder 3D.exe"