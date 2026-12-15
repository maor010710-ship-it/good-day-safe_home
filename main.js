const { app, BrowserWindow, shell, ipcMain, dialog } = require('electron');
let mainWin = null;
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const isDev = path.basename(process.execPath).toLowerCase().startsWith('electron');
const episodesDir = path.join(isDev ? __dirname : path.dirname(app.getPath('exe')), 'Episodes');
const VIDEO = ['mp4', 'm4v', 'webm', 'mkv', 'mov'];
const SUBS = ['srt', 'vtt'];

function listEpisodes() {
  try { fs.mkdirSync(episodesDir, { recursive: true }); } catch (e) {}
  const out = { videos: [], subs: [] };
  let names = [];
  try { names = fs.readdirSync(episodesDir); } catch (e) { return out; }
  names.forEach((name) => {
    const full = path.join(episodesDir, name);
    const ext = path.extname(name).slice(1).toLowerCase();
    try {
      if (VIDEO.includes(ext)) out.videos.push({ name, size: fs.statSync(full).size, url: pathToFileURL(full).href });
      else if (SUBS.includes(ext)) out.subs.push({ name, text: fs.readFileSync(full, 'utf8') });
    } catch (e) {}
  });
  return out;
}


// ---- Discord Rich Presence (optional) ----
// Reads discord.json next to the app: { "clientId": "<Application ID>", "showEpisodeTitle": true }
const appDir = isDev ? __dirname : path.dirname(app.getPath('exe'));
let cfg = {};
try { cfg = JSON.parse(fs.readFileSync(path.join(appDir, 'discord.json'), 'utf8').replace(/^\uFEFF/, '')); } catch (e) {}
const clientId = /^\d{15,25}$/.test(String(cfg.clientId || '')) ? String(cfg.clientId) : null;
let rpc = null, rpcReady = false, lastInfo = null, retryTimer = null;

function applyPresence() {
  if (!rpc || !rpcReady) return;
  try {
    if (!lastInfo || !lastInfo.title) { rpc.clearActivity(); return; }
    const act = {
      details: cfg.showEpisodeTitle === false ? 'Watching an episode' : String(lastInfo.title).slice(0, 120),
      state: lastInfo.paused ? 'Paused' : 'Playing',
      largeImageKey: 'logo',
      largeImageText: 'Goodday Safe Home',
      instance: false
    };
    if (!lastInfo.paused && isFinite(lastInfo.t)) act.startTimestamp = Math.floor(Date.now() / 1000 - lastInfo.t);
    rpc.setActivity(act).catch(() => {});
  } catch (e) {}
}

function connectDiscord() {
  if (!clientId) return;
  clearTimeout(retryTimer);
  let RPC;
  try { RPC = require('discord-rpc'); } catch (e) { return; }
  rpcReady = false;
  rpc = new RPC.Client({ transport: 'ipc' });
  rpc.on('ready', () => { rpcReady = true; applyPresence(); });
  rpc.on('disconnected', () => { rpcReady = false; retryTimer = setTimeout(connectDiscord, 20000); });
  rpc.login({ clientId }).catch(() => { rpcReady = false; retryTimer = setTimeout(connectDiscord, 20000); });
}

ipcMain.on('presence:set', (_e, info) => { lastInfo = info; applyPresence(); });

function createWindow() {
  const win = new BrowserWindow({
    width: 1180,
    height: 760,
    minWidth: 420,
    minHeight: 480,
    title: 'Goodday Safe Home',
    icon: path.join(__dirname, 'build', 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, preload: path.join(__dirname, 'preload.js') }
  });
  mainWin = win;
  win.loadFile(path.join(__dirname, 'www', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
}

ipcMain.handle('episodes:list', () => listEpisodes());

app.whenReady().then(() => {
  createWindow();
  connectDiscord();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('before-quit', () => { try { if (rpc) rpc.destroy(); } catch (e) {} });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

ipcMain.handle('pick:image', async () => {
  const r = await dialog.showOpenDialog({ properties: ['openFile'], filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp'] }] });
  if (r.canceled || !r.filePaths[0]) return null;
  return { path: r.filePaths[0], url: pathToFileURL(r.filePaths[0]).href };
});
ipcMain.handle('user:name', () => { try { return require('os').userInfo().username; } catch (e) { return ''; } });
ipcMain.on('win:transparent', (_e, on) => {
  if (!mainWin) return;
  try { mainWin.setBackgroundMaterial(on ? 'acrylic' : 'none'); } catch (e) {}
  try { mainWin.setBackgroundColor(on ? '#00000000' : '#120d1f'); } catch (e) {}
});
