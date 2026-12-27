@echo off
cd /d "%~dp0"
node --version
powershell -NoProfile -Command "Get-CimInstance Win32_Processor | Select-Object Name; Get-CimInstance Win32_VideoController | Select-Object Name,DriverVersion; Get-CimInstance Win32_ComputerSystem | Select-Object TotalPhysicalMemory"
node --test model.test.mjs
pause