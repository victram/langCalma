import { describe, expect, it } from 'vitest';
import { ALL_LESSONS, withVocabMatch } from '../src/content/curriculum';
import { dueMistakes, freshState, mistakeDue, pendingMistakes, recordMistake, recordReviewHit } from '../src/lib/store';
import { dueWords, recordGame, REVIEW_DAYS, scheduleWord, unlockedWords } from '../src/lib/wordgame';
import type { Lesson, MistakeRecord } from '../src/types';

const DAY = 86_400_000;
const t0 = new Date(2026, 0, 10, 12, 0);
const later = (days: number) => new Date(t0.getTime() + days * DAY);

describe('repaso espaciado de palabras', () => {
  it('cada acierto limpio sube de caja y aleja el repaso', () => {
    const s: { box?: number; due?: string } = {};
    const gaps: number[] = [];
    for (let i = 0; i < REVIEW_DAYS.length + 2; i++) {
      scheduleWord(s, true, t0);
      gaps.push(Math.round((new Date(s.due!).getTime() - t0.getTime()) / DAY));
    }
    expect(gaps).toEqual([1, 2, 4, 8, 16, 32, 32, 32]);
  });

  it('un fallo la devuelve a la caja 0 y toca enseguida', () => {
    const s = { box: 4, due: later(10).toISOString() };
    scheduleWord(s, false, t0);
    expect(s.box).toBe(0);
    expect(s.due).toBe(t0.toISOString());
  });

  it('dueWords solo devuelve palabras vistas a las que les toca', () => {
    const st = freshState();
    const [a, b, c] = unlockedWords(st);
    recordGame(st, { at: t0.toISOString(), score: 0, correct: 1, fails: 1, skips: 0, bestStreak: 1, seconds: 30 }, {
      [a.id]: { ok: 1, fail: 0, skip: 0 },
      [b.id]: { ok: 1, fail: 1, skip: 0 },
    });
    expect(dueWords(st, t0).map((w) => w.id)).toEqual([b.id]);
    expect(
      dueWords(st, later(1.1))
        .map((w) => w.id)
        .sort(),
    ).toEqual([a.id, b.id].sort());
    expect(dueWords(st, later(100)).some((w) => w.id === c.id)).toBe(false);
  });
});

describe('repaso espaciado de errores', () => {
  const mk = (over: Partial<MistakeRecord>): MistakeRecord => ({
    key: 'k',
    tag: 'saludos',
    source: 'leccion',
    prompt: '',
    wrong: '',
    correct: '',
    explain: '',
    count: 1,
    streak: 0,
    firstAt: t0.toISOString(),
    lastAt: t0.toISOString(),
    ...over,
  });

  it('un error recién cometido toca ya; tras acertarlo espera 1 y luego 3 días', () => {
    expect(mistakeDue(mk({ streak: 0 }), t0)).toBe(true);
    expect(mistakeDue(mk({ streak: 1 }), later(0.5))).toBe(false);
    expect(mistakeDue(mk({ streak: 1 }), later(1))).toBe(true);
    expect(mistakeDue(mk({ streak: 2 }), later(2))).toBe(false);
    expect(mistakeDue(mk({ streak: 2 }), later(3))).toBe(true);
  });

  it('pendingMistakes pone primero los que tocan hoy', () => {
    const st = freshState();
    st.mistakes.a = mk({ key: 'a', count: 9, streak: 1, lastAt: t0.toISOString() });
    st.mistakes.b = mk({ key: 'b', count: 1, streak: 0, lastAt: t0.toISOString() });
    expect(pendingMistakes(st, later(0.2)).map((m) => m.key)).toEqual(['b', 'a']);
    expect(dueMistakes(st, later(0.2)).map((m) => m.key)).toEqual(['b']);
  });

  it('tres aciertos seguidos lo dan por superado y un fallo reinicia la racha', () => {
    const st = freshState();
    const m = { key: 'x', tag: 'saludos', source: 'leccion' as const, prompt: 'p', wrong: 'w', correct: 'c', explain: 'e' };
    recordMistake(st, m);
    recordReviewHit(st, 'x');
    recordReviewHit(st, 'x');
    recordMistake(st, m);
    expect(st.mistakes.x.streak).toBe(0);
    expect(st.mistakes.x.count).toBe(2);
    recordReviewHit(st, 'x');
    recordReviewHit(st, 'x');
    recordReviewHit(st, 'x');
    expect(st.mistakes.x.resolvedAt).toBeTruthy();
  });
});

describe('emparejar el vocabulario nuevo', () => {
  it('casi todas las sesiones tienen un ejercicio de emparejar', () => {
    const withMatch = ALL_LESSONS.filter((l) => l.steps.some((s) => s.kind === 'match')).length;
    expect(withMatch / ALL_LESSONS.length).toBeGreaterThan(0.75);
  });

  it('se coloca antes de la aplicación y usa las palabras nuevas', () => {
    const lesson: Lesson = {
      id: 't',
      week: 1,
      day: 1,
      title: 't',
      goal: 'g',
      newWords: [],
      steps: [
        { kind: 'vocab', section: 'explicacion', words: ['red=rojo', 'blue=azul', 'green=verde, verdoso'].map((x) => ({ word: x.split('=')[0], es: x.split('=')[1], phrase: '', phraseEs: '' })) },
        { kind: 'write', id: 't-w', section: 'aplicacion', tag: 'colores', prompt: 'rojo', accept: ['red'], explain: '' },
      ],
    };
    const out = withVocabMatch(lesson);
    expect(out.steps[1]).toMatchObject({ kind: 'match', pairs: [['red', 'rojo'], ['blue', 'azul'], ['green', 'verde']] });
    expect(withVocabMatch(out)).toBe(out);
  });

  it('no lo crea si dos traducciones coinciden (sería ambiguo)', () => {
    const lesson: Lesson = {
      id: 't2',
      week: 1,
      day: 1,
      title: 't',
      goal: 'g',
      newWords: [],
      steps: [{ kind: 'vocab', section: 'explicacion', words: ['hi=hola', 'hello=hola', 'bye=adiós'].map((x) => ({ word: x.split('=')[0], es: x.split('=')[1], phrase: '', phraseEs: '' })) }],
    };
    expect(withVocabMatch(lesson)).toBe(lesson);
  });
});
