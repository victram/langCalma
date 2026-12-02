// Tipos y utilidades compartidos por las pantallas del Contrarreloj.
import type { Direction, Word } from '../../content/words';
import { pickWord, type Medal } from '../../lib/wordgame';
import type { GameMode, GameResult } from '../../types';

export type Mode = GameMode;

export interface Flash {
  kind: 'ok' | 'typo' | 'ko' | 'skip';
  text: string;
  id: number;
}

export interface Summary {
  result: GameResult;
  played: Played[];
  record: boolean;
  earned: Medal[];
}

export interface Played {
  word: Word;
  dir: Direction;
  result: 'ok' | 'typo' | 'skip';
  fails: number;
}

export function makeRound(pool: Word[], recent: string[], state: Parameters<typeof pickWord>[2], mode: Mode) {
  const word = pickWord(pool, recent, state);
  const dir: Direction = mode === 'mix' ? (Math.random() < 0.5 ? 'es-en' : 'en-es') : mode;
  return { word, dir };
}

/** Categoría especial: las palabras que toca repasar hoy (repaso espaciado). */
export const DUE = '__due';

export const MODE_LABEL: Record<Mode, string> = { 'es-en': 'Español → inglés', 'en-es': 'Inglés → español', mix: 'Mezcla' };
