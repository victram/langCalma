import { useCallback, useEffect, useRef, useState } from 'react';
import { CATEGORY_BY_ID, checkWord, promptOf, solutionOf, type Word } from '../../content/words';
import { speak } from '../../lib/speech';
import { useStore } from '../../lib/store';
import { GAME, multiplier, type WordDelta } from '../../lib/wordgame';
import type { GameResult } from '../../types';
import { makeRound, type Flash, type Mode, type Played } from './shared';

// ---------- Partida ----------

export function Playing({
  pool,
  mode,
  voice,
  onEnd,
  onQuit,
}: {
  pool: Word[];
  mode: Mode;
  voice: boolean;
  onEnd: (r: GameResult, played: Played[], deltas: Record<string, WordDelta>) => void;
  onQuit: () => void;
}) {
  const { state } = useStore();
  const startedAt = useRef(0);
  const endAt = useRef(0);
  const recent = useRef<string[]>([]);
  const played = useRef<Played[]>([]);
  const deltas = useRef<Record<string, WordDelta>>({});
  const failsOnWord = useRef(0);
  const ended = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const newRound = () => {
    const r = makeRound(pool, recent.current, state, mode);
    recent.current.push(r.word.id);
    failsOnWord.current = 0;
    return r;
  };

  const [round, setRound] = useState(() => makeRound(pool, [], state, mode));
  const [value, setValue] = useState('');
  const [left, setLeft] = useState(GAME.start * 1000);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [counts, setCounts] = useState({ correct: 0, fails: 0, skips: 0, bestStreak: 0 });
  const [flash, setFlash] = useState<Flash | null>(null);
  const [shake, setShake] = useState(0);

  const delta = (id: string) => (deltas.current[id] ??= { ok: 0, fail: 0, skip: 0 });
  const show = (kind: Flash['kind'], text: string) => setFlash({ kind, text, id: Date.now() + Math.random() });

  // Los refs guardan el marcador real; el estado solo sirve para pintarlo.
  const scoreRef = useRef(0);
  const countsRef = useRef({ correct: 0, fails: 0, skips: 0, bestStreak: 0 });
  const setCountsBoth = (fn: (c: typeof countsRef.current) => typeof countsRef.current) => {
    countsRef.current = fn(countsRef.current);
    setCounts(countsRef.current);
  };

  const end = useCallback(() => {
    if (ended.current) return;
    ended.current = true;
    const seconds = Math.round((performance.now() - startedAt.current) / 1000);
    const c = countsRef.current;
    onEnd({ at: new Date().toISOString(), score: scoreRef.current, correct: c.correct, fails: c.fails, skips: c.skips, bestStreak: c.bestStreak, seconds }, played.current, deltas.current);
  }, [onEnd]);

  // Arranque: el reloj empieza al montar la partida.
  useEffect(() => {
    startedAt.current = performance.now();
    endAt.current = startedAt.current + GAME.start * 1000;
    recent.current = [round.word.id];
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- solo al empezar la partida
  }, []);

  // Reloj.
  useEffect(() => {
    const t = window.setInterval(() => {
      const ms = Math.max(0, endAt.current - performance.now());
      setLeft(ms);
      if (ms <= 0) {
        window.clearInterval(t);
        end();
      }
    }, 100);
    return () => window.clearInterval(t);
  }, [end]);

  useEffect(() => inputRef.current?.focus(), [round]);

  const addTime = (s: number) => {
    endAt.current += s * 1000;
    setLeft(Math.max(0, endAt.current - performance.now()));
  };

  const submit = () => {
    if (ended.current || !value.trim()) return;
    const { word, dir } = round;
    const v = checkWord(word, dir, value);
    if (v === 'wrong') {
      addTime(-GAME.fail);
      failsOnWord.current += 1;
      delta(word.id).fail += 1;
      setCountsBoth((c) => ({ ...c, fails: c.fails + 1 }));
      setStreak(0);
      setShake((n) => n + 1);
      show('ko', `«${value.trim()}» no es · −${GAME.fail} s`);
      setValue('');
      return;
    }
    const s = streak + 1;
    const pts = Math.round((v === 'typo' ? GAME.points / 2 : GAME.points) * multiplier(streak));
    addTime(GAME.bonus);
    scoreRef.current += pts;
    setScore(scoreRef.current);
    setStreak(s);
    setCountsBoth((c) => ({ ...c, correct: c.correct + 1, bestStreak: Math.max(c.bestStreak, s) }));
    delta(word.id).ok += 1;
    played.current.push({ word, dir, result: v === 'typo' ? 'typo' : 'ok', fails: failsOnWord.current });
    show(v === 'typo' ? 'typo' : 'ok', v === 'typo' ? `Casi: se escribe «${solutionOf(word, dir)}» · +${pts}` : `+${pts} pts · +${GAME.bonus} s`);
    if (voice) void speak(word.en[0]);
    setValue('');
    setRound(newRound());
  };

  const skip = () => {
    if (ended.current) return;
    const { word, dir } = round;
    addTime(-GAME.skip);
    delta(word.id).skip += 1;
    setCountsBoth((c) => ({ ...c, skips: c.skips + 1 }));
    setStreak(0);
    played.current.push({ word, dir, result: 'skip', fails: failsOnWord.current });
    show('skip', `Era «${solutionOf(word, dir)}» · −${GAME.skip} s`);
    setValue('');
    setRound(newRound());
  };

  const secs = left / 1000;
  const c = CATEGORY_BY_ID.get(round.word.cat);
  const mult = multiplier(streak);
  const danger = secs <= 5;

  return (
    <div className="page game-page">
      <div className="game-top">
        <div className={'game-clock' + (danger ? ' danger' : '')}>
          <span className="game-secs" aria-hidden="true">
            {secs.toFixed(1)}
          </span>
          <span className="muted small" aria-hidden="true">
            segundos
          </span>
          {/* El lector de pantalla no lee el reloj a cada décima: solo avisa cuando queda poco. */}
          <span className="sr-only" aria-live="assertive">
            {secs <= 5 ? 'Quedan menos de 5 segundos' : secs <= 10 ? 'Quedan menos de 10 segundos' : ''}
          </span>
        </div>
        <div className="game-bar" aria-hidden="true">
          <div className={danger ? 'danger' : ''} style={{ width: `${Math.min(100, (secs / GAME.start) * 100)}%` }} />
        </div>
        <div className="game-stats">
          <div>
            <strong>{score}</strong>
            <span className="muted small">puntos</span>
          </div>
          <div>
            <strong className={mult > 1 ? 'accent' : ''}>×{mult}</strong>
            <span className="muted small">racha {streak}</span>
          </div>
          <div>
            <strong className="green-text">{counts.correct}</strong>
            <span className="muted small">aciertos</span>
          </div>
          <div>
            <strong className="red-text">{counts.fails}</strong>
            <span className="muted small">fallos</span>
          </div>
        </div>
      </div>

      <div className={'card game-card' + (shake ? ' shake-' + (shake % 2) : '')}>
        <span className="label accent">
          {c?.icon} {c?.name} · {round.dir === 'es-en' ? 'Escríbela en inglés' : 'Escríbela en español'}
        </span>
        <div className="game-word" lang={round.dir === 'en-es' ? 'en' : 'es'} aria-live="polite">
          {promptOf(round.word, round.dir)}
        </div>
        <input
          ref={inputRef}
          className="answer-input game-input"
          value={value}
          autoComplete="off"
          spellCheck={false}
          placeholder={round.dir === 'es-en' ? 'En inglés…' : 'En español…'}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') submit();
            if (e.key === 'Escape') {
              e.preventDefault();
              skip();
            }
          }}
        />
        <div className="game-flash-row" role="status" aria-live="polite">
          {flash && (
            <span key={flash.id} className={'game-flash ' + flash.kind}>
              {flash.text}
            </span>
          )}
        </div>
        <div className="row between">
          <span className="muted small">Enter: comprobar · Esc: saltar (−{GAME.skip} s)</span>
          <div className="row gap">
            <button className="btn small" onClick={skip}>
              Saltar −{GAME.skip} s
            </button>
            <button className="btn small primary" onClick={submit} disabled={!value.trim()}>
              Comprobar
            </button>
          </div>
        </div>
      </div>
      <div className="row between">
        <button className="btn ghost small" onClick={onQuit}>
          ← Salir sin guardar
        </button>
        <button className="btn ghost small" onClick={end}>
          Terminar y ver puntos
        </button>
      </div>
    </div>
  );
}
