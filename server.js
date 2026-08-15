import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import os from 'os';
import { exec } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const DIST_DIR = path.join(__dirname, 'dist');

// Serve static assets with caching
app.use(express.static(DIST_DIR, {
  maxAge: '1h',
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('index.html') || filePath.endsWith('manifest.json')) {
      res.setHeader('Cache-Control', 'no-cache');
    }
  }
}));

// SPA Fallback: Send index.html for any unknown route
app.get('*', (req, res) => {
  res.sendFile(path.join(DIST_DIR, 'index.html'));
});

// Helper to get local IPv4 addresses
function getNetworkAddresses() {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  for (const name of Object.keys(interfaces)) {
    for (const net of interfaces[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        addresses.push({ name, ip: net.address });
      }
    }
  }
  return addresses;
}

function openBrowser(port) {
  const url = `http://localhost:${port}`;
  if (process.platform === 'win32') {
    exec(`start "" "${url}"`, (err) => {
      if (err) {
        const chrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
        const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
        if (fs.existsSync(chrome)) {
          exec(`"${chrome}" "${url}"`);
        } else if (fs.existsSync(edge)) {
          exec(`"${edge}" "${url}"`);
        } else {
          console.log(`請於瀏覽器網址列輸入: ${url}`);
        }
      }
    });
  } else {
    exec(`open "${url}"`);
  }
}


const server = app.listen(PORT, '0.0.0.0', () => {
  const localIps = getNetworkAddresses();
  console.log('====================================================');
  console.log('🏛️  楊士騰建築師事務所 - 綜合管理系統 (內網伺服器)');
  console.log('====================================================');
  console.log(`💻 本機桌面瀏覽器網址:  http://localhost:${PORT}`);
  console.log(`💻 本機迴路網址:        http://127.0.0.1:${PORT}`);
  
  if (localIps.length > 0) {
    console.log('\n🌐 辦公室區域網路 (LAN) / VPN 同仁連線網址:');
    localIps.forEach(({ name, ip }) => {
      console.log(`   👉 http://${ip}:${PORT}  (${name})`);
    });
  }
  console.log('====================================================');
  console.log('💡 正在為您開啟瀏覽器...');
  console.log('💡 提示：按 Ctrl + C 可隨時停止伺服器');
  console.log('====================================================\n');

  openBrowser(PORT);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`\n💡 伺服器已在背景運行中 (Port ${PORT})，正在直接開啟瀏覽器...`);
    openBrowser(PORT);
    setTimeout(() => process.exit(0), 1000);
  } else {
    console.error('伺服器啟動錯誤:', err);
  }
});

