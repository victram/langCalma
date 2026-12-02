import { ALL_LESSONS, PASS_SCORE } from '../content/curriculum';
import type { AppState, Exercise, Lesson, MistakeRecord, Step, StepWithVariants, Week, WriteExercise } from '../types';
import { today } from './store';
import { CLOZE } from '../content/cloze';
import { clozeAsWrite } from './exam';

export type LessonStatus = 'passed' | 'retry' | 'available' | 'locked';

export function lessonStatus(state: AppState, lesson: Lesson): LessonStatus {
  const p = state.lessons[lesson.id];
  if (p && p.bestScore >= PASS_SCORE) return 'passed';
  const idx = ALL_LESSONS.indexOf(lesson);
  const prev = ALL_LESSONS[idx - 1];
  const unlocked = idx === 0 || (prev && (state.lessons[prev.id]?.bestScore ?? 0) >= PASS_SCORE);
  if (!unlocked) return 'locked';
  return p ? 'retry' : 'available';
}

/** Progreso de una semana: 0..1 según sesiones superadas. */
export function weekProgress(state: AppState, week: Week): number {
  if (!week.lessons.length) return 0;
  return week.lessons.filter((l) => (state.lessons[l.id]?.bestScore ?? 0) >= PASS_SCORE).length / 5;
}

export const isExercise = (s: Step): s is Exercise => s.kind !== 'explain' && s.kind !== 'vocab';

/** Índice id → [ejercicio base, ...variantes] para recuperar ejercicios en los repasos. */
const EX_INDEX = new Map<string, Exercise[]>();
for (const l of ALL_LESSONS)
  for (const s of l.steps)
    if (isExercise(s)) EX_INDEX.set(s.id, [s, ...((s as StepWithVariants).variants ?? [])]);
// Las frases para completar también vuelven en «Mis errores» si se fallan.
for (const c of CLOZE) EX_INDEX.set(c.id, [clozeAsWrite(c)]);

export function exerciseVersions(id: string) {
  return EX_INDEX.get(id) ?? [];
}

/** Elige la versión de un paso según el intento: al repetir salen ejemplos distintos. */
export function pickVariant(step: StepWithVariants, attempt: number): Step {
  const all: Step[] = [step, ...(step.variants ?? [])];
  return all[attempt % all.length];
}

/** Construye el ejercicio de repaso de un error guardado. */
export function reviewExercise(m: MistakeRecord, seed: number): Exercise {
  const versions = exerciseVersions(m.key);
  if (versions.length) return versions[seed % versions.length];
  const ex: WriteExercise = {
    kind: 'write',
    id: m.key,
    section: 'repaso',
    tag: m.tag,
    instruction: 'Corrige la frase',
    prompt: `«${m.wrong}»`,
    accept: [m.correct],
    explain: m.explain,
  };
  return ex;
}

export function weekdayIndex(d: Date) {
  return (d.getDay() + 6) % 7; // lunes = 0
}

/** Actividad de la semana actual (lunes a domingo). */
export function currentWeekActivity(state: AppState) {
  const now = new Date();
  const monday = new Date(now);
  monday.setDate(now.getDate() - weekdayIndex(now));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const key = today(d);
    const a = state.activity[key];
    return { key, label: 'LMXJVSD'[i], minutes: a ? Math.round(a.seconds / 60) : 0, sessions: a?.sessions ?? 0, isToday: key === today() };
  });
}

export function lastDaysActivity(state: AppState, days: number) {
  return Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (days - 1 - i));
    const key = today(d);
    const a = state.activity[key];
    return { key, date: d, minutes: a ? Math.round(a.seconds / 60) : 0, sessions: a?.sessions ?? 0 };
  });
}

/** Días seguidos (hasta hoy o ayer) con al menos una sesión o actividad. */
export function streak(state: AppState) {
  let n = 0;
  const d = new Date();
  if (!state.activity[today(d)]) d.setDate(d.getDate() - 1);
  while (state.activity[today(d)]?.seconds) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/** Sustituye {name} y {spelled} en los textos de expresión oral. */
export function personalize(text: string, name: string) {
  const n = name.trim() || 'Alex';
  const spelled = n.split(/\s+/)[0].normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().split('').join(', ');
  return text.replaceAll('{name}', n).replaceAll('{spelled}', spelled);
}

export function totals(state: AppState) {
  let exercises = 0;
  let correct = 0;
  let seconds = 0;
  for (const a of Object.values(state.activity)) {
    exercises += a.exercises;
    correct += a.correct;
    seconds += a.seconds;
  }
  return { exercises, correct, seconds, accuracy: exercises ? correct / exercises : 0 };
}
