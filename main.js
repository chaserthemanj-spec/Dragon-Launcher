const { app, BrowserWindow, shell, ipcMain, Notification } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');
const fs = require('fs/promises');
const os = require('os');

function minecraftDir() {
  if (process.platform === 'win32') return path.join(app.getPath('appData'), '.minecraft');
  if (process.platform === 'darwin') return path.join(os.homedir(), 'Library', 'Application Support', 'minecraft');
  return path.join(os.homedir(), '.minecraft');
}



// Official Mojang version manifest: includes releases, snapshots, old Alpha/Beta,
// and legacy versions that Mojang still lists. Cached by Electron's fetch cache.
ipcMain.handle('dragon:list-versions', async () => {
  const response = await fetch('https://piston-meta.mojang.com/mc/game/version_manifest_v2.json', {
    headers: { 'User-Agent': 'DragonLauncher/1.1' }
  });
  if (!response.ok) throw new Error(`Minecraft version list failed (${response.status}).`);
  const manifest = await response.json();
  return manifest.versions.map(v => ({ id: v.id, type: v.type, releaseTime: v.releaseTime, url: v.url }));
});

ipcMain.handle('dragon:install-mod', async (_event, { projectId, loader, gameVersion }) => {
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(projectId || '')) throw new Error('Invalid Modrinth project ID.');
  const api = `https://api.modrinth.com/v2/project/${encodeURIComponent(projectId)}/version?loaders=${encodeURIComponent(JSON.stringify([loader]))}&game_versions=${encodeURIComponent(JSON.stringify([gameVersion]))}`;
  const response = await fetch(api, { headers: { 'User-Agent': 'DragonLauncher/1.0 (launcher mod installer)' } });
  if (!response.ok) throw new Error(`Modrinth version lookup failed (${response.status}).`);
  const versions = await response.json();
  const version = versions.find(v => v.files?.some(f => f.primary)) || versions.find(v => v.files?.length);
  if (!version) throw new Error(`No ${loader} build for Minecraft ${gameVersion} was found.`);
  const file = version.files.find(f => f.primary) || version.files[0];
  if (!file.filename.toLowerCase().endsWith('.jar')) throw new Error('The selected Modrinth file is not a .jar mod.');
  const folder = path.join(minecraftDir(), 'mods');
  await fs.mkdir(folder, { recursive: true });
  const destination = path.join(folder, path.basename(file.filename));
  const download = await fetch(file.url, { headers: { 'User-Agent': 'DragonLauncher/1.0' } });
  if (!download.ok) throw new Error(`Mod download failed (${download.status}).`);
  const bytes = Buffer.from(await download.arrayBuffer());
  if (bytes.length > 200 * 1024 * 1024) throw new Error('Mod file is unexpectedly large; install cancelled.');
  await fs.writeFile(destination, bytes, { flag: 'w' });
  return { filename: file.filename, path: destination, version: version.version_number };
});

function createWindow() {
  const win = new BrowserWindow({ width: 1440, height: 900, minWidth: 980, minHeight: 680, backgroundColor: '#090b10', title: 'Dragon Launcher', webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true } });
  win.loadFile('index.html');
  win.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://')) shell.openExternal(url); return { action: 'deny' }; });
}
app.whenReady().then(() => {
  createWindow();

  // Check for published GitHub releases only in the installed/packaged app.
  // electron-builder generates the update metadata used by electron-updater.
  if (app.isPackaged) {
    autoUpdater.autoDownload = true;
    autoUpdater.autoInstallOnAppQuit = true;

    autoUpdater.on('update-downloaded', () => {
      if (Notification.isSupported()) {
        const notification = new Notification({
          title: 'Dragon Launcher update ready',
          body: 'The update is downloaded. Click here to restart and install it.'
        });
        notification.on('click', () => autoUpdater.quitAndInstall());
        notification.show();
      }
    });

    autoUpdater.checkForUpdatesAndNotify().catch((error) => {
      console.error('Dragon Launcher update check failed:', error);
    });
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
