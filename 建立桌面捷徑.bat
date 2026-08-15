@echo off
chcp 65001 > nul
title 建立桌面捷徑

echo 正在為您在 Windows 桌面上建立「楊士騰建築師事務所管理系統」捷徑...

node "%~dp0scripts\createShortcut.cjs"

if %ERRORLEVEL% equ 0 (
    echo.
    echo ==========================================================
    echo ✅ 成功在您的桌面建立捷徑：【楊士騰建築師事務所管理系統】
    echo 💡 您現在可以直接在桌面上雙擊該捷徑啟動系統！
    echo ==========================================================
) else (
    echo.
    echo ⚠️ 捷徑建立失敗，您可以直接雙擊專案目錄下的「啟動系統.bat」使用。
)

echo.
pause

