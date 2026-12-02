// Repaso diario de lo aprendido: los ejercicios de las sesiones superadas vuelven
// con repaso espaciado (no solo los errores). Si no se repasa, se olvida.
import { ALL_LESSONS, PASS_SCORE } from '../content/curriculum';
import type { AppState, Exercise, StepWithVariants } from '../types';
import { isExercise, pickVariant } from './progress';

/**
 * Días hasta el siguiente repaso según la caja. El primero llega 1 día después de
 * superar la sesión; cada acierto sube de caja y un fallo la devuelve al principio.
 */
export const DAILY_DAYS = [3, 7, 14, 30, 60];
export const DAILY_SIZE = 12;
const FIRST_DAYS = 1;
const DAY = 86_400_000;

/** Tipos que se pueden corregir solos (hablar es autoevaluado; emparejar es solo vocabulario). */
const REVIEWABLE = new Set<Exercise['kind']>(['choice', 'write', 'dictation', 'order']);

export interface DueItem {
  id: string;
  lessonId: string;
  due: string;
  box: number;
}

/** Ejercicios de sesiones superadas a los que les toca repaso (sin los errores pendientes, que van aparte). */
export function dueReviews(state: AppState, now = new Date()): DueItem[] {
  const t = now.toISOString();
  const out: DueItem[] = [];
  for (const l of ALL_LESSONS) {
    const p = state.lessons[l.id];
    if (!p?.passedAt || p.bestScore < PASS_SCORE) continue;
    const firstDue = new Date(new Date(p.passedAt).getTime() + FIRST_DAYS * DAY).toISOString();
    for (const s of l.steps) {
      if (!isExercise(s) || !REVIEWABLE.has(s.kind)) continue;
      const m = state.mistakes[s.id];
      if (m && !m.resolvedAt) continue;
      const r = state.reviews[s.id];
      const due = r?.due ?? firstDue;
      if (due <= t) out.push({ id: s.id, lessonId: l.id, due, box: r?.box ?? -1 });
    }
  }
  return out;
}

/**
 * Elige el repaso de hoy: los que más tiempo llevan esperando y, entre ellos,
 * alternando sesiones distintas (mezclar temas fija mejor que repasar uno seguido).
 */
export function dailyReview(state: AppState, now = new Date()): Exercise[] {
  const due = dueReviews(state, now).sort((a, b) => a.due.localeCompare(b.due));
  const byLesson = new Map<string, DueItem[]>();
  for (const d of due) byLesson.set(d.lessonId, [...(byLesson.get(d.lessonId) ?? []), d]);
  const lanes = [...byLesson.values()];
  const picked: DueItem[] = [];
  for (let round = 0; picked.length < DAILY_SIZE && lanes.some((l) => l.length > round); round++)
    for (const lane of lanes) if (lane[round] && picked.length < DAILY_SIZE) picked.push(lane[round]);
  const steps = new Map(ALL_LESSONS.flatMap((l) => l.steps.filter(isExercise).map((s) => [s.id, s as StepWithVariants] as const)));
  // Cada vez que vuelve, un ejemplo distinto si el ejercicio tiene variantes.
  return picked.map((d) => ({ ...(pickVariant(steps.get(d.id)!, d.box + 1) as Exercise), section: 'repaso' as const }));
}

/** Reprograma un ejercicio tras repasarlo: acierto → más tiempo; fallo → vuelve pronto. */
export function scheduleReview(d: AppState, id: string, correct: boolean, now = new Date()) {
  const prev = d.reviews[id]?.box ?? -1;
  const box = correct ? Math.min(prev + 1, DAILY_DAYS.length - 1) : -1;
  const days = box < 0 ? FIRST_DAYS : DAILY_DAYS[box];
  d.reviews[id] = { box, due: new Date(now.getTime() + days * DAY).toISOString() };
}
