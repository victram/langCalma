import { useCallback, useMemo, useState } from 'react';
import type { Go } from '../App';
import { ILock } from '../components/Icons';
import { WORD_CATEGORIES, WORDS } from '../content/words';
import { addActivity, useStore } from '../lib/store';
import { dueWords, GAME, newMedals, recordGame, unlockedWeek, unlockedWords, type WordDelta } from '../lib/wordgame';
import type { GameResult } from '../types';
import { GameOver } from './game/GameOver';
import { Playing } from './game/Playing';
import { DUE, MODE_LABEL, type Mode, type Played, type Summary } from './game/shared';

type Phase = 'setup' | 'playing' | 'over';

export function WordGame({ go }: { go: Go }) {
  const { state, update } = useStore();
  const [phase, setPhase] = useState<Phase>('setup');
  const [mode, setMode] = useState<Mode>('es-en');
  const [cat, setCat] = useState<string>('');
  const [voice, setVoice] = useState(true);
  const [summary, setSummary] = useState<Summary | null>(null);

  const week = unlockedWeek(state);
  const due = useMemo(() => dueWords(state), [state]);
  const pool = useMemo(() => (cat === DUE ? due : unlockedWords(state, cat || undefined)), [state.lessons, cat, due]); // oxlint-disable-line react-hooks/exhaustive-deps -- solo cambia con el progreso del curso

  const finish = useCallback(
    (raw: GameResult, played: Played[], deltas: Record<string, WordDelta>) => {
      const result: GameResult = { ...raw, mode, cat: cat === DUE ? '' : cat };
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
        <button className={'cat-card' + (cat === DUE ? ' on' : '') + (due.length ? '' : ' locked')} disabled={!due.length} onClick={() => setCat(DUE)}>
          <span className="cat-icon">🔁</span>
          <strong>Para repasar hoy</strong>
          <span className="muted small">{due.length ? `${due.length} palabras toca repasar` : 'Nada pendiente: vuelve mañana'}</span>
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
