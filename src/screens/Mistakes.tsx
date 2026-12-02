import { useState } from 'react';
import type { Go } from '../App';
import { ICheck } from '../components/Icons';
import { tagLabel } from '../content/tags';
import { pendingMistakes, STREAK_TO_RESOLVE, useStore } from '../lib/store';

type Filter = 'todos' | 'leccion' | 'escritura';

export function Mistakes({ go }: { go: Go }) {
  const { state } = useStore();
  const [filter, setFilter] = useState<Filter>('todos');
  const pending = pendingMistakes(state);
  const shown = pending.filter((m) => filter === 'todos' || m.source === filter);
  const resolved = Object.values(state.mistakes)
    .filter((m) => m.resolvedAt)
    .sort((a, b) => (b.resolvedAt ?? '').localeCompare(a.resolvedAt ?? ''));
  const maxCount = Math.max(1, ...pending.map((m) => m.count));
  const n = Math.min(10, pending.length);
  const example = pending.find((m) => m.streak > 0) ?? pending[0];

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="h1">Mis errores</h1>
          <div className="muted">Vuelven en tus repasos hasta que dejes de cometerlos.</div>
        </div>
      </div>

      <section className="hero row between">
        <div>
          <div className="hero-kicker">Repaso de hoy</div>
          <h2 className="hero-title sm">{n ? `${n} ${n === 1 ? 'error' : 'errores'} · ${Math.max(1, Math.round(n * 0.5))} min` : 'Nada que repasar'}</h2>
          <p className="hero-sub">{n ? 'Mezcla de tus fallos más frecuentes, con ejemplos que pueden variar.' : 'Cuando falles algo en una sesión o al escribir, aparecerá aquí.'}</p>
        </div>
        {n > 0 && (
          <button className="btn white" onClick={() => go({ name: 'player', mode: 'review' })}>
            Repasar ahora
          </button>
        )}
      </section>

      <div className="row between section-row">
        <h3 className="section-title">Los que más repites</h3>
        <div className="seg">
          {(['todos', 'leccion', 'escritura'] as Filter[]).map((f) => (
            <button key={f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>
              {f === 'todos' ? 'Todos' : f === 'leccion' ? 'Sesiones' : 'Escritura'}
            </button>
          ))}
        </div>
      </div>

      <div className="card table-card">
        <div className="err-table head">
          <span>Tipo</span>
          <span>Error</span>
          <span>Veces</span>
          <span />
        </div>
        {shown.length === 0 && <p className="muted small pad">No hay errores pendientes aquí.</p>}
        {shown.map((m) => (
          <div className="err-table" key={m.key}>
            <span className="row gap">
              <span className={'dot ' + (m.count >= 3 ? 'red' : m.count === 2 ? 'amber' : 'soft')} />
              <strong>{tagLabel(m.tag)}</strong>
            </span>
            <span className="err-cell" title={m.prompt}>
              {m.wrong && <span className="strike">{m.wrong}</span>}
              <span className="arrow">→</span>
              <span className="fix">{m.correct}</span>
            </span>
            <span className="row gap">
              <span className="bar mini">
                <span className={m.count >= 3 ? 'red' : ''} style={{ width: `${(m.count / maxCount) * 100}%` }} />
              </span>
              <strong>×{m.count}</strong>
            </span>
            <button className="btn small" onClick={() => go({ name: 'player', mode: 'review', tag: m.tag })}>
              Practicar
            </button>
          </div>
        ))}
      </div>

      <div className="two-col">
        <div className="card">
          <div className="row between">
            <h3>Superados</h3>
            <strong className="accent">{resolved.length}</strong>
          </div>
          {resolved.length === 0 && <p className="muted small">Todavía ninguno. ¡Ya llegarán!</p>}
          {resolved.slice(0, 6).map((m) => (
            <div className="row gap resolved" key={m.key}>
              <span className="ok-dot">
                <ICheck size={12} />
              </span>
              {m.wrong && <span className="strike muted">{m.wrong}</span>}
              <span className="muted">→</span>
              <strong>{m.correct}</strong>
            </div>
          ))}
        </div>
        <div className="card soft">
          <span className="label accent">Cómo funciona</span>
          <p>Cada error vuelve a tus repasos. Si lo aciertas {STREAK_TO_RESOLVE} veces seguidas, pasa a «Superados». Si lo vuelves a fallar, el contador empieza de cero.</p>
          {example && (
            <>
              <div className="streak">
                {Array.from({ length: STREAK_TO_RESOLVE }, (_, i) => (
                  <span key={i} className={i < example.streak ? 'on' : ''} />
                ))}
              </div>
              <p className="muted small">
                Ejemplo: «{example.correct}» · {example.streak} de {STREAK_TO_RESOLVE} aciertos
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
