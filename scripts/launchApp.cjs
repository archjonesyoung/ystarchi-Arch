const http = require('http');
const { spawn, exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const PORT = 3000;
const URL = `http://localhost:${PORT}`;
const rootDir = path.resolve(__dirname, '..');

function checkServer() {
  return new Promise((resolve) => {
    const req = http.get(URL, (res) => {
      resolve(res.statusCode >= 200 && res.statusCode < 400);
    });
    req.on('error', () => resolve(false));
    req.setTimeout(1000, () => {
      req.destroy();
      resolve(false);
    });
  });
}

function openBrowser() {
  const startCmd = process.platform === 'win32' ? `start "" "${URL}"` : `open "${URL}"`;
  exec(startCmd, { windowsHide: true });
}

async function startServerIfNeeded() {
  const isRunning = await checkServer();
  if (isRunning) {
    openBrowser();
    return;
  }

  // Check build
  const distHtml = path.join(rootDir, 'dist', 'index.html');
  if (!fs.existsSync(distHtml)) {
    const { execSync } = require('child_process');
    try {
      execSync('npm run build', { cwd: rootDir, stdio: 'ignore' });
    } catch (e) {}
  }

  // Start server.js in background
  const serverPath = path.join(rootDir, 'server.js');
  const serverProcess = spawn(process.execPath, [serverPath], {
    cwd: rootDir,
    stdio: 'ignore',
    windowsHide: true
  });

  // Open browser after a brief delay
  setTimeout(() => {
    openBrowser();
  }, 1000);

  // Keep serverProcess alive as long as it runs
  serverProcess.on('exit', () => {
    process.exit(0);
  });
}

startServerIfNeeded();
