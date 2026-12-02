import { describe, expect, it } from 'vitest';
import { LEVEL_INFO, LEVELS, PLACEMENT, scorePlacement, type Level } from '../src/content/placement';
import { freshState, withDefaults } from '../src/lib/store';
import type { AppState } from '../src/types';

/** Respuestas que aciertan las primeras `n` preguntas de cada nivel indicado. */
function answers(perLevel: Partial<Record<Level, number>>) {
  const out: Record<string, boolean> = {};
  for (const level of LEVELS) PLACEMENT.filter((q) => q.level === level).forEach((q, i) => (out[q.id] = i < (perLevel[level] ?? 0)));
  return out;
}

describe('examen de nivel: preguntas', () => {
  it('son 40, de A1 a C2 y en orden de dificultad', () => {
    expect(PLACEMENT).toHaveLength(40);
    const counts = LEVELS.map((l) => PLACEMENT.filter((q) => q.level === l).length);
    expect(counts).toEqual([7, 7, 7, 7, 6, 6]);
    const idx = PLACEMENT.map((q) => LEVELS.indexOf(q.level));
    expect([...idx].sort((a, b) => a - b)).toEqual(idx);
  });

  it('ids únicos, cuatro opciones distintas y una explicación', () => {
    expect(new Set(PLACEMENT.map((q) => q.id)).size).toBe(40);
    const problems = PLACEMENT.flatMap((q) => [
      new Set(q.options).size !== 4 && `${q.id}: opciones repetidas`,
      q.explain.length <= 10 && `${q.id}: sin explicación`,
      q.skill !== 'Comprensión auditiva' && q.skill !== 'Lectura' && !/___|…/.test(q.prompt) && `${q.id}: sin hueco`,
      q.skill === 'Comprensión auditiva' && !q.audio && `${q.id}: sin audio`,
      q.skill === 'Lectura' && !q.text && `${q.id}: sin texto`,
    ]).filter(Boolean);
    expect(problems).toEqual([]);
  });

  it('no hay preguntas de audio (la voz del sistema no siempre se entiende)', () => {
    expect(PLACEMENT.filter((q) => q.audio || q.skill === 'Comprensión auditiva').map((q) => q.id)).toEqual([]);
  });

  it('cada nivel tiene descripción', () => {
    for (const l of [...LEVELS, 'pre' as const]) expect(LEVEL_INFO[l].can.length).toBeGreaterThan(20);
  });
});

describe('examen de nivel: resultado', () => {
  it('sin aciertos: por debajo de A1', () => {
    const r = scorePlacement({});
    expect(r.level).toBeNull();
    expect(r.correct).toBe(0);
  });

  it('todo bien: C2', () => {
    expect(scorePlacement(answers({ A1: 7, A2: 7, B1: 7, B2: 7, C1: 6, C2: 6 })).level).toBe('C2');
  });

  it('un nivel se supera con el 60 %: 5 de 7, 4 de 6', () => {
    expect(scorePlacement(answers({ A1: 5 })).level).toBe('A1');
    expect(scorePlacement(answers({ A1: 4 })).level).toBeNull();
    expect(scorePlacement(answers({ A1: 7, A2: 7, B1: 7, B2: 7, C1: 4 })).level).toBe('C1');
    expect(scorePlacement(answers({ A1: 7, A2: 7, B1: 7, B2: 7, C1: 3 })).level).toBe('B2');
  });

  it('no se puede saltar un nivel: acertar arriba por suerte no sube', () => {
    const r = scorePlacement(answers({ A1: 7, A2: 7, B1: 3, B2: 6, C1: 5 }));
    expect(r.level).toBe('A2');
    expect(r.byLevel.find((s) => s.level === 'B2')?.passed).toBe(true);
  });

  it('un caso típico: base sólida y algo de B1', () => {
    const r = scorePlacement(answers({ A1: 7, A2: 6, B1: 4, B2: 1 }));
    expect(r.level).toBe('A2');
    expect(r.correct).toBe(18);
    expect(r.total).toBe(40);
  });

  it('los datos guardados antes de esta versión siguen funcionando', () => {
    const old = { ...freshState() } as Partial<AppState>;
    delete old.placements;
    expect(withDefaults(old as AppState).placements).toEqual([]);
  });
});
