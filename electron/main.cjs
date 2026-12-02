// Proceso principal de Electron. Todo se guarda en local: un JSON en la carpeta
// de datos del usuario (%APPDATA%/Calma/calma-data.json). Nada sale del equipo.
const { app, BrowserWindow, ipcMain, dialog, session, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { createStorage } = require('./storage.cjs');

const DEV_URL = process.env.VITE_DEV_SERVER_URL;
// En la prueba de humo no se tocan los datos reales del usuario.
if (process.env.CALMA_SMOKE) app.setPath('userData', path.join(app.getPath('temp'), 'calma-smoke'));
const { dataFile, loadState, writeState } = createStorage(() => app.getPath('userData'));

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1100,
    minHeight: 720,
    backgroundColor: '#e8ebf5',
    title: 'Calma',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  win.removeMenu();

  // Los enlaces externos (si los hubiera) se abren en el navegador del sistema.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });

  if (DEV_URL) win.loadURL(DEV_URL);
  else win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));

  // Prueba de humo: CALMA_SMOKE=ruta.png abre la app, guarda una captura y se cierra.
  if (process.env.CALMA_SMOKE) {
    win.webContents.on('console-message', (e) => {
      if (e.level === 'warning' || e.level === 'error') console.error('[renderer]', e.message);
    });
    win.webContents.once('did-finish-load', () => {
      setTimeout(async () => {
        const img = await win.webContents.capturePage();
        fs.writeFileSync(process.env.CALMA_SMOKE, img.toPNG());
        const voices = await win.webContents.executeJavaScript(
          'speechSynthesis.getVoices().filter(v => v.lang.startsWith("en")).map(v => v.name).join(", ")',
        );
        console.log('[smoke] voces en inglés:', voices || '(ninguna)');
        app.quit();
      }, 2500);
    });
  }
}

app.whenReady().then(() => {
  // Micrófono para la práctica de pronunciación (grabarse y escucharse).
  session.defaultSession.setPermissionRequestHandler((_wc, permission, cb) => {
    cb(permission === 'media');
  });
  session.defaultSession.setPermissionCheckHandler((_wc, permission) => permission === 'media');

  ipcMain.handle('state:load', () => loadState());
  ipcMain.handle('state:save', (_e, state) => writeState(state));
  // Guardado síncrono al cerrar la ventana: la página espera a que esté escrito en disco.
  ipcMain.on('state:saveSync', (e, state) => {
    try {
      e.returnValue = writeState(state);
    } catch (err) {
      console.error('[calma] no se pudo guardar al cerrar:', err);
      e.returnValue = false;
    }
  });
  ipcMain.handle('state:path', () => dataFile());
  ipcMain.handle('file:saveText', async (_e, { suggestedName, content }) => {
    const res = await dialog.showSaveDialog({
      defaultPath: path.join(app.getPath('documents'), suggestedName),
      filters: [{ name: 'Texto', extensions: ['md', 'txt'] }],
    });
    if (res.canceled || !res.filePath) return null;
    fs.writeFileSync(res.filePath, content, 'utf8');
    return res.filePath;
  });

  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
