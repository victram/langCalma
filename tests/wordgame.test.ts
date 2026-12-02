import { describe, expect, it } from 'vitest';
import { checkWord, WORDS } from '../src/content/words';
import { freshState, withDefaults } from '../src/lib/store';
import { GAME, longestDayStreak, medals, multiplier, newMedals, pickWord, recordGame, unlockedWeek, unlockedWords } from '../src/lib/wordgame';
import type { AppState, GameResult } from '../src/types';

const result = (over: Partial<GameResult> = {}): GameResult => ({
  at: new Date(2026, 5, 10, 12, 0).toISOString(),
  score: 0,
  correct: 0,
  fails: 0,
  skips: 0,
  bestStreak: 0,
  seconds: 30,
  ...over,
});

describe('reglas del Contrarreloj', () => {
  it('el multiplicador sube cada 5 aciertos y se queda en ×4', () => {
    expect(multiplier(0)).toBe(1);
    expect(multiplier(GAME.comboStep)).toBe(2);
    expect(multiplier(999)).toBe(GAME.maxMultiplier);
  });

  it('un estado nuevo solo tiene abierta la unidad 1', () => {
    const s = freshState();
    expect(unlockedWeek(s)).toBe(1);
    expect(unlockedWords(s).every((w) => w.week === 1)).toBe(true);
    expect(unlockedWords(s).length).toBeGreaterThan(50);
  });

  it('pickWord no repite las palabras recientes', () => {
    const s = freshState();
    const pool = unlockedWords(s).slice(0, 10);
    const recent = pool.slice(0, 5).map((w) => w.id);
    for (let i = 0; i < 50; i++) expect(recent).not.toContain(pickWord(pool, recent, s).id);
  });

  it('pickWord da más peso a las palabras falladas', () => {
    const s = freshState();
    const [a, b] = unlockedWords(s);
    s.words[a.id] = { ok: 10, fail: 0, skip: 0, lastAt: '' };
    s.words[b.id] = { ok: 0, fail: 6, skip: 0, lastAt: '' };
    let seed = 1;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    let hitsB = 0;
    for (let i = 0; i < 400; i++) if (pickWord([a, b], [], s, rnd).id === b.id) hitsB++;
    expect(hitsB).toBeGreaterThan(300);
  });

  it('recordGame acumula estadísticas y palabras', () => {
    const s = freshState();
    recordGame(s, result({ score: 90, correct: 9, fails: 1, bestStreak: 6, mode: 'en-es' }), { 'colores:red': { ok: 2, fail: 1, skip: 0 } });
    recordGame(s, result({ score: 40, correct: 4, skips: 2, mode: 'en-es', cat: 'colores' }), { 'colores:red': { ok: 1, fail: 0, skip: 1 } });
    expect(s.game.plays).toBe(2);
    expect(s.game.best).toBe(90);
    expect(s.game.totalCorrect).toBe(13);
    expect(s.game.modes['en-es']).toBe(2);
    expect(s.game.catGames).toBe(1);
    expect(s.game.days).toHaveLength(1);
    expect(s.words['colores:red']).toMatchObject({ ok: 3, fail: 1, skip: 1 });
  });

  it('el historial guarda como mucho 30 partidas', () => {
    const s = freshState();
    for (let i = 0; i < 40; i++) recordGame(s, result({ score: i }), {});
    expect(s.game.history).toHaveLength(30);
    expect(s.game.history[0].score).toBe(39);
  });
});

describe('logros', () => {
  it('hay 62 medallas con ids únicos', () => {
    const ms = medals(freshState());
    expect(ms).toHaveLength(62);
    expect(new Set(ms.map((m) => m.id)).size).toBe(62);
  });

  it('newMedals detecta solo las recién conseguidas', () => {
    const a = freshState();
    const b = structuredClone(a);
    recordGame(b, result({ score: 60, correct: 6, bestStreak: 6 }), {});
    expect(
      newMedals(a, b)
        .map((m) => m.id)
        .sort(),
    ).toEqual(['first', 'p50', 's5']);
    expect(newMedals(b, b)).toEqual([]);
  });

  it('racha de días seguidos, aunque cambie el mes', () => {
    expect(longestDayStreak(['2026-02-27', '2026-02-28', '2026-03-01', '2026-03-05'])).toBe(3);
    expect(longestDayStreak(['2026-01-01', '2026-01-01'])).toBe(1);
  });
});

describe('estado guardado', () => {
  it('completa los campos que faltan en partidas antiguas', () => {
    const old = { ...freshState(), name: 'Ana', game: { best: 50, bestStreak: 3, plays: 2, totalCorrect: 10, history: [] } } as unknown as AppState;
    const s = withDefaults(old);
    expect(s.name).toBe('Ana');
    expect(s.game.best).toBe(50);
    expect(s.game.modes).toEqual({ 'es-en': 0, 'en-es': 0, mix: 0 });
    expect(s.game.days).toEqual([]);
  });
  it('sin datos devuelve un estado nuevo', () => {
    expect(withDefaults(null).lessons).toEqual({});
  });
});

describe('banco de palabras', () => {
  it('cada palabra se acepta en los dos sentidos con su primera forma', () => {
    for (const w of WORDS) {
      expect(checkWord(w, 'es-en', w.en[0])).toBe('correct');
      expect(checkWord(w, 'en-es', w.es[0])).toBe('correct');
    }
  });
});
