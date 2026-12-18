const { app, BrowserWindow, screen, ipcMain, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
let dashboard, pets = [], tray;
const makeDashboard = () => {
  if (dashboard && !dashboard.isDestroyed()) { dashboard.show(); dashboard.focus(); return; }
  dashboard = new BrowserWindow({ width: 1160, height: 850, minWidth: 800, minHeight: 650, title: 'Тихий сосед', backgroundColor: '#101313', webPreferences: { preload: path.join(__dirname,'preload.js'), contextIsolation: true, nodeIntegration: false } });
  dashboard.loadFile('index.html'); dashboard.on('closed', () => dashboard = null);
};
function makePet(display) {
  const b = display.bounds;
  const win = new BrowserWindow({ x: Math.round(b.x + b.width * .62), y: Math.round(b.y + b.height - 118), width: 215, height: 96, transparent: true, frame: false, resizable: false, movable: true, alwaysOnTop: true, skipTaskbar: true, hasShadow: false, webPreferences: { preload: path.join(__dirname,'preload.js'), contextIsolation: true, nodeIntegration: false } });
  win.setAlwaysOnTop(true, 'screen-saver'); win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true }); win.loadFile('pet.html'); pets.push({win, displayId: display.id}); win.on('closed', () => pets = pets.filter(p => p.win !== win));
  return win;
}
app.whenReady().then(() => {
  makeDashboard(); screen.getAllDisplays().forEach(makePet);
  tray = new Tray(nativeImage.createEmpty()); tray.setToolTip('Тихий сосед'); tray.setContextMenu(Menu.buildFromTemplate([{label:'Открыть игру', click:makeDashboard},{label:'Показать сколопендру',click:()=>pets.forEach(p=>p.win.show())},{type:'separator'},{label:'Выход',click:()=>app.quit()}])); tray.on('double-click',makeDashboard);
  screen.on('display-added', (_e,d) => makePet(d)); screen.on('display-removed', (_e,d) => { const p=pets.find(x=>x.displayId===d.id); if(p){p.win.close();} });
  ipcMain.on('open-dashboard', makeDashboard);
  ipcMain.on('pet-ignore', (e, ignore) => { const w=BrowserWindow.fromWebContents(e.sender); if(w) w.setIgnoreMouseEvents(ignore, {forward:true}); });
  ipcMain.on('pet-move', (e, {dx,dy}) => { const w=BrowserWindow.fromWebContents(e.sender); if(!w) return; const [x,y]=w.getPosition(); const d=screen.getDisplayMatching(w.getBounds()).bounds; const nx=x+dx, ny=y+dy; w.setPosition(Math.max(d.x-90,Math.min(d.x+d.width-100,nx)),Math.max(d.y,Math.min(d.y+d.height-45,ny))); });
  ipcMain.on('award', (_e, amount) => dashboard?.webContents.send('award', amount));
});
app.on('window-all-closed', e => {});
