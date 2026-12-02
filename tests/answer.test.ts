import { describe, expect, it } from 'vitest';
import { checkAnswer, diffWords, levenshtein, normalize } from '../src/lib/answer';

describe('normalize', () => {
  it('quita mayúsculas, tildes, puntuación y espacios de más', () => {
    expect(normalize('  ¡Hólá,   Mundo!  ')).toBe('hola mundo');
  });
  it('expande contracciones y apóstrofos tipográficos', () => {
    expect(normalize('I’m fine, it’s OK')).toBe('i am fine it is ok');
    expect(normalize("can't")).toBe('cannot');
    expect(normalize("can't", false)).toBe("can't");
  });
});

describe('levenshtein', () => {
  it('cuenta inserciones, borrados y cambios', () => {
    expect(levenshtein('kitten', 'sitting')).toBe(3);
    expect(levenshtein('', 'abc')).toBe(3);
    expect(levenshtein('same', 'same')).toBe(0);
  });
  it('dos letras intercambiadas cuentan como un solo error', () => {
    expect(levenshtein('nmae', 'name')).toBe(1);
    expect(levenshtein('teh', 'the')).toBe(1);
  });
});

describe('checkAnswer', () => {
  const accept = ["I'm a teacher.", 'I am a teacher.'];
  it('acepta la respuesta con o sin contracción', () => {
    expect(checkAnswer('I am a teacher', accept).verdict).toBe('correct');
    expect(checkAnswer("I'm a teacher", accept).verdict).toBe('correct');
  });
  it('una letra mal en una frase larga es errata', () => {
    const r = checkAnswer('I am a teachar', accept);
    expect(r.verdict).toBe('typo');
  });
  it('una palabra que falta es fallo', () => {
    expect(checkAnswer('I am teacher', accept).verdict).toBe('wrong');
  });
  it('si salta una pista de error típico, no se da por errata y se explica', () => {
    const r = checkAnswer('I am a teachers', accept, [{ pattern: 'teachers', msg: 'Sobra la «s».' }]);
    expect(r.verdict).toBe('wrong');
    expect(r.notes[0]).toBe('Sobra la «s».');
  });
  it('un patrón de pista mal escrito no rompe la corrección', () => {
    expect(() => checkAnswer('x', accept, [{ pattern: '(', msg: 'roto' }])).not.toThrow();
  });
  it('avisa de la «i» minúscula sin restar', () => {
    const r = checkAnswer("i'm a teacher", accept);
    expect(r.verdict).toBe('correct');
    expect(r.notes.join(' ')).toMatch(/mayúscula/);
  });
  it('las respuestas cortas no admiten erratas', () => {
    expect(checkAnswer('cta', ['cat']).verdict).toBe('wrong');
  });
});

describe('diffWords', () => {
  it('marca las palabras que no están en la respuesta modelo', () => {
    expect(diffWords('I is happy', 'I am happy')).toEqual([
      { word: 'I', ok: true },
      { word: 'is', ok: false },
      { word: 'happy', ok: true },
    ]);
  });
});
