const { execSync, spawn, exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const rootDir = path.resolve(__dirname, '..');

console.log('====================================================');
console.log('🛠️  楊士騰建築師事務所 - 開發除錯模式 (Vite Dev Server)');
console.log('====================================================\n');

const nodeModulesDir = path.join(rootDir, 'node_modules');
if (!fs.existsSync(nodeModulesDir)) {
  console.log('⏳ [首次啟動] 正在安裝依賴套件 (npm install)...');
  try {
    execSync('npm install', { cwd: rootDir, stdio: 'inherit' });
  } catch (err) {}
}

setTimeout(() => {
  if (process.platform === 'win32') {
    exec('start "" "http://localhost:3000"');
  }
}, 1500);

console.log('🚀 正在啟動 Vite 開發伺服器 (支援熱重載)...\n');
spawn('npx', ['vite', '--port=3000', '--host=0.0.0.0'], {
  cwd: rootDir,
  stdio: 'inherit',
  shell: true
});
