import { describe, expect, it } from 'vitest';
import { ALL_LESSONS, withVocabDictation } from '../src/content/curriculum';
import { checkAnswer, wordDiff } from '../src/lib/answer';
import { DICTATION_SIZE, dictationPool, dictationPractice } from '../src/lib/dictation';
import { freshState } from '../src/lib/store';
import type { DictationExercise, Lesson } from '../src/types';

const statuses = (g: string, e: string) => wordDiff(g, e).map((d) => `${d.word}:${d.status}`);

describe('dictado palabra a palabra', () => {
  it('todo bien', () => {
    expect(statuses('The door is open', 'The door is open.')).toEqual(['the:ok', 'door:ok', 'is:ok', 'open:ok']);
  });

  it('marca erratas, palabras que faltan y que sobran', () => {
    expect(statuses('I hav a big brother', 'I have a brother.')).toEqual(['i:ok', 'have:typo', 'a:ok', 'big:extra', 'brother:ok']);
    expect(statuses('I work home', 'I work from home.')).toEqual(['i:ok', 'work:ok', 'from:missing', 'home:ok']);
  });

  it('una palabra cambiada sale como sobra + falta', () => {
    expect(statuses('It is a kid', "It's a key")).toEqual(['it:ok', 'is:ok', 'a:ok', 'kid:extra', 'key:missing']);
  });

  it('trata igual las contracciones', () => {
    expect(wordDiff('I am late', "I'm late").every((d) => d.status === 'ok')).toBe(true);
  });
});

describe('dictado en cada sesión', () => {
  it('todas las sesiones tienen al menos un dictado', () => {
    expect(ALL_LESSONS.every((l) => l.steps.some((s) => s.kind === 'dictation'))).toBe(true);
  });

  it('los dictados generados se aceptan a sí mismos y no llevan cifras ni marcadores', () => {
    const gen = ALL_LESSONS.flatMap((l) => l.steps).filter((s): s is DictationExercise => s.kind === 'dictation' && s.id.endsWith('-vocab-dictation'));
    expect(gen.length).toBeGreaterThan(20);
    for (const d of gen) {
      expect(d.audio).not.toMatch(/[0-9{}]/);
      expect(checkAnswer(d.audio, d.accept).verdict).toBe('correct');
    }
  });

  it('se coloca al final de la aplicación y no repite una frase ya dictada', () => {
    const vocab = { kind: 'vocab' as const, section: 'explicacion' as const, words: [{ word: 'key', es: 'llave', phrase: "It's a key.", phraseEs: 'Es una llave.' }] };
    const write = { kind: 'write' as const, id: 'w', section: 'aplicacion' as const, tag: 't', prompt: 'p', accept: ['a'], explain: '' };
    const base: Lesson = { id: 'x', week: 1, day: 1, title: 't', goal: 'g', newWords: [], steps: [vocab, write, { kind: 'speak', id: 's', section: 'escucha', tag: 't', text: 'hi', es: 'hola' }] };
    const out = withVocabDictation(base);
    expect(out.steps.map((s) => s.kind)).toEqual(['vocab', 'write', 'dictation', 'speak']);
    const already: Lesson = { ...base, steps: [...base.steps, { kind: 'dictation', id: 'd', section: 'aplicacion', tag: 't', audio: "It's a key.", accept: ["It's a key."], explain: '' }] };
    expect(withVocabDictation(already).steps).toHaveLength(already.steps.length);
  });
});

describe('práctica de dictado', () => {
  it('sin sesiones empezadas no hay frases', () => {
    expect(dictationPool(freshState())).toEqual([]);
  });

  it('usa frases de las sesiones empezadas, sin repetir, como mucho 8', () => {
    const st = freshState();
    for (const l of ALL_LESSONS.slice(0, 10)) st.lessons[l.id] = { attempts: 1, bestScore: 1, lastScore: 1, lastAt: '' };
    const pool = dictationPool(st);
    expect(pool.length).toBeGreaterThan(DICTATION_SIZE);
    const pick = dictationPractice(st, 42);
    expect(pick).toHaveLength(DICTATION_SIZE);
    expect(new Set(pick.map((d) => d.audio)).size).toBe(DICTATION_SIZE);
    expect(pick.every((d) => d.section === 'repaso')).toBe(true);
    expect(dictationPractice(st, 42).map((d) => d.id)).toEqual(pick.map((d) => d.id));
  });
});
