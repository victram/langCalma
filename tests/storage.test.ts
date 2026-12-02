import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

interface Storage {
  dataFile: () => string;
  loadState: () => { state: unknown; notice: string | null };
  writeState: (s: unknown) => boolean;
}
const { createStorage } = createRequire(import.meta.url)('../electron/storage.cjs') as { createStorage: (dir: () => string) => Storage };

let dir: string;
let st: Storage;
const files = () => fs.readdirSync(dir).sort();
const read = (f: string) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'calma-test-'));
  st = createStorage(() => dir);
});
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

describe('guardado en disco', () => {
  it('sin archivo empieza de cero y sin aviso', () => {
    expect(st.loadState()).toEqual({ state: null, notice: null });
  });

  it('guarda y vuelve a cargar', () => {
    st.writeState({ name: 'Ana' });
    expect(st.loadState().state).toEqual({ name: 'Ana' });
  });

  it('cada guardado deja copia del anterior y no quedan temporales', () => {
    st.writeState({ n: 1 });
    st.writeState({ n: 2 });
    expect(read('calma-data.json')).toEqual({ n: 2 });
    expect(read('calma-data.bak.json')).toEqual({ n: 1 });
    expect(files()).not.toContain('calma-data.json.tmp');
  });

  it('si el archivo está dañado recupera la copia, aparta el dañado y avisa', () => {
    st.writeState({ n: 1 });
    st.writeState({ n: 2 });
    fs.writeFileSync(st.dataFile(), '{"n": 2, ', 'utf8');
    const r = st.loadState();
    expect(r.state).toEqual({ n: 1 });
    expect(r.notice).toMatch(/dañado/);
    const damaged = files().find((f) => f.includes('danado'));
    expect(damaged).toBeTruthy();
    expect(fs.readFileSync(path.join(dir, damaged!), 'utf8')).toBe('{"n": 2, ');
    expect(read('calma-data.json')).toEqual({ n: 1 });
  });

  it('si no hay copia válida empieza de cero pero no borra el dañado', () => {
    fs.writeFileSync(st.dataFile(), 'basura', 'utf8');
    const r = st.loadState();
    expect(r.state).toBeNull();
    expect(r.notice).toMatch(/no se ha borrado/);
    expect(files().some((f) => f.includes('danado'))).toBe(true);
  });

  it('un JSON válido que no es un objeto cuenta como dañado', () => {
    fs.writeFileSync(st.dataFile(), '[1,2]', 'utf8');
    expect(st.loadState().notice).toMatch(/dañado/);
  });

  it('si falta el archivo pero queda la copia, la recupera', () => {
    st.writeState({ n: 1 });
    st.writeState({ n: 2 });
    fs.rmSync(st.dataFile());
    const r = st.loadState();
    expect(r.state).toEqual({ n: 1 });
    expect(r.notice).toMatch(/copia de seguridad/);
  });

  it('un guardado no pone un archivo dañado encima de la copia buena', () => {
    st.writeState({ n: 1 });
    st.writeState({ n: 2 });
    fs.writeFileSync(st.dataFile(), 'roto', 'utf8');
    st.writeState({ n: 3 });
    expect(read('calma-data.bak.json')).toEqual({ n: 1 });
    expect(read('calma-data.json')).toEqual({ n: 3 });
  });
});
