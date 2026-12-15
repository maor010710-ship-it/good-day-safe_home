const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('gsh', {
  listEpisodes: () => ipcRenderer.invoke('episodes:list'),
  setPresence: (info) => ipcRenderer.send('presence:set', info),
  setTransparent: (on) => ipcRenderer.send('win:transparent', !!on),
  pickImage: () => ipcRenderer.invoke('pick:image'),
  userName: () => ipcRenderer.invoke('user:name')
});
