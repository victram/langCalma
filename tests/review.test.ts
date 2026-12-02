import { describe, expect, it } from 'vitest';
import { ALL_LESSONS } from '../src/content/curriculum';
import { DAILY_DAYS, DAILY_SIZE, dailyReview, dueReviews, scheduleReview } from '../src/lib/review';
import { freshState, recordMistake, withDefaults } from '../src/lib/store';
import type { AppState } from '../src/types';

const DAY = 86_400_000;
const t0 = new Date(2026, 0, 10, 12, 0);
const later = (days: number) => new Date(t0.getTime() + days * DAY);

function passed(n: number): AppState {
  const st = freshState();
  for (const l of ALL_LESSONS.slice(0, n)) st.lessons[l.id] = { attempts: 1, bestScore: 0.9, lastScore: 0.9, lastAt: t0.toISOString(), passedAt: t0.toISOString() };
  return st;
}

describe('repaso diario de lo aprendido', () => {
  it('lo de una sesión superada vuelve al día siguiente, no antes', () => {
    const st = passed(1);
    expect(dueReviews(st, later(0.5))).toEqual([]);
    const due = dueReviews(st, later(1));
    expect(due.length).toBeGreaterThan(3);
    expect(due.every((d) => d.lessonId === ALL_LESSONS[0].id)).toBe(true);
  });

  it('no incluye sesiones sin superar, ni hablar ni emparejar', () => {
    const st = passed(1);
    st.lessons[ALL_LESSONS[1].id] = { attempts: 1, bestScore: 0.4, lastScore: 0.4, lastAt: t0.toISOString() };
    const kinds = new Set(dailyReview(st, later(2)).map((e) => e.kind));
    expect(kinds.has('speak')).toBe(false);
    expect(kinds.has('match')).toBe(false);
    expect(dueReviews(st, later(2)).some((d) => d.lessonId === ALL_LESSONS[1].id)).toBe(false);
  });

  it('cada acierto lo aleja más y un fallo lo trae al día siguiente', () => {
    const st = freshState();
    const gaps: number[] = [];
    for (let i = 0; i < DAILY_DAYS.length + 1; i++) {
      scheduleReview(st, 'x', true, t0);
      gaps.push(Math.round((new Date(st.reviews.x.due).getTime() - t0.getTime()) / DAY));
    }
    expect(gaps).toEqual([3, 7, 14, 30, 60, 60]);
    scheduleReview(st, 'x', false, t0);
    expect(st.reviews.x.box).toBe(-1);
    expect(new Date(st.reviews.x.due).getTime() - t0.getTime()).toBe(DAY);
  });

  it('un ejercicio repasado no vuelve hasta su nueva fecha', () => {
    const st = passed(1);
    const [first] = dueReviews(st, later(1));
    scheduleReview(st, first.id, true, later(1));
    expect(dueReviews(st, later(2)).some((d) => d.id === first.id)).toBe(false);
    expect(dueReviews(st, later(4.1)).some((d) => d.id === first.id)).toBe(true);
  });

  it('los errores pendientes van por su lado («Mis errores»), no se repiten aquí', () => {
    const st = passed(1);
    const [first] = dueReviews(st, later(1));
    recordMistake(st, { key: first.id, tag: 't', source: 'leccion', prompt: '', wrong: 'a', correct: 'b', explain: '' });
    expect(dueReviews(st, later(1)).some((d) => d.id === first.id)).toBe(false);
  });

  it('como mucho 12 y mezclando sesiones distintas', () => {
    const st = passed(6);
    const list = dailyReview(st, later(2));
    expect(list).toHaveLength(DAILY_SIZE);
    expect(list.every((e) => e.section === 'repaso')).toBe(true);
    const lessonOf = (id: string) => ALL_LESSONS.find((l) => l.steps.some((s) => 'id' in s && s.id === id))!.id;
    expect(new Set(list.slice(0, 6).map((e) => lessonOf(e.id))).size).toBe(6);
  });

  it('los datos guardados antes de esta versión siguen funcionando', () => {
    const old = { ...freshState() } as Partial<AppState>;
    delete old.reviews;
    expect(withDefaults(old as AppState).reviews).toEqual({});
  });
});
