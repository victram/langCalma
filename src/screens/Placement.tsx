// Examen de nivel: 40 preguntas de A1 a C2 y un resultado claro en la escala europea.
import { useEffect, useMemo, useState } from 'react';
import type { Go } from '../App';
import { Speaker } from '../components/Audio';
import { Bar } from '../components/Bar';
import { ICheck, IX } from '../components/Icons';
import { Modal } from '../components/Modal';
import { LEVEL_INFO, LEVELS, passMark, PLACEMENT, scorePlacement, type PlacementOutcome } from '../content/placement';
import { hasSpeech, stopSpeaking } from '../lib/speech';
import { useStore } from '../lib/store';

type Phase = 'intro' | 'quiz' | 'result';
const DONT_KNOW = -1;

/** Baraja las opciones de forma estable (la misma pregunta, el mismo orden). */
function order(id: string): number[] {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const idx = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0;
    const j = h % (i + 1);
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx;
}

export function Placement({ go }: { go: Go }) {
  const { update } = useStore();
  const [phase, setPhase] = useState<Phase>('intro');
  const [pos, setPos] = useState(0);
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [outcome, setOutcome] = useState<PlacementOutcome | null>(null);
  const [confirm, setConfirm] = useState<'exit' | 'finish' | null>(null);
  const speech = useMemo(() => hasSpeech(), []);

  const qn = PLACEMENT[pos];
  const opts = useMemo(() => order(qn.id), [qn.id]);

  useEffect(() => () => stopSpeaking(), []);

  const finish = (all: Record<string, number>) => {
    stopSpeaking();
    const answers = Object.fromEntries(PLACEMENT.map((x) => [x.id, all[x.id] === 0]));
    const res = scorePlacement(answers);
    update((d) => {
      d.placements.push({
        at: new Date().toISOString(),
        level: res.level,
        correct: res.correct,
        total: res.total,
        byLevel: res.byLevel.map(({ level, correct, total }) => ({ level, correct, total })),
      });
    });
    setOutcome(res);
    setPicked(all);
    setConfirm(null);
    setPhase('result');
  };

  const answer = (option: number) => {
    const all = { ...picked, [qn.id]: option };
    setPicked(all);
    stopSpeaking();
    if (pos + 1 < PLACEMENT.length) setPos(pos + 1);
    else finish(all);
  };

  // Teclado: 1–4 eligen, 5 = «No lo sé».
  useEffect(() => {
    if (phase !== 'quiz' || confirm) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea')) return;
      const n = Number(e.key);
      if (n >= 1 && n <= 4) answer(opts[n - 1]);
      else if (n === 5) answer(DONT_KNOW);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const restart = () => {
    setPicked({});
    setPos(0);
    setOutcome(null);
    setPhase('intro');
  };

  if (phase === 'intro') {
    return (
      <div className="player">
        <div className="end placement-intro">
          <div className="level-scale" aria-hidden="true">
            {LEVELS.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </div>
          <h1>Examen de nivel</h1>
          <p className="muted">
            40 preguntas de gramática, vocabulario, lectura y comprensión auditiva, ordenadas de más fácil (A1) a más difícil (C2). Unos 15 minutos.
          </p>
          <ul className="placement-rules">
            <li>Si no sabes una respuesta, pulsa «No lo sé»: adivinar solo hace el resultado menos fiable.</li>
            <li>Es normal no saber las últimas: están pensadas para niveles muy avanzados.</li>
            <li>No verás si aciertas hasta el final, como en un examen.</li>
            {!speech && <li>No hay voz en inglés instalada: las preguntas de audio se mostrarán como texto.</li>}
          </ul>
          <div className="end-actions">
            <button className="btn" onClick={() => go({ name: 'home' })}>
              Ahora no
            </button>
            <button className="btn primary" onClick={() => setPhase('quiz')}>
              Empezar el examen
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'result' && outcome) return <PlacementResult outcome={outcome} picked={picked} go={go} restart={restart} />;

  return (
    <div className="player">
      <header className="player-head">
        <button className="icon-btn square" onClick={() => setConfirm('exit')} title="Salir" aria-label="Salir del examen">
          <IX />
        </button>
        <div className="player-progress">
          <div className="player-title">
            <span>Examen de nivel</span>
            <span className="muted">
              {pos + 1} / {PLACEMENT.length}
            </span>
          </div>
          <Bar value={pos / PLACEMENT.length} label="Preguntas respondidas" />
        </div>
        <button className="btn small ghost" onClick={() => setConfirm('finish')}>
          Terminar aquí
        </button>
      </header>

      <div className="player-body">
        <div className="player-inner" key={qn.id}>
          <div className="section-chip">
            Pregunta {pos + 1} · {qn.skill}
          </div>
          <div className="exercise">
            {qn.audio && speech && (
              <div className="listen-row">
                <Speaker text={qn.audio} size="lg" autoPlay />
                <span className="muted">Escucha y responde · puedes repetirlo</span>
              </div>
            )}
            {qn.audio && !speech && (
              <blockquote className="placement-text" lang="en">
                {qn.audio}
              </blockquote>
            )}
            {qn.text && (
              <blockquote className="placement-text" lang="en">
                {qn.text}
              </blockquote>
            )}
            <h1 className="ex-prompt" lang={qn.skill === 'Comprensión auditiva' ? 'es' : 'en'}>
              {qn.prompt}
            </h1>
            <div className="options">
              {opts.map((o, i) => (
                <button key={o} className="option" onClick={() => answer(o)}>
                  <span className="key">{i + 1}</span>
                  <span lang={qn.skill === 'Comprensión auditiva' ? 'es' : 'en'}>{qn.options[o]}</span>
                </button>
              ))}
            </div>
            <button className="btn ghost dont-know" onClick={() => answer(DONT_KNOW)}>
              No lo sé <span className="muted small">(5)</span>
            </button>
          </div>
        </div>
      </div>

      {confirm && (
        <Modal label={confirm === 'exit' ? '¿Salir del examen?' : '¿Terminar el examen aquí?'} small onClose={() => setConfirm(null)}>
          <h2>{confirm === 'exit' ? '¿Salir del examen?' : '¿Terminar el examen aquí?'}</h2>
          <p className="muted">
            {confirm === 'exit'
              ? 'No se guardará ningún resultado.'
              : `Las ${PLACEMENT.length - pos} preguntas que faltan contarán como «No lo sé». Úsalo si ya te resultan demasiado difíciles.`}
          </p>
          <div className="modal-actions">
            <button className="btn" onClick={() => setConfirm(null)}>
              Seguir con el examen
            </button>
            {confirm === 'exit' ? (
              <button className="btn danger" onClick={() => go({ name: 'home' })}>
                Salir
              </button>
            ) : (
              <button className="btn primary" onClick={() => finish(picked)}>
                Ver mi nivel
              </button>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}

function PlacementResult({ outcome, picked, go, restart }: { outcome: PlacementOutcome; picked: Record<string, number>; go: Go; restart: () => void }) {
  const info = LEVEL_INFO[outcome.level ?? 'pre'];
  const failed = PLACEMENT.filter((x) => picked[x.id] !== 0);

  return (
    <div className="player">
      <div className="end placement-result">
        <div className="muted">Tu nivel de inglés es</div>
        <div className="level-badge" aria-label={`Nivel ${outcome.level ?? 'principiante, por debajo de A1'}`}>
          {outcome.level ?? 'Pre-A1'}
        </div>
        <h1>{info.name}</h1>
        <p>{info.can}</p>

        <div className="level-ladder" role="list" aria-label="Resultado por nivel">
          {outcome.byLevel.map((s) => (
            <div key={s.level} role="listitem" className={'ladder-row' + (s.passed ? ' passed' : '') + (s.level === outcome.level ? ' mine' : '')}>
              <strong>{s.level}</strong>
              <Bar value={s.correct / s.total} tone={s.passed ? 'green' : undefined} label={`Aciertos en ${s.level}`} />
              <span className="small">
                {s.correct}/{s.total}
              </span>
              <span className={'ladder-mark small ' + (s.passed ? 'green-text' : 'muted')}>{s.passed ? <ICheck size={14} /> : `necesitas ${passMark(s.total)}`}</span>
            </div>
          ))}
        </div>
        <p className="muted small">
          {outcome.correct} de {outcome.total} aciertos. Un nivel se supera acertando el 60 % de sus preguntas, y tu nivel es el más alto que superas sin saltarte ninguno anterior.
        </p>

        <p className="end-goal">{info.next}</p>

        {failed.length > 0 && (
          <details className="placement-review">
            <summary>Ver las {failed.length} preguntas que fallaste o no sabías</summary>
            {failed.map((x) => (
              <div key={x.id} className="review-row">
                <span className="pill grey">{x.level}</span>
                <div className="col tight">
                  <span lang={x.audio ? undefined : 'en'}>{x.audio ? `(audio) «${x.audio}» — ${x.prompt}` : x.prompt}</span>
                  <strong>→ {x.options[0]}</strong>
                  <span className="muted small">{x.explain}</span>
                </div>
              </div>
            ))}
          </details>
        )}

        <p className="muted small">Es una estimación orientativa con 40 preguntas: no sustituye a un examen oficial.</p>
        <div className="end-actions">
          <button className="btn" onClick={restart}>
            Repetir examen
          </button>
          <button className="btn primary" onClick={() => go({ name: 'home' })}>
            Ir a Inicio
          </button>
        </div>
      </div>
    </div>
  );
}
