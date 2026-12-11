const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('dragon', {
  platform: process.platform,
  appVersion: '1.0.1',
  installMod: (projectId, loader, gameVersion) => ipcRenderer.invoke('dragon:install-mod', { projectId, loader, gameVersion }),
  listVersions: () => ipcRenderer.invoke('dragon:list-versions')
});
