@echo off
cd /d "%~dp0"
node "%~dp0scripts\start.cjs"
if errorlevel 1 pause
