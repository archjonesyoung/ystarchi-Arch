@echo off
cd /d "%~dp0"
echo ==========================================================
echo               🔍 系統環境與執行診斷工具
echo ==========================================================
echo.
echo [1] 檢查目前目錄: %cd%
echo.

echo [2] 檢查 Node.js 版本:
node -v 2>&1
echo.

echo [3] 檢查 NPM 版本:
npm -v 2>&1
echo.

echo [4] 檢查 Bun 版本:
bun -v 2>&1
echo.

echo [5] 檢查 node_modules 是否存在:
if exist "node_modules" (
    echo node_modules 資料夾: 已存在
) else (
    echo node_modules 資料夾: 不存在 (尚未安裝)
)
echo.

echo [6] 檢查 dist 編譯檔案是否存在:
if exist "dist\index.html" (
    echo dist/index.html: 已存在
) else (
    echo dist/index.html: 不存在 (尚未編譯)
)
echo.

echo ==========================================================
echo 診斷完畢，請將上方顯示的內容複製或截圖給我，謝謝！
echo ==========================================================
pause
