const { execSync, spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const rootDir = path.resolve(__dirname, '..');

console.log('====================================================');
console.log('🏛️  楊士騰建築師事務所 - 綜合管理系統');
console.log('====================================================\n');

// 1. Check dependencies
const nodeModulesDir = path.join(rootDir, 'node_modules');
if (!fs.existsSync(nodeModulesDir)) {
  console.log('⏳ [首次啟動] 正在安裝必要套件 (npm install)...');
  try {
    execSync('npm install', { cwd: rootDir, stdio: 'inherit' });
  } catch (err) {
    console.error('⚠️ 套件安裝失敗，請檢查網路連線。');
  }
}

// 2. Check build
const distIndex = path.join(rootDir, 'dist', 'index.html');
if (!fs.existsSync(distIndex)) {
  console.log('⏳ [首次啟動] 正在編譯系統靜態檔案 (npm run build)...');
  try {
    execSync('npm run build', { cwd: rootDir, stdio: 'inherit' });
  } catch (err) {
    console.error('⚠️ 編譯失敗，將嘗試使用開發模式啟動。');
  }
}

// 3. Start server.js via ESM URL
console.log('🚀 正在啟動伺服器服務...\n');

const serverUrl = pathToFileURL(path.join(rootDir, 'server.js')).href;
import(serverUrl).catch((err) => {
  console.error('伺服器啟動發生異常:', err);
});
