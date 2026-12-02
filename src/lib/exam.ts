// Completar frases y examen de cada semana. Las dos cosas sortean sus preguntas,
// así que cada vez salen frases distintas.
import { CLOZE, clozeByWeek, type ClozeItem } from '../content/cloze';
import { WEEKS } from '../content/curriculum';
import type { AppState, Exercise, StepWithVariants, WriteExercise } from '../types';

export const CLOZE_SIZES = [5, 8, 10] as const;
export const EXAM_SIZE = 30;
/** Del examen, cuántas preguntas son de completar frases (el resto, ejercicios de las sesiones). */
const EXAM_CLOZE = 10;
const EXAM_KINDS = new Set<Exercise['kind']>(['choice', 'write', 'dictation', 'order']);
const isExercise = (s: StepWithVariants): s is Exercise & StepWithVariants => s.kind !== 'explain' && s.kind !== 'vocab';

/**
 * Preguntas que solo se pueden responder escuchando (dictados, deletreos y
 * elegir tras oír un audio sin texto): fuera de los exámenes, porque la voz
 * del sistema no siempre se entiende bien, sobre todo al deletrear.
 */
export const needsAudio = (e: Exercise) => e.kind === 'dictation' || (e.kind === 'choice' && !!e.audio && !!e.hideText);

/** Generador con semilla: el mismo número da el mismo sorteo (útil para las pruebas). */
export function seeded(seed: number) {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 48271) % 2147483647) / 2147483647;
}

export function shuffled<T>(arr: readonly T[], rnd: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Semanas en las que has empezado alguna sesión (si ninguna, la primera). */
export function startedWeeks(state: AppState): number[] {
  const weeks = WEEKS.filter((w) => w.lessons.some((l) => state.lessons[l.id]?.attempts)).map((w) => w.number);
  return weeks.length ? weeks : [1];
}

/**
 * Elige `count` frases para completar. Evita las de la tanda anterior si hay
 * bastantes, para que no salgan siempre las mismas.
 */
export function clozePractice(weeks: number[], count: number, rnd: () => number, avoid: ReadonlySet<string> = new Set()): ClozeItem[] {
  const pool = CLOZE.filter((c) => weeks.includes(c.week));
  const fresh = pool.filter((c) => !avoid.has(c.id));
  const base = fresh.length >= count ? fresh : pool;
  return shuffled(base, rnd).slice(0, count);
}

/** Una frase para completar como ejercicio de escribir (para el examen y para «Mis errores»). */
export function clozeAsWrite(c: ClozeItem): WriteExercise {
  return {
    kind: 'write',
    id: c.id,
    section: 'aplicacion',
    tag: 'completar',
    instruction: `Escribe la palabra que falta · ${c.es}`,
    prompt: c.text,
    accept: c.answers,
    placeholder: 'La palabra que falta…',
    explain: `Se completa con «${c.answers[0]}».`,
  };
}

/**
 * Examen de una semana: 30 preguntas sorteadas entre los ejercicios de sus sesiones
 * (de cada uno, una de sus versiones) y sus frases para completar.
 */
export function examQuestions(week: number, rnd: () => number): Exercise[] {
  const w = WEEKS.find((x) => x.number === week);
  const lessonEx: Exercise[] = [];
  for (const l of w?.lessons ?? [])
    for (const s of l.steps as StepWithVariants[]) {
      if (!isExercise(s) || !EXAM_KINDS.has(s.kind)) continue;
      const versions = ([s, ...(s.variants ?? [])] as Exercise[]).filter((v) => !needsAudio(v));
      if (versions.length) lessonEx.push(versions[Math.floor(rnd() * versions.length)]);
    }
  const cloze = shuffled(clozeByWeek(week), rnd).map(clozeAsWrite);
  const lessons = shuffled(lessonEx, rnd);
  const nCloze = Math.min(cloze.length, Math.max(EXAM_CLOZE, EXAM_SIZE - lessons.length));
  const picked = [...cloze.slice(0, nCloze), ...lessons.slice(0, EXAM_SIZE - nCloze)];
  return shuffled(picked, rnd).map((e) => ({ ...e, section: 'repaso' as const }));
}

/** Nota del 1 al 10 con un decimal (el 0 no existe: quien se presenta saca, como mínimo, un 1). */
export function examGrade(correct: number, total: number): number {
  if (!total) return 1;
  return Math.max(1, Math.round((correct / total) * 100) / 10);
}

export function gradeLabel(grade: number): string {
  if (grade >= 9) return 'Sobresaliente';
  if (grade >= 7) return 'Notable';
  if (grade >= 6) return 'Bien';
  if (grade >= 5) return 'Aprobado';
  return 'Suspenso';
}

export const fmtGrade = (g: number) => g.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
