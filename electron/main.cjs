const { app, BrowserWindow, dialog, ipcMain, Menu, safeStorage, session, shell } = require('electron');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

let mainWindow = null;
let staticServer = null;
let updateCheckInProgress = false;

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
}

function geminiKeyPath() {
  return path.join(app.getPath('userData'), 'gemini-api-key.enc');
}

function loadGeminiApiKey() {
  try {
    if (!safeStorage.isEncryptionAvailable()) return '';
    return safeStorage.decryptString(fs.readFileSync(geminiKeyPath())).trim();
  } catch {
    return '';
  }
}

function saveGeminiApiKey(apiKey) {
  const value = String(apiKey || '').trim();
  if (value.length < 20 || /\s/.test(value)) {
    throw new Error('Gemini API key chưa đúng định dạng.');
  }
  if (!safeStorage.isEncryptionAvailable()) {
    throw new Error('Hệ điều hành chưa cho phép lưu khóa an toàn trên máy này.');
  }
  fs.mkdirSync(path.dirname(geminiKeyPath()), { recursive: true });
  fs.writeFileSync(geminiKeyPath(), safeStorage.encryptString(value), { mode: 0o600 });
  return true;
}

function deleteGeminiApiKey() {
  try {
    fs.rmSync(geminiKeyPath(), { force: true });
  } catch {
    // Không có file khóa cũng coi như đã xóa.
  }
  return true;
}

ipcMain.handle('gemini-key:get', () => loadGeminiApiKey());
ipcMain.handle('gemini-key:save', (_event, apiKey) => saveGeminiApiKey(apiKey));
ipcMain.handle('gemini-key:delete', () => deleteGeminiApiKey());
ipcMain.handle('gemini-key:secure-storage-available', () => safeStorage.isEncryptionAvailable());

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

function startStaticServer() {
  const distDir = path.join(app.getAppPath(), 'dist');
  const indexFile = path.join(distDir, 'index.html');

  return new Promise((resolve, reject) => {
    staticServer = http.createServer((req, res) => {
      try {
        const requestUrl = new URL(req.url || '/', 'http://127.0.0.1');
        const decodedPath = decodeURIComponent(requestUrl.pathname);
        const relativePath = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^\/+/, '');
        let filePath = path.resolve(distDir, relativePath);
        if (!filePath.startsWith(`${distDir}${path.sep}`) && filePath !== indexFile) {
          filePath = indexFile;
        }
        if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
          filePath = indexFile;
        }
        const contentType = MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
        res.writeHead(200, {
          'Content-Type': contentType,
          'Cache-Control': filePath === indexFile ? 'no-cache' : 'public, max-age=31536000, immutable',
          'X-Content-Type-Options': 'nosniff',
        });
        fs.createReadStream(filePath).pipe(res);
      } catch {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Không tải được ứng dụng.');
      }
    });
    staticServer.once('error', reject);
    staticServer.listen(0, '127.0.0.1', () => {
      const address = staticServer.address();
      resolve(address && typeof address === 'object' ? address.port : null);
    });
  });
}

async function checkForUpdates(manual = false) {
  if (!app.isPackaged) {
    if (manual) {
      await dialog.showMessageBox(mainWindow, {
        type: 'info',
        title: 'Cập nhật Thầy Năm Chỉ',
        message: 'Bản chạy thử chưa kiểm tra cập nhật. Bản cài từ GitHub Releases sẽ tự kiểm tra.',
        buttons: ['Đóng'],
      });
    }
    return;
  }
  if (updateCheckInProgress) return;
  updateCheckInProgress = true;
  try {
    const { autoUpdater } = require('electron-updater');
    autoUpdater.autoDownload = true;
    autoUpdater.autoInstallOnAppQuit = true;
    const result = await autoUpdater.checkForUpdates();
    if (manual && !result?.updateInfo?.version) {
      await dialog.showMessageBox(mainWindow, {
        type: 'info',
        title: 'Cập nhật Thầy Năm Chỉ',
        message: 'Bạn đang dùng phiên bản mới nhất.',
        buttons: ['Đóng'],
      });
    }
  } catch (error) {
    if (manual) {
      await dialog.showMessageBox(mainWindow, {
        type: 'warning',
        title: 'Cập nhật Thầy Năm Chỉ',
        message: 'Chưa kiểm tra được bản cập nhật.',
        detail: error instanceof Error ? error.message : String(error),
        buttons: ['Đóng'],
      });
    }
  } finally {
    updateCheckInProgress = false;
  }
}

function installMenu() {
  const template = [
    {
      label: 'Thầy Năm Chỉ',
      submenu: [
        {
          label: 'Kiểm tra cập nhật',
          click: () => void checkForUpdates(true),
        },
        { type: 'separator' },
        { role: 'quit', label: 'Thoát' },
      ],
    },
    {
      label: 'Xem',
      submenu: [
        { role: 'reload', label: 'Tải lại' },
        { role: 'resetZoom', label: 'Thu phóng mặc định' },
        { role: 'zoomIn', label: 'Phóng to' },
        { role: 'zoomOut', label: 'Thu nhỏ' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: 'Toàn màn hình' },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

async function createWindow() {
  const port = await startStaticServer();
  if (!port) throw new Error('Không mở được máy chủ tĩnh nội bộ.');
  const appUrl = `http://127.0.0.1:${port}/`;
  const iconPath = path.join(__dirname, '..', 'assets', 'icon.png');

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 900,
    minHeight: 640,
    title: 'Thầy Năm Chỉ',
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    backgroundColor: '#0E0C0A',
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      preload: path.join(__dirname, 'preload.cjs'),
    },
  });

  mainWindow.once('ready-to-show', () => mainWindow?.show());
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) void shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(appUrl)) {
      event.preventDefault();
      if (/^https?:\/\//i.test(url)) void shell.openExternal(url);
    }
  });
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  await mainWindow.loadURL(appUrl);
}

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

app.whenReady().then(async () => {
  session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
    callback(permission === 'media');
  });
  installMenu();
  await createWindow();
  void checkForUpdates(false);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) void createWindow();
  });
}).catch((error) => {
  dialog.showErrorBox('Thầy Năm Chỉ', error instanceof Error ? error.message : String(error));
  app.quit();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', () => {
  staticServer?.close();
});
