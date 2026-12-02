import { useEffect } from 'react';
import type { Go } from '../../App';
import { promptOf, solutionOf } from '../../content/words';
import type { Summary } from './shared';

// ---------- Fin de partida ----------

export function GameOver({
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
