import { describe, expect, it } from 'vitest';
import { CLOZE, clozeByWeek, clozeSolution } from '../src/content/cloze';
import { WEEKS } from '../src/content/curriculum';
import { checkAnswer } from '../src/lib/answer';
import { clozeAsWrite, clozePractice, EXAM_SIZE, examGrade, examQuestions, gradeLabel, needsAudio, seeded, startedWeeks } from '../src/lib/exam';
import { exerciseVersions } from '../src/lib/progress';
import { freshState, withDefaults } from '../src/lib/store';
import type { AppState } from '../src/types';

describe('banco de frases para completar', () => {
  it('unas 20 frases por cada una de las 16 semanas', () => {
    for (const w of WEEKS) expect(clozeByWeek(w.number).length).toBeGreaterThanOrEqual(20);
  });

  it('cada frase tiene un solo hueco, traducción y respuestas que se aceptan', () => {
    const problems = CLOZE.flatMap((c) => [
      c.text.split('___').length !== 2 && `${c.id}: debe tener un solo hueco`,
      !c.es && `${c.id}: sin traducción`,
      !c.answers.length && `${c.id}: sin respuesta`,
      ...c.answers.map((a) => checkAnswer(a, c.answers).verdict !== 'correct' && `${c.id}: «${a}» no se acepta`),
      // La pista entre paréntesis no puede regalar la respuesta (salvo los verbos base, que cambian de forma).
      (/\(([^)]*)\)/.exec(c.text)?.[1] ?? '').toLowerCase() === c.answers[0].toLowerCase() && !/^(go|get|get up|do|have|drink|eat|need|work|live|watch|listen|be|study|buy|play|hear|take)$/.test(c.answers[0]) && `${c.id}: la pista es la respuesta`,
    ]).filter(Boolean);
    expect(problems).toEqual([]);
  });

  it('ids únicos y la solución quita la pista', () => {
    expect(new Set(CLOZE.map((c) => c.id)).size).toBe(CLOZE.length);
    const c = CLOZE.find((x) => x.text.includes('(live)'))!;
    expect(clozeSolution(c)).toBe('She lives in London.');
  });

  it('una frase fallada vuelve en «Mis errores» como ejercicio de escribir', () => {
    const [v] = exerciseVersions(CLOZE[0].id);
    expect(v).toMatchObject({ kind: 'write', accept: CLOZE[0].answers });
  });
});

describe('práctica de completar frases', () => {
  it('saca el número pedido, de las semanas pedidas y sin repetir', () => {
    for (const n of [5, 8, 10]) {
      const set = clozePractice([3, 4], n, seeded(7));
      expect(set).toHaveLength(n);
      expect(new Set(set.map((c) => c.id)).size).toBe(n);
      expect(set.every((c) => c.week === 3 || c.week === 4)).toBe(true);
    }
  });

  it('va cambiando: la tanda siguiente evita las frases de la anterior', () => {
    const first = clozePractice([1], 10, seeded(1));
    const second = clozePractice([1], 10, seeded(2), new Set(first.map((c) => c.id)));
    expect(second.some((c) => first.some((f) => f.id === c.id))).toBe(false);
  });

  it('las semanas son las que has empezado (o la primera)', () => {
    const st = freshState();
    expect(startedWeeks(st)).toEqual([1]);
    st.lessons[WEEKS[2].lessons[0].id] = { attempts: 1, bestScore: 0.5, lastScore: 0.5, lastAt: '' };
    expect(startedWeeks(st)).toEqual([3]);
  });

  it('como ejercicio, se responde solo con la palabra que falta', () => {
    const ex = clozeAsWrite(CLOZE[0]);
    expect(checkAnswer('my', ex.accept).verdict).toBe('correct');
    expect(checkAnswer('your', ex.accept).verdict).toBe('wrong');
  });
});

describe('examen de cada semana', () => {
  it('30 preguntas distintas en todas las semanas, con frases para completar y ejercicios de las sesiones', () => {
    for (const w of WEEKS) {
      const qs = examQuestions(w.number, seeded(w.number));
      expect(qs, `semana ${w.number}`).toHaveLength(EXAM_SIZE);
      expect(new Set(qs.map((q) => q.id)).size).toBe(EXAM_SIZE);
      expect(qs.filter((q) => q.id.startsWith('cz-')).length).toBeGreaterThanOrEqual(10);
      expect(qs.some((q) => !q.id.startsWith('cz-'))).toBe(true);
      expect(qs.every((q) => q.kind !== 'speak' && q.kind !== 'match')).toBe(true);
      // Sin dictados, deletreos ni preguntas que solo se responden escuchando.
      expect(qs.filter(needsAudio).map((q) => q.id)).toEqual([]);
    }
  });

  it('las preguntas cambian de un examen a otro', () => {
    const a = examQuestions(5, seeded(11)).map((q) => q.id);
    const b = examQuestions(5, seeded(12)).map((q) => q.id);
    expect(a).not.toEqual(b);
    expect(a.filter((id) => !b.includes(id)).length).toBeGreaterThan(5);
  });

  it('nota del 1 al 10 con un decimal', () => {
    expect(examGrade(30, 30)).toBe(10);
    expect(examGrade(15, 30)).toBe(5);
    expect(examGrade(22, 30)).toBe(7.3);
    expect(examGrade(0, 30)).toBe(1);
    expect([4.9, 5, 6, 7, 9].map(gradeLabel)).toEqual(['Suspenso', 'Aprobado', 'Bien', 'Notable', 'Sobresaliente']);
  });

  it('los datos guardados antes de esta versión siguen funcionando', () => {
    const old = { ...freshState() } as Partial<AppState>;
    delete old.exams;
    expect(withDefaults(old as AppState).exams).toEqual({});
  });
});
