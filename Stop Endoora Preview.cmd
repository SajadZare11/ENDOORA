@echo off
cd /d "%~dp0"
python scripts\private_preview.py stop
if errorlevel 1 pause
