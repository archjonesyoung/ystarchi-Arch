@echo off
cd /d "%~dp0"
node "%~dp0scripts\dev.cjs"
if errorlevel 1 pause
