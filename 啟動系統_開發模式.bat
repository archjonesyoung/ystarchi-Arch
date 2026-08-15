@echo off
setlocal enabledelayedexpansion
chcp 65001 > nul
title 楊士騰建築師事務所 - 開發與熱重載模式

cd /d "%~dp0"

echo ==========================================================
echo   🛠️  楊士騰建築師事務所 - 開發除錯模式 (Vite Dev Server)
echo ==========================================================
echo.

set "PKG_MGR="
where bun >nul 2>nul
if %errorlevel% equ 0 (
    set "PKG_MGR=bun"
) else (
    where npm >nul 2>nul
    if %errorlevel% equ 0 (
        set "PKG_MGR=npm"
    ) else (
        echo [❌ 錯誤] 未偵測到 Node.js 或 Bun！
        pause
        exit /b 1
    )
)

if not exist "node_modules" (
    echo [提示] 正在安裝依賴套件...
    if "!PKG_MGR!"=="bun" (
        call bun install
    ) else (
        call npm install
    )
)

echo 正在啟動 Vite 開發伺服器 (支援程式碼即時熱重載)...
timeout /t 1 /nobreak >nul
start http://localhost:3000

if "!PKG_MGR!"=="bun" (
    bun run dev
) else (
    npm run dev
)

pause
