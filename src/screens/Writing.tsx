import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Speaker } from '../components/Audio';
import { IRedo } from '../components/Icons';
import { ALL_WRITING, PASS_SCORE, WEEKS } from '../content/curriculum';
import { tagLabel } from '../content/tags';
import { nextLesson } from '../lib/summary';
import { addActivity, recordMistake, useStore } from '../lib/store';
import { checkWriting, wordCount, type WritingIssue } from '../lib/writingRules';

export function Writing() {
  const { state, update } = useStore();
  // Consignas de las semanas ya empezadas.
  const maxWeek = nextLesson(state)?.week ?? WEEKS.length;
  const prompts = useMemo(() => ALL_WRITING.filter((p) => p.week <= maxWeek), [maxWeek]);
  const [idx, setIdx] = useState(Math.max(0, prompts.findIndex((p) => p.week === maxWeek)));
  const prompt = prompts[idx];
  const [text, setText] = useState('');
  const [issues, setIssues] = useState<WritingIssue[] | null>(null);
  const [current, setCurrent] = useState(0);
  const [showModel, setShowModel] = useState(false);
  const [checks, setChecks] = useState<boolean[]>([]);
  const started = useRef(0);
  useEffect(() => {
    started.current = Date.now();
  }, [idx]);

  const correct = () => {
    const found = checkWriting(text);
    setIssues(found);
    setCurrent(0);
    update((d) => {
      for (const i of found)
        recordMistake(d, {
          key: `wr:${i.ruleId}:${i.wrong.toLowerCase()}`,
          tag: i.tag,
          source: 'escritura',
          prompt: `Escritura: ${prompt.title}`,
          wrong: i.wrong,
          correct: i.fix,
          explain: i.why,
        });
      d.writings.push({ promptId: prompt.id, text, at: new Date().toISOString(), issues: found.length });
      addActivity(d, { seconds: Math.min(20 * 60, Math.round((Date.now() - started.current) / 1000)) });
    });
  };

  const newPrompt = () => {
    setIdx((idx + 1) % prompts.length);
    reset();
  };
  const reset = () => {
    setText('');
    setIssues(null);
    setShowModel(false);
    setChecks([]);
  };

  if (!prompt) return null;
  const passedAny = Object.values(state.lessons).some((l) => l.bestScore >= PASS_SCORE);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="muted">Práctica libre</div>
          <h1 className="h1">Escribir</h1>
        </div>
        <div className="row gap">
          <button className="btn" onClick={reset}>
            Reescribir
          </button>
          {prompts.length > 1 && (
            <button className="btn primary" onClick={newPrompt}>
              Nueva consigna
            </button>
          )}
        </div>
      </div>

      <div className="write-grid">
        <div className="col">
          <div className="rule-box tight">
            <span className="label accent">
              Consigna · Semana {prompt.week} · {prompt.title}
            </span>
            <p className="strong">{prompt.task}</p>
            {!passedAny && <p className="muted small">Consejo: haz antes la primera sesión del temario.</p>}
          </div>
          <div className="card editor">
            {issues ? (
              <div
                className="marked"
                role="button"
                tabIndex={0}
                onClick={() => setIssues(null)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setIssues(null))}
                title="Pulsa para editar"
                aria-label="Texto corregido. Pulsa para volver a editarlo"
              >
                {renderMarked(text, issues, current)}
              </div>
            ) : (
              <textarea
                className="editor-input"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Escribe aquí en inglés…"
                spellCheck={false}
                autoFocus
              />
            )}
            <div className="editor-foot">
              <span className="muted small">{wordCount(text)} palabras</span>
              {issues ? (
                <span className={'small ' + (issues.length ? 'red-text' : 'green-text')}>
                  {issues.length ? `${issues.length} ${issues.length === 1 ? 'error' : 'errores'}` : 'Sin errores detectados'} ·{' '}
                  <button className="link" onClick={() => setIssues(null)}>
                    editar
                  </button>
                </span>
              ) : (
                <button className="btn primary" disabled={!text.trim()} onClick={correct}>
                  Corregir
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="col side">
          <div className="row between">
            <h3>Correcciones</h3>
            {issues && issues.length > 0 && (
              <span className="muted small">
                {current + 1} de {issues.length}
              </span>
            )}
          </div>
          {!issues && <p className="muted small">Escribe tu texto y pulsa «Corregir». El modelo se muestra después de que lo intentes.</p>}
          {issues?.map((i, n) =>
            n === current ? (
              <div className="card err-card" key={n}>
                <span className="label red-text">
                  Error {n + 1} de {issues.length} · {tagLabel(i.tag)}
                </span>
                <div className="err-fix">
                  <span className="strike">{i.wrong}</span> <span className="arrow">→</span> <span className="fix big">{i.fix}</span>
                </div>
                <p className="small">{i.why}</p>
                {n + 1 < issues.length && (
                  <button className="link" onClick={() => setCurrent(n + 1)}>
                    Siguiente error →
                  </button>
                )}
              </div>
            ) : (
              <button className="card err-mini" key={n} onClick={() => setCurrent(n)}>
                <span className="label">{tagLabel(i.tag)}</span>
                <span>
                  <span className="strike">{i.wrong}</span> → <strong>{i.fix}</strong>
                </span>
              </button>
            ),
          )}

          {issues && (
            <div className="card">
              <span className="label">Revisa tú también</span>
              <p className="muted small">El corrector detecta errores típicos, pero no todos. Marca lo que cumple tu texto:</p>
              {prompt.checklist.map((c, i) => (
                <label className="check" key={i}>
                  <input type="checkbox" checked={!!checks[i]} onChange={(e) => setChecks((v) => Object.assign([...v], { [i]: e.target.checked }))} />
                  {c}
                </label>
              ))}
              {showModel ? (
                <div className="model">
                  <span className="label">Un modelo posible</span>
                  <div className="row gap">
                    <Speaker text={prompt.model} size="sm" />
                    <span>{prompt.model}</span>
                  </div>
                </div>
              ) : (
                <button className="btn small" onClick={() => setShowModel(true)}>
                  Ver un modelo
                </button>
              )}
            </div>
          )}

          <div className="spacer" />
          <div className="note">
            <IRedo size={16} /> Los errores se guardan en «Mis errores» para repasarlos.
          </div>
        </div>
      </div>
    </div>
  );
}

function renderMarked(text: string, issues: WritingIssue[], current: number) {
  const out: ReactNode[] = [];
  let pos = 0;
  issues.forEach((i, n) => {
    if (i.start > pos) out.push(text.slice(pos, i.start));
    out.push(
      <mark key={n} className={n === current ? 'cur' : ''}>
        {text.slice(i.start, i.end)}
      </mark>,
    );
    pos = i.end;
  });
  out.push(text.slice(pos));
  return out;
}
