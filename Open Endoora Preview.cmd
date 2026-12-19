@echo off
cd /d "%~dp0"
echo Checking the private Endoora preview. Keep Docker Desktop running.
python scripts\private_preview.py open
if errorlevel 1 pause
