// Proceso principal de Electron. Todo se guarda en local: un JSON en la carpeta
// de datos del usuario (%APPDATA%/Calma/calma-data.json). Nada sale del equipo.
const { app, BrowserWindow, ipcMain, dialog, session, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

const DEV_URL = process.env.VITE_DEV_SERVER_URL;
// En la prueba de humo no se tocan los datos reales del usuario.
if (process.env.CALMA_SMOKE) app.setPath('userData', path.join(app.getPath('temp'), 'calma-smoke'));
const dataFile = () => path.join(app.getPath('userData'), 'calma-data.json');
const backupFile = () => dataFile().replace(/\.json$/, '.bak.json');

/** Lee un JSON de progreso. Devuelve null si no existe y lanza si está dañado. */
function readJson(file) {
  if (!fs.existsSync(file)) return null;
  const s = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!s || typeof s !== 'object' || Array.isArray(s)) throw new Error('formato no válido');
  return s;
}

/**
 * Carga el progreso. Si el archivo está dañado, NO se pierde: se aparta con otro
 * nombre, se recupera la copia de seguridad (el guardado anterior) y se avisa.
 */
function loadState() {
  let damaged = null;
  try {
    const s = readJson(dataFile());
    if (s) return { state: s, notice: null };
  } catch {
    damaged = dataFile().replace(/\.json$/, `.danado-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
    try {
      fs.renameSync(dataFile(), damaged);
    } catch {
      damaged = dataFile();
    }
  }
  let backup = null;
  try {
    backup = readJson(backupFile());
  } catch {
    /* la copia también está dañada: se empieza de cero, pero el archivo dañado se conserva */
  }
  if (backup) {
    writeState(backup);
    const notice = damaged
      ? `Tu archivo de progreso estaba dañado. Se ha recuperado la copia del guardado anterior (puede faltar lo último que hiciste). El archivo dañado se ha guardado en ${damaged}.`
      : 'No se encontró tu archivo de progreso y se ha recuperado la copia de seguridad.';
    return { state: backup, notice };
  }
  if (damaged)
    return {
      state: null,
      notice: `Tu archivo de progreso estaba dañado y no había copia de seguridad válida, así que empiezas de cero. El archivo dañado no se ha borrado: está en ${damaged}.`,
    };
  return { state: null, notice: null };
}

function writeState(state) {
  const file = dataFile();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // Escritura atómica: si la app se cierra a mitad, no se corrompe el progreso.
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf8');
  // El guardado anterior pasa a ser la copia de seguridad (solo si es válido).
  try {
    if (readJson(file)) fs.copyFileSync(file, backupFile());
  } catch {
    /* el actual está dañado: se conserva la copia que ya hubiera */
  }
  fs.renameSync(tmp, file);
  return true;
}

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
    win.webContents.on('console-message', (_e, level, message) => {
      if (level >= 2) console.error('[renderer]', message);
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
