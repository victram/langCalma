// Reglas del Contrarreloj de vocabulario y cálculo de logros.
import { ALL_LESSONS } from '../content/curriculum';
import { WORD_CATEGORIES, WORDS, type Word } from '../content/words';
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

/**
 * Repaso espaciado: días hasta volver a preguntar una palabra según su caja.
 * Cada acierto limpio la sube de caja (más tiempo); un fallo o saltarla la devuelve a la 0.
 */
export const REVIEW_DAYS = [1, 2, 4, 8, 16, 32];
const DAY = 86_400_000;

export function scheduleWord(s: { box?: number; due?: string }, clean: boolean, now: Date) {
  const box = clean ? Math.min((s.box ?? -1) + 1, REVIEW_DAYS.length - 1) : 0;
  s.box = box;
  s.due = clean ? new Date(now.getTime() + REVIEW_DAYS[box] * DAY).toISOString() : now.toISOString();
}

/** Palabras desbloqueadas que ya has visto y a las que les toca repaso. */
export function dueWords(state: AppState, now = new Date()): Word[] {
  const t = now.toISOString();
  return unlockedWords(state).filter((w) => {
    const s = state.words[w.id];
    return !!s?.due && s.due <= t;
  });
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
    scheduleWord(s, x.ok > 0 && x.fail === 0 && x.skip === 0, new Date(now));
  }
  const g = d.game;
  g.plays += 1;
  g.best = Math.max(g.best, result.score);
  g.bestStreak = Math.max(g.bestStreak, result.bestStreak);
  g.totalCorrect += result.correct;
  g.history = [result, ...g.history].slice(0, 30);
  g.bestCorrect = Math.max(g.bestCorrect, result.correct);
  g.longest = Math.max(g.longest, result.seconds);
  if (result.correct >= 10 && result.fails === 0 && result.skips === 0) g.perfect += 1;
  if (result.correct >= 20 && result.skips === 0) g.noSkip += 1;
  g.totalFails += result.fails;
  g.totalSkips += result.skips;
  g.totalSeconds += result.seconds;
  if (result.mode) g.modes[result.mode] += 1;
  if (result.cat) g.catGames += 1;
  const at = new Date(result.at);
  const h = at.getHours();
  if (h >= 23 || h < 4) g.night += 1;
  if (h >= 5 && h < 8) g.morning += 1;
  const p = (n: number) => String(n).padStart(2, '0');
  const day = `${at.getFullYear()}-${p(at.getMonth() + 1)}-${p(at.getDate())}`;
  if (!g.days.includes(day)) g.days.push(day);
}

/** Días seguidos jugando (la racha más larga). */
export function longestDayStreak(days: string[]): number {
  const t = [...new Set(days)].map((d) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10))).sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  for (let i = 0; i < t.length; i++) {
    run = i > 0 && t[i] - t[i - 1] === 86_400_000 ? run + 1 : 1;
    best = Math.max(best, run);
  }
  return best;
}

// ---------- Logros ----------

export type MedalGroup = 'Partidas' | 'Puntos y rachas' | 'Vocabulario' | 'Categorías' | 'Constancia';
export const MEDAL_GROUPS: MedalGroup[] = ['Partidas', 'Puntos y rachas', 'Vocabulario', 'Categorías', 'Constancia'];

export interface Medal {
  id: string;
  group: MedalGroup;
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
  const hits = (id: string) => state.words[id]?.ok ?? 0;

  // Por categoría: cuántas palabras tiene, cuántas has acertado y cuántas dominas.
  const cats = WORD_CATEGORIES.map((c) => {
    const ws = WORDS.filter((w) => w.cat === c.id);
    return { id: c.id, n: ws.length, got: ws.filter((w) => hits(w.id) > 0).length, dom: ws.filter((w) => hits(w.id) >= MASTERED).length };
  });
  const complete = cats.filter((c) => c.got === c.n).length;
  const masteredCats = cats.filter((c) => c.dom === c.n).length;
  const cat = (id: string) => cats.find((c) => c.id === id) ?? { n: 1, got: 0, dom: 0 };
  const modesUsed = (['es-en', 'en-es', 'mix'] as const).filter((m) => g.modes[m] > 0).length;
  const dayStreak = longestDayStreak(g.days);

  type M = Omit<Medal, 'group'>;
  const group = (name: MedalGroup, list: M[]): Medal[] => list.map((m) => ({ ...m, group: name }));
  const catMedal = (id: string, icon: string, title: string, what: string): M => {
    const c = cat(id);
    return { id: `cat-${id}`, icon, title, desc: `Acierta todas las palabras de ${what}.`, value: c.got, goal: c.n };
  };

