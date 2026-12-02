// Práctica de dictado: frases de las sesiones que ya has hecho, mezclando semanas
// (alternar temas fija mejor que repasar uno solo seguido).
import { ALL_LESSONS } from '../content/curriculum';
import type { AppState, DictationExercise, StepWithVariants } from '../types';
import { normalize } from './answer';

export const DICTATION_SIZE = 8;

/** Dictados (con sus variantes) de las sesiones que ya has empezado alguna vez. */
export function dictationPool(state: AppState): DictationExercise[] {
  const seen = new Set<string>();
  const out: DictationExercise[] = [];
  for (const l of ALL_LESSONS) {
    if (!state.lessons[l.id]?.attempts) continue;
    for (const s of l.steps as StepWithVariants[]) {
      if (s.kind !== 'dictation') continue;
      for (const v of [s, ...(s.variants ?? [])] as DictationExercise[]) {
        const k = normalize(v.audio);
        if (seen.has(k)) continue;
        seen.add(k);
        out.push(v);
      }
    }
  }
  return out;
}

/** Elige hasta 8 dictados al azar (con semilla, para poder probarlo). */
export function dictationPractice(state: AppState, seed: number): DictationExercise[] {
  let s = seed || 1;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const pool = dictationPool(state);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, DICTATION_SIZE).map((d) => ({ ...d, section: 'repaso' }));
}
