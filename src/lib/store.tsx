import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { AppState, MistakeRecord } from '../types';
import { configureSpeech } from './speech';

declare global {
  interface Window {
    calma?: {
      loadState: () => Promise<{ state: AppState | null; notice: string | null }>;
      saveState: (s: AppState) => Promise<boolean>;
      saveStateSync: (s: AppState) => boolean;
      dataPath: () => Promise<string>;
      saveText: (name: string, content: string) => Promise<string | null>;
    };
  }
}

const LS_KEY = 'calma-state';

export function freshState(): AppState {
  return {
    version: 1,
    name: '',
    createdAt: new Date().toISOString(),
    settings: { rate: 0.9, showPron: true, dailyMinutes: 30 },
    lessons: {},
    mistakes: {},
    activity: {},
    writings: [],
    sessions: [],
    words: {},
    game: freshGame(),
    reviews: {},
    placements: [],
    exams: {},
  };
}

export function freshGame(): AppState['game'] {
  return {
    best: 0,
    bestStreak: 0,
    plays: 0,
    totalCorrect: 0,
    history: [],
    bestCorrect: 0,
    longest: 0,
    perfect: 0,
    noSkip: 0,
    totalFails: 0,
    totalSkips: 0,
    totalSeconds: 0,
    modes: { 'es-en': 0, 'en-es': 0, mix: 0 },
    catGames: 0,
    night: 0,
    morning: 0,
    days: [],
  };
}

async function load(): Promise<{ state: AppState; notice: string | null }> {
  let s: AppState | null = null;
  let notice: string | null = null;
  if (window.calma) ({ state: s, notice } = await window.calma.loadState());
  else {
    const raw = localStorage.getItem(LS_KEY);
    try {
      s = raw ? JSON.parse(raw) : null;
    } catch {
      // Se aparta el contenido dañado en vez de sobrescribirlo.
      localStorage.setItem(`${LS_KEY}-danado-${Date.now()}`, raw ?? '');
      notice = 'Tu progreso guardado estaba dañado, así que empiezas de cero. El contenido dañado se ha conservado aparte.';
    }
  }
  return { state: withDefaults(s), notice };
}

/** Completa con valores por defecto los campos que falten (partidas guardadas con versiones anteriores). */
export function withDefaults(s: AppState | null): AppState {
  const f = freshState();
  return {
    ...f,
    ...(s ?? {}),
    settings: { ...f.settings, ...(s?.settings ?? {}) },
    game: { ...f.game, ...(s?.game ?? {}), modes: { ...f.game.modes, ...(s?.game?.modes ?? {}) } },
  };
}

function persist(s: AppState) {
  if (window.calma) return window.calma.saveState(s).catch((e) => console.error('[calma] no se pudo guardar:', e));
  localStorage.setItem(LS_KEY, JSON.stringify(s));
}

/** Al cerrar: guardado síncrono, para que no se pierda el último cambio. */
function persistNow(s: AppState) {
  if (window.calma) window.calma.saveStateSync(s);
  else localStorage.setItem(LS_KEY, JSON.stringify(s));
}

/** Fecha local AAAA-MM-DD (no UTC: la sesión de las 23:30 cuenta para hoy). */
export function today(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

interface Ctx {
  state: AppState;
  update: (fn: (draft: AppState) => void) => void;
}

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const latest = useRef<AppState | null>(null);
  const dirty = useRef(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    load().then(({ state: s, notice: n }) => {
      latest.current = s;
      setState(s);
      setNotice(n);
    });
    const flush = () => {
      if (!dirty.current || !latest.current) return;
      window.clearTimeout(timer.current);
      dirty.current = false;
      persistNow(latest.current);
    };
    window.addEventListener('beforeunload', flush);
    return () => window.removeEventListener('beforeunload', flush);
  }, []);

  const voiceURI = state?.settings.voiceURI;
  const rate = state?.settings.rate;
  useEffect(() => {
    if (rate !== undefined) configureSpeech({ voiceURI, rate });
  }, [voiceURI, rate]);

  const update = useCallback((fn: (d: AppState) => void) => {
    setState((prev) => {
      if (!prev) return prev;
      const draft: AppState = structuredClone(prev);
      fn(draft);
      latest.current = draft;
      dirty.current = true;
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        dirty.current = false;
        persist(draft);
      }, 300);
      return draft;
    });
  }, []);

  if (!state) return <div className="boot">Cargando…</div>;
  return (
    <StoreCtx.Provider value={{ state, update }}>
      {notice && (
        <div className="data-notice" role="alert">
          <span>{notice}</span>
          <button className="btn small" onClick={() => setNotice(null)}>
            Entendido
          </button>
        </div>
      )}
      {children}
    </StoreCtx.Provider>
  );
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('useStore fuera de StoreProvider');
  return c;
}

// ---------- Mutaciones de uso común ----------

export function addActivity(d: AppState, patch: { seconds?: number; exercises?: number; correct?: number; sessions?: number }) {
  const k = today();
  const a = (d.activity[k] ??= { seconds: 0, exercises: 0, correct: 0, sessions: 0 });
  a.seconds += patch.seconds ?? 0;
  a.exercises += patch.exercises ?? 0;
  a.correct += patch.correct ?? 0;
  a.sessions += patch.sessions ?? 0;
}

export function recordMistake(
  d: AppState,
  m: Pick<MistakeRecord, 'key' | 'tag' | 'source' | 'prompt' | 'wrong' | 'correct' | 'explain'>,
) {
  const now = new Date().toISOString();
  const prev = d.mistakes[m.key];
  if (prev) {
    prev.count += 1;
    prev.streak = 0;
    prev.wrong = m.wrong;
    prev.lastAt = now;
    delete prev.resolvedAt;
  } else {
    d.mistakes[m.key] = { ...m, count: 1, streak: 0, firstAt: now, lastAt: now };
  }
}

/** En un repaso: acertar 3 veces seguidas marca el error como superado. */
export const STREAK_TO_RESOLVE = 3;

export function recordReviewHit(d: AppState, key: string) {
  const m = d.mistakes[key];
  if (!m || m.resolvedAt) return;
  m.streak += 1;
  m.lastAt = new Date().toISOString();
  if (m.streak >= STREAK_TO_RESOLVE) m.resolvedAt = m.lastAt;
}

/**
 * Repaso espaciado de errores: tras fallar toca enseguida; después de cada
 * acierto en un repaso se espera 1 y luego 3 días antes de volver a preguntarlo.
 */
export const MISTAKE_DAYS = [0, 1, 3];

export function mistakeDue(m: MistakeRecord, now = new Date()): boolean {
  const days = MISTAKE_DAYS[Math.min(m.streak, MISTAKE_DAYS.length - 1)];
  return new Date(m.lastAt).getTime() + days * 86_400_000 <= now.getTime();
}

/** Errores sin superar: primero los que tocan hoy y, dentro, los más repetidos. */
export function pendingMistakes(s: AppState, now = new Date()): MistakeRecord[] {
  return Object.values(s.mistakes)
    .filter((m) => !m.resolvedAt)
    .sort((a, b) => Number(mistakeDue(b, now)) - Number(mistakeDue(a, now)) || b.count - a.count || b.lastAt.localeCompare(a.lastAt));
}

export function dueMistakes(s: AppState, now = new Date()): MistakeRecord[] {
  return pendingMistakes(s, now).filter((m) => mistakeDue(m, now));
}
