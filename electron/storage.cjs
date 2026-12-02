// Guardado del progreso en disco: escritura atómica, copia del guardado anterior
// y recuperación si el archivo se daña. Separado de main.cjs para poder probarlo.
const path = require('node:path');
const fs = require('node:fs');

/** @param {() => string} dir carpeta de datos (se lee en cada llamada) */
function createStorage(dir) {
  const dataFile = () => path.join(dir(), 'calma-data.json');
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

  return { dataFile, backupFile, loadState, writeState };
}

module.exports = { createStorage };
