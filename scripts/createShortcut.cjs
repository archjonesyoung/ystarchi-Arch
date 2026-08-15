const path = require('path');
const fs = require('fs');
const os = require('os');
const { execSync } = require('child_process');

function getDesktopPath() {
  try {
    const out = execSync('powershell -NoProfile -Command "[Environment]::GetFolderPath(\'Desktop\')"', { encoding: 'utf8' });
    if (out && out.trim()) {
      return out.trim();
    }
  } catch (e) {}
  return path.join(os.homedir(), 'Desktop');
}

const desktopDir = getDesktopPath();
const shortcutName = '楊士騰建築師事務所管理系統';
const lnkPath = path.join(desktopDir, `${shortcutName}.lnk`);
const urlPath = path.join(desktopDir, `${shortcutName}.url`);
const rootDir = path.resolve(__dirname, '..');
const targetBat = path.join(rootDir, '啟動系統.bat');

// Clean up old .url or .lnk files if present
if (fs.existsSync(urlPath)) {
  try { fs.unlinkSync(urlPath); } catch (e) {}
}
if (fs.existsSync(lnkPath)) {
  try { fs.unlinkSync(lnkPath); } catch (e) {}
}

// Find browser icon (Chrome or Edge)
let iconPath = '';
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
if (fs.existsSync(chromePath)) {
  iconPath = `${chromePath},0`;
} else if (fs.existsSync(edgePath)) {
  iconPath = `${edgePath},0`;
}

// Create shortcut pointing to 啟動系統.bat with browser icon
const psScript = `
$ws = New-Object -ComObject WScript.Shell
$s = $ws.CreateShortcut("${lnkPath.replace(/\\/g, '\\\\')}")
$s.TargetPath = "${targetBat.replace(/\\/g, '\\\\')}"
$s.WorkingDirectory = "${rootDir.replace(/\\/g, '\\\\')}"
$s.Description = "楊士騰建築師事務所 - 綜合管理系統"
${iconPath ? `$s.IconLocation = "${iconPath.replace(/\\/g, '\\\\')}"` : ''}
$s.WindowStyle = 1
$s.Save()


if (Test-Path "${lnkPath.replace(/\\/g, '\\\\')}") {
    Write-Output "SUCCESS: ${lnkPath.replace(/\\/g, '\\\\')}"
} else {
    Write-Output "FAILED"
}
`;

const encodedCommand = Buffer.from(psScript, 'utf16le').toString('base64');
try {
  const result = execSync(`powershell -NoProfile -NonInteractive -EncodedCommand ${encodedCommand}`, {
    encoding: 'utf8'
  });
  console.log(result.trim());
} catch (err) {
  console.error('Error creating shortcut:', err);
  process.exit(1);
}
