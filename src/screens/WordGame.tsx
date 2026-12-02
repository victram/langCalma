import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Go } from '../App';
import { ILock } from '../components/Icons';
import { CATEGORY_BY_ID, checkWord, promptOf, solutionOf, WORD_CATEGORIES, WORDS, type Direction, type Word } from '../content/words';
import { speak } from '../lib/speech';
import { addActivity, useStore } from '../lib/store';
import { GAME, multiplier, newMedals, pickWord, recordGame, unlockedWeek, unlockedWords, type Medal, type WordDelta } from '../lib/wordgame';
import type { GameMode, GameResult } from '../types';

type Mode = GameMode;
type Phase = 'setup' | 'playing' | 'over';

interface Flash {
  kind: 'ok' | 'typo' | 'ko' | 'skip';
  text: string;
  id: number;
}

interface Summary {
  result: GameResult;
  played: Played[];
  record: boolean;
  earned: Medal[];
}

interface Played {
  word: Word;
  dir: Direction;
  result: 'ok' | 'typo' | 'skip';
  fails: number;
}

function makeRound(pool: Word[], recent: string[], state: Parameters<typeof pickWord>[2], mode: Mode) {
  const word = pickWord(pool, recent, state);
  const dir: Direction = mode === 'mix' ? (Math.random() < 0.5 ? 'es-en' : 'en-es') : mode;
  return { word, dir };
}

const MODE_LABEL: Record<Mode, string> = { 'es-en': 'Español → inglés', 'en-es': 'Inglés → español', mix: 'Mezcla' };

