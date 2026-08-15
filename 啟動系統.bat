@echo off
chcp 65001 > nul
cd /d "%~dp0"
title 楊士騰建築師事務所 - 綜合管理系統

echo ==========================================================
echo   🏛️  楊士騰建築師事務所 - 綜合管理系統
echo ==========================================================
echo.

if not exist "node_modules" (
    echo [首次啟動] 正在安裝套件 (npm install)...
    call npm install
)

if not exist "dist\index.html" (
    echo [首次啟動] 正在編譯系統靜態檔案 (npm run build)...
    call npm run build
)

echo 正在啟動伺服器...
echo.
node server.js

if errorlevel 1 (
    echo.
    echo 正在嘗試使用開發模式啟動...
    call npm run dev
)

pause


