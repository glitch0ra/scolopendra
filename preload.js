const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('companion', { openDashboard:()=>ipcRenderer.send('open-dashboard'), move:(dx,dy)=>ipcRenderer.send('pet-move',{dx,dy}), ignoreMouse:value=>ipcRenderer.send('pet-ignore',value), award:n=>ipcRenderer.send('award',n), onAward:fn=>ipcRenderer.on('award',(_e,n)=>fn(n)) });
