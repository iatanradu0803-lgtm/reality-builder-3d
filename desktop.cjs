const { app, BrowserWindow, dialog, ipcMain, protocol, shell } = require('electron');
const { mkdirSync } = require('node:fs');
const { readFile, realpath } = require('node:fs/promises');
const { extname, join, relative, isAbsolute, dirname, sep } = require('node:path');

const scheme = 'reality-builder';
const home = scheme + '://app/';
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.mjs': 'text/javascript', '.js': 'text/javascript', '.wasm': 'application/wasm'
};
const files = new Set(['/','/style.css','/game.mjs','/world.mjs','/model.mjs','/construction.mjs','/book.mjs']);
const contentPolicy = "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'self'; img-src 'self' data: blob:; connect-src 'self' data: blob:; object-src 'none'; base-uri 'none'; frame-src 'none'";
protocol.registerSchemesAsPrivileged([{ scheme, privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } }]);
app.setName('Reality Builder 3D');
const profile = app.commandLine.getSwitchValue('user-data-dir') || join(app.isPackaged ? dirname(process.execPath) : __dirname, 'Date locale');
mkdirSync(profile, { recursive: true });
app.setPath('userData', profile);

async function asset(request) {
  try {
    const url = new URL(request.url);
    const path = decodeURIComponent(url.pathname);
    if (url.hostname !== 'app' || request.method !== 'GET' ||
        (!files.has(path) && !/^\/node_modules\/(three\/(build|examples\/jsm)\/|@dimforge\/rapier3d-compat\/rapier\.mjs$)/.test(path))) {
      return new Response(null, { status: 404 });
    }
    const root = await realpath(__dirname);
    const file = await realpath(join(root, path === '/' ? 'index.html' : path.slice(1)));
    const fromRoot = relative(root, file);
    const type = mime[extname(file)];
    if (isAbsolute(fromRoot) || fromRoot === '..' || fromRoot.startsWith('..' + sep) || !type) return new Response(null, { status: 404 });
    return new Response(await readFile(file), { headers: {
      'Content-Type': type,
      'Content-Security-Policy': contentPolicy,
      'X-Content-Type-Options': 'nosniff'
    } });
  } catch {
    return new Response(null, { status: 404 });
  }
}

function isMapLink(value) {
  try {
    const url = new URL(value);
    return (url.origin === 'https://www.google.com' && url.pathname === '/maps/search/') ||
      (url.origin === 'https://www.openstreetmap.org' && url.pathname === '/');
  } catch {
    return false;
  }
}

let window;
const ready = app.requestSingleInstanceLock() ? app.whenReady().then(async () => {
  protocol.handle(scheme, asset);
  window = new BrowserWindow({
    title: 'Reality Builder 3D', width: 1440, height: 900, minWidth: 850, minHeight: 620,
    backgroundColor: '#111713', autoHideMenuBar: true, icon: join(__dirname, 'reality-builder.ico'),
    webPreferences: {
      preload: join(__dirname, 'desktop-preload.cjs'),
      nodeIntegration: false, contextIsolation: true, sandbox: true
    }
  });
  window.removeMenu();
  const contents = window.webContents;
  contents.session.setPermissionRequestHandler((source, permission, callback) =>
    callback(source === contents && source.getURL() === home && permission === 'pointerLock'));
  contents.on('will-navigate', event => event.preventDefault());
  contents.setWindowOpenHandler(({ url }) => {
    if (isMapLink(url)) void shell.openExternal(url).catch(console.error);
    return { action: 'deny' };
  });
  ipcMain.on('reality:close', event => {
    if (event.sender === contents && event.senderFrame?.url === home) window.close();
  });
  await window.loadURL(home);
  return window;
}).catch(error => {
  dialog.showErrorBox('Reality Builder 3D', error.message);
  app.exit(1);
  throw error;
}) : (app.quit(), Promise.resolve(null));
app.on('second-instance', () => {
  if (!window || window.isDestroyed()) return;
  if (window.isMinimized()) window.restore();
  window.focus();
});
app.on('window-all-closed', () => app.quit());

module.exports = { ready };