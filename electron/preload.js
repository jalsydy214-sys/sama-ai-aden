const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('SamaElectron', {
  isElectron: true,
  platform: process.platform,
  saveFile: (payload) => ipcRenderer.invoke('sama:save-file', payload),
  notify: (payload) => ipcRenderer.invoke('sama:notify', payload),
  chatProxy: (payload) => ipcRenderer.invoke('sama:chat-proxy', payload),
  onMenuAction: (callback) => {
    if (typeof callback === 'function') {
      ipcRenderer.on('sama:menu-action', (_event, action) => callback(action));
    }
  }
});
