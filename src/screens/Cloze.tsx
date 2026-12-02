// Completar frases: una hoja de 5, 8 o 10 frases con un hueco cada una, que se
// corrige de golpe. Cada tanda se sortea, así que no salen siempre las mismas.
import { useRef, useState } from 'react';
import type { Go } from '../App';
import { ICheck, IX } from '../components/Icons';
import { clozeSolution, type ClozeItem } from '../content/cloze';
import { WEEKS } from '../content/curriculum';
import { checkAnswer, type Verdict } from '../lib/answer';
import { CLOZE_SIZES, clozePractice, seeded, startedWeeks } from '../lib/exam';
import { addActivity, recordMistake, useStore } from '../lib/store';

type Size = (typeof CLOZE_SIZES)[number];

export function Cloze({ go }: { go: Go }) {
  const { state, update } = useStore();
  const mine = startedWeeks(state);
  const [week, setWeek] = useState<number | 'mine'>('mine');
  const [size, setSize] = useState<Size>(10);
  const [round, setRound] = useState(0);
  const lastIds = useRef<Set<string>>(new Set());
  const [items, setItems] = useState<ClozeItem[]>(() => clozePractice(mine, 10, seeded(Date.now())));
  const [values, setValues] = useState<Record<string, string>>({});
  const [result, setResult] = useState<Record<string, Verdict> | null>(null);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const draw = (w = week, n = size) => {
    lastIds.current = new Set(items.map((i) => i.id));
    setItems(clozePractice(w === 'mine' ? mine : [w], n, seeded(Date.now() + round), lastIds.current));
    setValues({});
    setResult(null);
    setRound((r) => r + 1);
    inputs.current = [];
    requestAnimationFrame(() => inputs.current[0]?.focus());
  };

  const check = () => {
    const res: Record<string, Verdict> = {};
    for (const it of items) res[it.id] = (values[it.id] ?? '').trim() ? checkAnswer(values[it.id], it.answers).verdict : 'wrong';
    setResult(res);
    const ok = Object.values(res).filter((v) => v !== 'wrong').length;
    update((d) => {
      addActivity(d, { exercises: items.length, correct: ok });
      for (const it of items)
        if (res[it.id] === 'wrong')
          recordMistake(d, {
            key: it.id,
            tag: 'completar',
            source: 'escritura',
            prompt: `${it.text} (${it.es})`,
            wrong: (values[it.id] ?? '').trim() || '(en blanco)',
            correct: it.answers[0],
            explain: `${clozeSolution(it)}`,
          });
    });
  };

  const okCount = result ? Object.values(result).filter((v) => v !== 'wrong').length : 0;
  const filled = items.filter((i) => (values[i.id] ?? '').trim()).length;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="muted">Escribe la palabra que falta en cada frase</div>
          <h1 className="h1">Completar frases</h1>
        </div>
        <div className="row gap">
          <label className="sr-only" htmlFor="cloze-week">
            Semanas
          </label>
          <select
            id="cloze-week"
            className="select"
            value={week}
            onChange={(e) => {
              const w = e.target.value === 'mine' ? 'mine' : Number(e.target.value);
              setWeek(w);
              draw(w, size);
            }}
          >
            <option value="mine">Mis semanas ({mine.length === 1 ? `semana ${mine[0]}` : `${mine.length} semanas`})</option>
            {WEEKS.filter((w) => w.lessons.length).map((w) => (
              <option key={w.number} value={w.number}>
                Semana {w.number} · {w.title}
              </option>
            ))}
          </select>
          <div className="seg" role="group" aria-label="Número de frases">
            {CLOZE_SIZES.map((n) => (
              <button
                key={n}
                className={size === n ? 'on' : ''}
                aria-pressed={size === n}
                onClick={() => {
                  setSize(n);
                  draw(week, n);
                }}
              >
                {n} frases
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="card cloze-sheet">
        <ol className="cloze-list">
          {items.map((it, i) => {
            const [before, after] = it.text.split('___');
            const v = result?.[it.id];
            return (
              <li key={it.id} className={'cloze-row' + (v ? ' ' + v : '')}>
                <span className="cloze-n">{i + 1}</span>
                <div className="col tight grow">
                  <p className="cloze-text" lang="en">
                    {before}
                    <input
                      ref={(el) => {
                        inputs.current[i] = el;
                      }}
                      className="cloze-input"
                      aria-label={`Frase ${i + 1}: palabra que falta`}
                      value={values[it.id] ?? ''}
                      readOnly={!!result}
                      autoFocus={i === 0}
                      spellCheck={false}
                      autoComplete="off"
                      size={Math.max(6, it.answers[0].length + 2)}
                      onChange={(e) => setValues({ ...values, [it.id]: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key !== 'Enter') return;
                        e.preventDefault();
                        if (result) draw();
                        else if (i + 1 < items.length) inputs.current[i + 1]?.focus();
                        else check();
                      }}
                    />
                    {after}
                  </p>
                  <span className="muted small">{it.es}</span>
                  {v === 'typo' && <span className="small amber-text">Casi: se escribe «{it.answers[0]}».</span>}
                  {v === 'wrong' && (
                    <span className="small red-text">
                      Es «<strong>{it.answers[0]}</strong>»{it.answers.length > 1 ? ` (también vale «${it.answers.slice(1).join('», «')}»)` : ''}.
                    </span>
                  )}
                </div>
                {v && <span className={'cloze-mark ' + (v === 'wrong' ? 'ko' : 'ok')}>{v === 'wrong' ? <IX size={16} /> : <ICheck size={16} />}</span>}
              </li>
            );
          })}
        </ol>

        <div className="row between cloze-foot">
          {result ? (
            <strong className={okCount / items.length >= 0.7 ? 'green-text' : 'red-text'} role="status">
              {okCount} de {items.length} bien{okCount < items.length ? ' · las falladas pasan a «Mis errores»' : ' · ¡perfecto!'}
            </strong>
          ) : (
            <span className="muted small">
              {filled} de {items.length} escritas · Enter pasa a la siguiente · no importan mayúsculas ni puntos
            </span>
          )}
          <div className="row gap">
            {result && (
              <button className="btn" onClick={() => go({ name: 'errors' })}>
                Mis errores
              </button>
            )}
            <button className="btn primary" onClick={() => (result ? draw() : check())}>
              {result ? 'Otras frases' : 'Corregir'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
