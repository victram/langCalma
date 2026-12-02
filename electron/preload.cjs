const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('calma', {
  loadState: () => ipcRenderer.invoke('state:load'),
  saveState: (state) => ipcRenderer.invoke('state:save', state),
  dataPath: () => ipcRenderer.invoke('state:path'),
  saveText: (suggestedName, content) => ipcRenderer.invoke('file:saveText', { suggestedName, content }),
});