  return [
    ...group('Partidas', [
      { id: 'first', icon: '🎬', title: 'Primera partida', desc: 'Juega tu primer Contrarreloj.', value: g.plays, goal: 1 },
      { id: 'plays5', icon: '🎮', title: 'Calentando', desc: 'Juega 5 partidas.', value: g.plays, goal: 5 },
      { id: 'plays20', icon: '⏱️', title: 'Constancia', desc: 'Juega 20 partidas.', value: g.plays, goal: 20 },
      { id: 'plays50', icon: '🕹️', title: 'Jugador habitual', desc: 'Juega 50 partidas.', value: g.plays, goal: 50 },
      { id: 'plays100', icon: '💯', title: 'Cien partidas', desc: 'Juega 100 partidas.', value: g.plays, goal: 100 },
      { id: 'd60', icon: '⏳', title: 'Un minuto', desc: 'Aguanta 60 segundos en una partida.', value: g.longest, goal: 60 },
      { id: 'd180', icon: '⌛', title: 'Tres minutos', desc: 'Aguanta 3 minutos en una partida.', value: g.longest, goal: 180 },
      { id: 'd300', icon: '🧭', title: 'Maratón', desc: 'Aguanta 5 minutos en una partida.', value: g.longest, goal: 300 },
      { id: 'perfect1', icon: '💎', title: 'Partida perfecta', desc: 'Acierta 10 o más palabras sin fallar ni saltar ninguna.', value: g.perfect, goal: 1 },
      { id: 'perfect5', icon: '👑', title: 'Perfeccionista', desc: 'Consigue 5 partidas perfectas.', value: g.perfect, goal: 5 },
      { id: 'noskip', icon: '🎯', title: 'Sin rendirse', desc: 'Acierta 20 palabras en una partida sin saltar ninguna.', value: g.noSkip, goal: 1 },
      { id: 'mode-en-es', icon: '🔁', title: 'Al revés', desc: 'Juega 10 partidas de inglés a español.', value: g.modes['en-es'], goal: 10 },
      { id: 'mode-mix', icon: '🔀', title: 'Mezcla', desc: 'Juega 10 partidas en modo mezclado.', value: g.modes.mix, goal: 10 },
      { id: 'modes-all', icon: '🌐', title: 'Bilingüe', desc: 'Juega en los tres sentidos: español→inglés, inglés→español y mezclado.', value: modesUsed, goal: 3 },
    ]),
    ...group('Puntos y rachas', [
      { id: 'p50', icon: '✨', title: '50 puntos', desc: 'Consigue 50 puntos en una partida.', value: g.best, goal: 50 },
      { id: 'p100', icon: '🥉', title: '100 puntos', desc: 'Consigue 100 puntos en una partida.', value: g.best, goal: 100 },
      { id: 'p300', icon: '🥈', title: '300 puntos', desc: 'Consigue 300 puntos en una partida.', value: g.best, goal: 300 },
      { id: 'p600', icon: '🥇', title: '600 puntos', desc: 'Consigue 600 puntos en una partida.', value: g.best, goal: 600 },
      { id: 'p1000', icon: '🏆', title: '1000 puntos', desc: 'Consigue 1000 puntos en una partida.', value: g.best, goal: 1000 },
      { id: 'p1500', icon: '🚀', title: '1500 puntos', desc: 'Consigue 1500 puntos en una partida.', value: g.best, goal: 1500 },
      { id: 'p2500', icon: '🌟', title: 'Leyenda', desc: 'Consigue 2500 puntos en una partida.', value: g.best, goal: 2500 },
      { id: 's5', icon: '🕯️', title: 'Primera chispa', desc: 'Acierta 5 palabras seguidas.', value: g.bestStreak, goal: 5 },
      { id: 's10', icon: '🔥', title: 'En racha', desc: 'Acierta 10 palabras seguidas.', value: g.bestStreak, goal: 10 },
      { id: 's15', icon: '✖️', title: 'Multiplicador ×4', desc: 'Acierta 15 seguidas para llegar al multiplicador máximo.', value: g.bestStreak, goal: 15 },
      { id: 's25', icon: '⚡', title: 'Imparable', desc: 'Acierta 25 palabras seguidas.', value: g.bestStreak, goal: 25 },
      { id: 's50', icon: '🌪️', title: 'Huracán', desc: 'Acierta 50 palabras seguidas.', value: g.bestStreak, goal: 50 },
      { id: 's100', icon: '☄️', title: 'Cometa', desc: 'Acierta 100 palabras seguidas.', value: g.bestStreak, goal: 100 },
      { id: 'c20', icon: '📝', title: '20 en una', desc: 'Acierta 20 palabras en una partida.', value: g.bestCorrect, goal: 20 },
      { id: 'c50', icon: '📜', title: '50 en una', desc: 'Acierta 50 palabras en una partida.', value: g.bestCorrect, goal: 50 },
    ]),
    ...group('Vocabulario', [
      { id: 'k10', icon: '🌱', title: 'Primeras 10', desc: 'Acierta 10 palabras distintas.', value: known, goal: 10 },
      { id: 'k50', icon: '📗', title: '50 palabras', desc: 'Acierta 50 palabras distintas.', value: known, goal: 50 },
      { id: 'k100', icon: '🌿', title: '100 palabras', desc: 'Acierta 100 palabras distintas.', value: known, goal: 100 },
      { id: 'k250', icon: '📘', title: '250 palabras', desc: 'Acierta 250 palabras distintas.', value: known, goal: 250 },
      { id: 'k500', icon: '🌳', title: '500 palabras', desc: 'Acierta 500 palabras distintas.', value: known, goal: 500 },
      { id: 'k1000', icon: '📚', title: 'Mil palabras', desc: 'Acierta 1000 palabras distintas.', value: known, goal: 1000 },
      { id: 'k2000', icon: '📖', title: 'Diccionario andante', desc: 'Acierta 2000 palabras distintas.', value: known, goal: 2000 },
      { id: 'm10', icon: '🧩', title: 'Bien aprendidas', desc: `Domina 10 palabras (${MASTERED} aciertos cada una).`, value: mastered, goal: 10 },
      { id: 'm50', icon: '🪴', title: 'Raíces firmes', desc: `Domina 50 palabras (${MASTERED} aciertos cada una).`, value: mastered, goal: 50 },
      { id: 'm100', icon: '🧠', title: 'Memoria de hierro', desc: `Domina 100 palabras (${MASTERED} aciertos cada una).`, value: mastered, goal: 100 },
      { id: 'm250', icon: '🏋️', title: 'Memoria de acero', desc: `Domina 250 palabras (${MASTERED} aciertos cada una).`, value: mastered, goal: 250 },
      { id: 't500', icon: '➕', title: '500 aciertos', desc: 'Suma 500 aciertos entre todas tus partidas.', value: g.totalCorrect, goal: 500 },
      { id: 't2000', icon: '🧮', title: '2000 aciertos', desc: 'Suma 2000 aciertos entre todas tus partidas.', value: g.totalCorrect, goal: 2000 },
    ]),
    ...group('Categorías', [
      { id: 'catgame', icon: '🗂️', title: 'Especialista', desc: 'Juega una partida eligiendo una sola categoría.', value: g.catGames, goal: 1 },
      { id: 'cat1', icon: '✅', title: 'Categoría completa', desc: 'Acierta todas las palabras de una categoría.', value: complete, goal: 1 },
      { id: 'cat5', icon: '🗃️', title: 'Coleccionista', desc: 'Completa 5 categorías.', value: complete, goal: 5 },
      { id: 'cat20', icon: '🏅', title: 'Gran coleccionista', desc: 'Completa 20 categorías.', value: complete, goal: 20 },
      { id: 'catall', icon: '🌈', title: 'Todas las categorías', desc: `Completa las ${cats.length} categorías.`, value: complete, goal: cats.length },
      { id: 'catmaster', icon: '🎖️', title: 'Maestro de categoría', desc: `Domina todas las palabras de una categoría (${MASTERED} aciertos cada una).`, value: masteredCats, goal: 1 },
      catMedal('colores', '🎨', 'Arcoíris', 'Colores'),
      catMedal('numeros', '🔢', 'Cuentas claras', 'Números del 0 al 20'),
      catMedal('calendario', '📅', 'Calendario completo', 'Días, meses y estaciones'),
      catMedal('animales', '🦁', 'Zoológico', 'Animales'),
      catMedal('frutas', '🍓', 'Frutería', 'Frutas'),
      catMedal('ropa', '👕', 'Fondo de armario', 'Ropa'),
      { id: 'all', icon: '🔓', title: 'Todo desbloqueado', desc: 'Llega a la unidad 16 y desbloquea todas las palabras.', value: unlocked, goal: WORDS.length },
    ]),
    ...group('Constancia', [
      { id: 'days3', icon: '📆', title: 'Tres días', desc: 'Juega en 3 días distintos.', value: g.days.length, goal: 3 },
      { id: 'days30', icon: '🗓️', title: 'Un mes de juego', desc: 'Juega en 30 días distintos.', value: g.days.length, goal: 30 },
      { id: 'row3', icon: '🔗', title: 'Tres seguidos', desc: 'Juega 3 días seguidos.', value: dayStreak, goal: 3 },
      { id: 'row7', icon: '⛓️', title: 'Semana redonda', desc: 'Juega 7 días seguidos.', value: dayStreak, goal: 7 },
      { id: 'time60', icon: '🕐', title: 'Una hora', desc: 'Suma 60 minutos jugando al Contrarreloj.', value: Math.floor(g.totalSeconds / 60), goal: 60 },
      { id: 'night', icon: '🌙', title: 'Búho', desc: 'Juega una partida entre las 23:00 y las 4:00.', value: g.night, goal: 1 },
      { id: 'morning', icon: '🌅', title: 'Madrugador', desc: 'Juega una partida entre las 5:00 y las 8:00.', value: g.morning, goal: 1 },
    ]),
  ];
}

/** Medallas conseguidas en `after` que no lo estaban en `before`. */
export function newMedals(before: AppState, after: AppState): Medal[] {
  const had = new Set(medals(before).filter((m) => m.value >= m.goal).map((m) => m.id));
  return medals(after).filter((m) => m.value >= m.goal && !had.has(m.id));
}
