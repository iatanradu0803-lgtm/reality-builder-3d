const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('realityDesktop', {
  close: () => ipcRenderer.send('reality:close')
});