import { useState } from 'react';
import type { Go } from '../App';
import { ICheck, ICopy, ISave } from '../components/Icons';
import { ALL_LESSONS, lessonLabel, PASS_SCORE } from '../content/curriculum';
import { tagLabel } from '../content/tags';
import { useStore } from '../lib/store';
import { fmtMin, sessionSummary, type SessionResult } from '../lib/summary';

export function SessionEnd({ result, isReview, practice, go }: { result: SessionResult; isReview: boolean; practice?: 'dictation' | 'daily'; go: Go }) {
  const isDictation = practice === 'dictation';
  const { state } = useStore();
  const pct = Math.round(result.score * 100);
  const passed = result.score >= PASS_SCORE;
  const next = ALL_LESSONS[ALL_LESSONS.indexOf(result.lesson) + 1];
  const summary = sessionSummary(result, state);
  const [copied, setCopied] = useState('');

  const copy = async () => {
    await navigator.clipboard.writeText(summary);
    setCopied('Copiado al portapapeles');
  };
  const save = async () => {
    const name = `calma-resumen-${new Date().toISOString().slice(0, 10)}.md`;
    const path = window.calma ? await window.calma.saveText(name, summary) : null;
    if (path) setCopied('Guardado en ' + path);
  };

  if (isReview) {
    return (
      <div className="player">
        <div className="end">
          <div className={'end-score ' + (passed ? 'ok' : 'mid')}>{pct}%</div>
          <h1>{isDictation ? 'Dictado terminado' : practice === 'daily' ? 'Repaso diario terminado' : 'Repaso terminado'}</h1>
          <p className="muted">
            {result.correct} de {result.total} acertados.{' '}
            {isDictation
              ? 'Las frases que hayas fallado volverán en «Mis errores».'
              : practice === 'daily'
                ? 'Lo que has acertado volverá dentro de unos días, cada vez más espaciado; lo que has fallado pasa a «Mis errores».'
                : 'Cada error que aciertes 3 veces seguidas pasa a «Superados».'}
          </p>
          <div className="end-actions">
            <button className="btn" onClick={() => go({ name: 'home' })}>
              Inicio
            </button>
            {isDictation ? (
              <button className="btn primary" onClick={() => go({ name: 'player', mode: 'dictation' })}>
                Otro dictado
              </button>
            ) : (
              <button className="btn primary" onClick={() => go({ name: 'errors' })}>
                Ver mis errores
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="player">
      <div className="end">
        <div className={'end-score ' + (passed ? 'ok' : 'mid')}>{pct}%</div>
        <h1>{passed ? (pct >= 90 ? '¡Sesión superada con nota!' : '¡Sesión superada!') : 'Vamos a reforzar antes de avanzar'}</h1>
        <p className="muted">
          {lessonLabel(result.lesson)} · {result.lesson.title} · {result.correct}/{result.total} a la primera · {fmtMin(result.seconds)}
        </p>
        {passed ? (
          <p className="end-goal">
            <ICheck size={18} /> {result.lesson.goal}
          </p>
        ) : (
          <p className="end-goal warn">
            Necesitas un {Math.round(PASS_SCORE * 100)} % para pasar a la siguiente sesión. No pasa nada: al repetirla saldrán ejemplos diferentes, y tus errores
            te esperan en «Mis errores».
          </p>
        )}

        {result.errors.length > 0 && (
          <div className="card end-errors">
            <h3>Lo que conviene repasar</h3>
            {result.errors.slice(0, 6).map((e, i) => (
              <div className="err-row" key={i}>
                <span className="dot" />
                <span className="err-tag">{tagLabel(e.tag)}</span>
                {e.wrong && <span className="strike">{e.wrong}</span>}
                <span className="arrow">→</span>
                <span className="fix">{e.correct}</span>
              </div>
            ))}
          </div>
        )}

        <div className="card summary-card">
          <div className="summary-head">
            <h3>Resumen para guardar</h3>
            <div className="row gap">
              <button className="btn small" onClick={copy}>
                <ICopy size={15} /> Copiar
              </button>
              {window.calma && (
                <button className="btn small" onClick={save}>
                  <ISave size={15} /> Guardar .md
                </button>
              )}
            </div>
          </div>
          <pre className="summary-text">{summary}</pre>
          {copied && <p className="muted small">{copied}</p>}
        </div>

        <div className="end-actions">
          <button className="btn" onClick={() => go({ name: 'home' })}>
            Volver al inicio
          </button>
          {passed && next ? (
            <button className="btn primary" onClick={() => go({ name: 'intro', lessonId: next.id })}>
              Siguiente: {next.title}
            </button>
          ) : (
            <button className="btn primary" onClick={() => go({ name: 'intro', lessonId: result.lesson.id })}>
              Repetir la sesión
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
