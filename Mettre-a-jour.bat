@echo off
rem Scribble Wizards updater: double-click to install the latest version (your progress is kept)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0updater\update.ps1"
echo.
pause
