// Reglas del Contrarreloj de vocabulario y cálculo de logros.
import { ALL_LESSONS } from '../content/curriculum';
import { WORDS, type Word } from '../content/words';
import type { AppState, GameResult } from '../types';
import { lessonStatus } from './progress';

export const GAME = {
  /** Segundos al empezar. */
  start: 30,
  /** Segundos que suma cada acierto. */
  bonus: 2,
  /** Segundos que resta saltar una palabra. */
  skip: 5,
  /** Segundos que resta cada respuesta incorrecta. */
  fail: 1,
  /** Puntos base por palabra (una errata vale la mitad). */
  points: 10,
  /** Cada cuántos aciertos seguidos sube el multiplicador. */
  comboStep: 5,
  maxMultiplier: 4,
};

export const multiplier = (streak: number) => Math.min(GAME.maxMultiplier, 1 + Math.floor(streak / GAME.comboStep));

/** Unidad más alta alcanzada: la de la última sesión desbloqueada. La 1 siempre está abierta. */
export function unlockedWeek(state: AppState): number {
  let w = 1;
  for (const l of ALL_LESSONS) if (l.day === 1 && lessonStatus(state, l) !== 'locked') w = Math.max(w, l.week);
  return w;
}

export function unlockedWords(state: AppState, cat?: string): Word[] {
  const w = unlockedWeek(state);
  return WORDS.filter((x) => x.week <= w && (!cat || x.cat === cat));
}

/**
 * Elige la siguiente palabra: al azar, pero con más peso para las que fallas o
 * aún no has acertado, y sin repetir las últimas que han salido.
 */
export function pickWord(pool: Word[], recent: string[], state: AppState, rnd = Math.random): Word {
  const avoid = new Set(recent.slice(-Math.min(20, Math.floor(pool.length / 2))));
  const cands = pool.filter((w) => !avoid.has(w.id));
  const list = cands.length ? cands : pool;
  const weights = list.map((w) => {
    const s = state.words[w.id];
    if (!s) return 3;
    return 1 + (2 * (s.fail + s.skip)) / (s.ok + 1) + (s.ok === 0 ? 1 : 0);
  });
  let r = rnd() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < list.length; i++) {
    r -= weights[i];
    if (r <= 0) return list[i];
  }
  return list[list.length - 1];
}

export interface WordDelta {
  ok: number;
  fail: number;
  skip: number;
}

/** Guarda una partida terminada y lo que pasó con cada palabra. */
export function recordGame(d: AppState, result: GameResult, deltas: Record<string, WordDelta>) {
  const now = result.at;
  for (const [id, x] of Object.entries(deltas)) {
    const s = (d.words[id] ??= { ok: 0, fail: 0, skip: 0, lastAt: now });
    s.ok += x.ok;
    s.fail += x.fail;
    s.skip += x.skip;
    s.lastAt = now;
  }
  const g = d.game;
  g.plays += 1;
  g.best = Math.max(g.best, result.score);
  g.bestStreak = Math.max(g.bestStreak, result.bestStreak);
  g.totalCorrect += result.correct;
  g.history = [result, ...g.history].slice(0, 30);
}

// ---------- Logros ----------

export interface Medal {
  id: string;
  icon: string;
  title: string;
  desc: string;
  /** Progreso actual y objetivo. */
  value: number;
  goal: number;
}

/** Una palabra se considera dominada con 5 aciertos. */
export const MASTERED = 5;

export function medals(state: AppState): Medal[] {
  const g = state.game;
  const stats = Object.values(state.words);
  const known = stats.filter((s) => s.ok > 0).length;
  const mastered = stats.filter((s) => s.ok >= MASTERED).length;
  const unlocked = unlockedWords(state).length;
  return [
    { id: 'first', icon: '🎬', title: 'Primera partida', desc: 'Juega tu primer Contrarreloj.', value: g.plays, goal: 1 },
    { id: 'p100', icon: '🥉', title: '100 puntos', desc: 'Consigue 100 puntos en una partida.', value: g.best, goal: 100 },
    { id: 'p300', icon: '🥈', title: '300 puntos', desc: 'Consigue 300 puntos en una partida.', value: g.best, goal: 300 },
    { id: 'p600', icon: '🥇', title: '600 puntos', desc: 'Consigue 600 puntos en una partida.', value: g.best, goal: 600 },
    { id: 's10', icon: '🔥', title: 'En racha', desc: 'Acierta 10 palabras seguidas.', value: g.bestStreak, goal: 10 },
    { id: 's25', icon: '⚡', title: 'Imparable', desc: 'Acierta 25 palabras seguidas.', value: g.bestStreak, goal: 25 },
    { id: 'k50', icon: '📗', title: '50 palabras', desc: 'Acierta 50 palabras distintas.', value: known, goal: 50 },
    { id: 'k250', icon: '📘', title: '250 palabras', desc: 'Acierta 250 palabras distintas.', value: known, goal: 250 },
    { id: 'k1000', icon: '📚', title: 'Mil palabras', desc: 'Acierta 1000 palabras distintas.', value: known, goal: 1000 },
    { id: 'm100', icon: '🧠', title: 'Memoria de hierro', desc: `Domina 100 palabras (${MASTERED} aciertos cada una).`, value: mastered, goal: 100 },
    { id: 'plays20', icon: '⏱️', title: 'Constancia', desc: 'Juega 20 partidas.', value: g.plays, goal: 20 },
    { id: 'all', icon: '🔓', title: 'Todo desbloqueado', desc: 'Llega a la unidad 16 y desbloquea todas las palabras.', value: unlocked, goal: WORDS.length },
  ];
}