export function WordGame({ go }: { go: Go }) {
  const { state, update } = useStore();
  const [phase, setPhase] = useState<Phase>('setup');
  const [mode, setMode] = useState<Mode>('es-en');
  const [cat, setCat] = useState<string>('');
  const [voice, setVoice] = useState(true);
  const [summary, setSummary] = useState<Summary | null>(null);

  const week = unlockedWeek(state);
  const pool = useMemo(() => unlockedWords(state, cat || undefined), [state.lessons, cat]); // oxlint-disable-line react-hooks/exhaustive-deps -- solo cambia con el progreso del curso

  const finish = useCallback(
    (raw: GameResult, played: Played[], deltas: Record<string, WordDelta>) => {
      const result: GameResult = { ...raw, mode, cat };
      const record = result.score > 0 && result.score > state.game.best;
      const next = structuredClone(state);
      recordGame(next, result, deltas);
      const earned = newMedals(state, next);
      update((d) => {
        recordGame(d, result, deltas);
        addActivity(d, { seconds: result.seconds, exercises: result.correct + result.fails + result.skips, correct: result.correct });
      });
      setSummary({ result, played, record, earned });
      setPhase('over');
    },
    [state, update, mode, cat],
  );

  if (phase === 'playing') return <Playing pool={pool} mode={mode} voice={voice} onEnd={finish} onQuit={() => setPhase('setup')} />;

  if (phase === 'over' && summary)
    return <GameOver summary={summary} best={state.game.best} onAgain={() => setPhase('playing')} onSetup={() => setPhase('setup')} go={go} />;

  const last = state.game.history.slice(0, 5);
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="h1">Contrarreloj</h1>
          <div className="muted">Traduce palabras sueltas antes de que se acabe el tiempo.</div>
        </div>
        <div className="row gap">
          <div className="chip">🏆 Récord: {state.game.best} pts</div>
          <div className="chip">🔥 Mejor racha: {state.game.bestStreak}</div>
        </div>
      </div>

      <section className="hero game-hero">
        <div className="hero-kicker">Cómo se juega</div>
        <h2 className="hero-title sm">Empiezas con {GAME.start} segundos. Cada acierto suma tiempo y puntos.</h2>
        <div className="rules">
          <span>✅ Acierto <strong>+{GAME.bonus} s</strong></span>
          <span>❌ Fallo <strong>−{GAME.fail} s</strong></span>
          <span>⏭️ Saltar <strong>−{GAME.skip} s</strong></span>
          <span>🔥 Cada {GAME.comboStep} seguidas, más puntos (hasta ×{GAME.maxMultiplier})</span>
        </div>
        <p className="hero-sub">Si llegas a 0, se acaba la partida. Intenta fallar lo menos posible: una errata pequeña cuenta, pero vale la mitad.</p>
        <button className="btn white" onClick={() => setPhase('playing')}>
          Empezar · {pool.length} palabras
        </button>
      </section>

      <div className="row between section-row">
        <h3 className="section-title">Dirección</h3>
        <div className="seg">
          {(['es-en', 'en-es', 'mix'] as Mode[]).map((m) => (
            <button key={m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}>
              {MODE_LABEL[m]}
            </button>
          ))}
        </div>
      </div>

      <div className="row between section-row">
        <h3 className="section-title">Categoría</h3>
        <label className="row gap small muted toggle">
          <input type="checkbox" checked={voice} onChange={(e) => setVoice(e.target.checked)} /> Decir la palabra en inglés al acertar
        </label>
      </div>
      <div className="cat-grid">
        <button className={'cat-card' + (cat === '' ? ' on' : '')} onClick={() => setCat('')}>
          <span className="cat-icon">🎲</span>
          <strong>Todas</strong>
          <span className="muted small">{unlockedWords(state).length} palabras desbloqueadas</span>
        </button>
        {WORD_CATEGORIES.map((c) => {
          const locked = c.week > week;
          const n = WORDS.filter((w) => w.cat === c.id).length;
          return (
            <button key={c.id} className={'cat-card' + (cat === c.id ? ' on' : '') + (locked ? ' locked' : '')} disabled={locked} onClick={() => setCat(c.id)}>
              <span className="cat-icon">{locked ? <ILock size={18} /> : c.icon}</span>
              <strong>{c.name}</strong>
              <span className="muted small">{locked ? `Unidad ${c.week}` : `${n} palabras`}</span>
            </button>
          );
        })}
      </div>
      <p className="muted small">Las categorías se desbloquean al llegar a su unidad del curso. Ahora estás en la unidad {week}.</p>

      {last.length > 0 && (
        <div className="card">
          <h3>Últimas partidas</h3>
          {last.map((r) => (
            <div key={r.at} className="row between game-row">
              <span className="muted small">{new Date(r.at).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })}</span>
              <span className="small">
                {r.correct} aciertos · {r.fails} fallos · {r.skips} saltadas
              </span>
              <strong>{r.score} pts</strong>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- Partida ----------

function Playing({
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
          <span className="game-secs">{secs.toFixed(1)}</span>
          <span className="muted small">segundos</span>
        </div>
        <div className="game-bar">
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
        <div className="game-word">{promptOf(round.word, round.dir)}</div>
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
        <div className="game-flash-row">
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

// ---------- Fin de partida ----------

function GameOver({
  summary,
  best,
  onAgain,
  onSetup,
  go,
}: {
  summary: Summary;
  best: number;
  onAgain: () => void;
  onSetup: () => void;
  go: Go;
}) {
  const { result: r, played, record, earned } = summary;
  const tries = r.correct + r.fails;
  const accuracy = tries ? Math.round((r.correct / tries) * 100) : 0;
  const toReview = played.filter((p) => p.result === 'skip' || p.fails > 0 || p.result === 'typo');
  const good = played.filter((p) => p.result === 'ok' && p.fails === 0);

  useEffect(() => {
    // Pequeña pausa: si el tiempo se acaba mientras escribes, un Enter tardío no relanza la partida.
    const k = (e: KeyboardEvent) => e.key === 'Enter' && onAgain();
    const t = window.setTimeout(() => window.addEventListener('keydown', k), 1500);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', k);
    };
  }, [onAgain]);

  return (
    <div className="page">
      <section className="hero game-over">
        <div className="hero-kicker">{record ? '¡Nuevo récord!' : '¡Se acabó el tiempo!'}</div>
        <h2 className="hero-title">{r.score} puntos</h2>
        <p className="hero-sub">
          {r.correct} palabras en {r.seconds} s · récord: {Math.max(best, r.score)} pts
        </p>
        <div className="row gap">
          <button className="btn white" onClick={onAgain}>
            Jugar otra vez
          </button>
          <button className="btn ghost light" onClick={onSetup}>
            Cambiar opciones
          </button>
        </div>
      </section>

      <div className="stats four">
        <div className="card stat">
          <div>
            <div className="stat-n green-text">{r.correct}</div>
            <div className="muted small">aciertos</div>
          </div>
        </div>
        <div className="card stat">
          <div>
            <div className="stat-n red-text">{r.fails}</div>
            <div className="muted small">fallos</div>
          </div>
        </div>
        <div className="card stat">
          <div>
            <div className="stat-n">{r.skips}</div>
            <div className="muted small">saltadas</div>
          </div>
        </div>
        <div className="card stat">
          <div>
            <div className="stat-n">{accuracy}%</div>
            <div className="muted small">precisión · racha {r.bestStreak}</div>
          </div>
        </div>
      </div>

      {earned.length > 0 && (
        <div className="card new-medals">
          <h3>{earned.length === 1 ? '¡Medalla nueva!' : `¡${earned.length} medallas nuevas!`}</h3>
          <div className="new-medal-list">
            {earned.map((m) => (
              <div key={m.id} className="new-medal">
                <span className="medal-icon">{m.icon}</span>
                <div>
                  <strong>{m.title}</strong>
                  <div className="muted small">{m.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="two-col">
        <div className="card">
          <h3>Para repasar</h3>
          {toReview.length === 0 && <p className="muted small">¡Ningún fallo! Partida perfecta.</p>}
          {toReview.map((p, i) => (
            <div key={i} className="row between word-line">
              <span>{promptOf(p.word, p.dir)}</span>
              <span className="muted">→</span>
              <strong>{solutionOf(p.word, p.dir)}</strong>
              <span className="small muted">{p.result === 'skip' ? 'saltada' : p.result === 'typo' ? 'errata' : `${p.fails} ${p.fails === 1 ? 'fallo' : 'fallos'}`}</span>
            </div>
          ))}
        </div>
        <div className="card">
          <div className="row between">
            <h3>Acertadas a la primera</h3>
            <strong className="accent">{good.length}</strong>
          </div>
          <div className="word-chips">
            {good.map((p, i) => (
              <span key={i} className="word-chip ok">
                {p.word.en[0]} · {p.word.es[0]}
              </span>
            ))}
          </div>
          <button className="btn small" onClick={() => go({ name: 'achievements' })}>
            Ver mis logros
          </button>
        </div>
      </div>
    </div>
  );
}
