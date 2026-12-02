import { useState } from 'react';
import { Bar } from '../components/Bar';
import type { Go } from '../App';
import { IBook, IChart, ICopy, IFlame, ISave } from '../components/Icons';
import { WeekChart } from '../components/WeekChart';
import { ALL_LESSONS, lessonById, lessonLabel, PASS_SCORE, WEEKS } from '../content/curriculum';
import { currentWeekActivity, lastDaysActivity, lessonStatus, streak, totals, weekProgress } from '../lib/progress';
import { useStore } from '../lib/store';
import { courseSummary, nextLesson } from '../lib/summary';

type Range = 'semana' | 'mes';

export function Progress({ go }: { go: Go }) {
  const { state } = useStore();
  const [range, setRange] = useState<Range>('semana');
  const [msg, setMsg] = useState('');
  const t = totals(state);
  const passed = ALL_LESSONS.filter((l) => (state.lessons[l.id]?.bestScore ?? 0) >= PASS_SCORE).length;
  const days =
    range === 'semana'
      ? currentWeekActivity(state)
      : lastDaysActivity(state, 28).map((d) => ({ key: d.key, label: String(d.date.getDate()), minutes: d.minutes }));
  const total = days.reduce((a, d) => a + d.minutes, 0);
  const next = nextLesson(state);
  const summary = courseSummary(state);
  const lastPlacement = state.placements.at(-1);
  const prevPlacement = state.placements.at(-2);
  const visibleWeeks = WEEKS.filter((w) => w.lessons.length || w.number <= (next?.week ?? 16) + 1).slice(0, 6);

  const copy = async () => {
    await navigator.clipboard.writeText(summary);
    setMsg('Resumen copiado al portapapeles.');
  };
  const save = async () => {
    const path = await window.calma?.saveText(`calma-curso-${new Date().toISOString().slice(0, 10)}.md`, summary);
    if (path) setMsg('Guardado en ' + path);
  };

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="h1">Progreso</h1>
        <div className="seg">
          <button className={range === 'semana' ? 'on' : ''} onClick={() => setRange('semana')}>
            Semana
          </button>
          <button className={range === 'mes' ? 'on' : ''} onClick={() => setRange('mes')}>
            28 días
          </button>
        </div>
      </div>

      <div className="card level-card">
        {lastPlacement ? (
          <>
            <div className="level-badge sm">{lastPlacement.level ?? 'Pre-A1'}</div>
            <div className="col tight grow">
              <strong>Tu nivel: {lastPlacement.level ?? 'principiante (por debajo de A1)'}</strong>
              <span className="muted small">
                Examen de nivel del {new Date(lastPlacement.at).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })} · {lastPlacement.correct}/{lastPlacement.total} aciertos
                {prevPlacement && prevPlacement.level !== lastPlacement.level ? ` · antes: ${prevPlacement.level ?? 'Pre-A1'}` : ''}
              </span>
            </div>
            <button className="btn" onClick={() => go({ name: 'placement' })}>
              Repetir examen
            </button>
          </>
        ) : (
          <>
            <span className="q-icon">🎯</span>
            <div className="col tight grow">
              <strong>Todavía no sabes tu nivel</strong>
              <span className="muted small">Examen de A1 a C2 · 40 preguntas · unos 15 minutos</span>
            </div>
            <button className="btn primary" onClick={() => go({ name: 'placement' })}>
              Hacer el examen
            </button>
          </>
        )}
      </div>

      <div className="stats">
        <div className="card stat">
          <div>
            <div className="stat-n">{passed}</div>
            <div>sesiones superadas</div>
            <div className="muted small">de {WEEKS.length * 5} del temario</div>
          </div>
          <span className="q-icon">
            <IBook />
          </span>
        </div>
        <div className="card stat">
          <div>
            <div className="stat-n">{t.exercises}</div>
            <div>ejercicios</div>
            <div className="muted small">{Math.round(t.seconds / 60)} min de práctica en total</div>
          </div>
          <span className="q-icon">
            <IChart />
          </span>
        </div>
        <div className="card stat">
          <div>
            <div className="stat-n">{Math.round(t.accuracy * 100)}%</div>
            <div>aciertos a la primera</div>
            <div className="muted small">racha actual: {streak(state)} días</div>
          </div>
          <span className="q-icon">
            <IFlame />
          </span>
        </div>
      </div>

      <div className="progress-grid">
        <div className="card">
          <div className="row between">
            <div>
              <h3>{range === 'semana' ? 'Esta semana' : 'Últimos 28 días'}</h3>
              <p className="muted small">Objetivo: {state.settings.dailyMinutes} min al día, 5 días por semana</p>
            </div>
            <strong className="accent big">{total} min</strong>
          </div>
          <WeekChart days={days} goal={state.settings.dailyMinutes} height={260} showValues={range === 'semana'} />
        </div>

        <div className="card">
          <h3>Temas</h3>
          <div className="topic-list">
            {visibleWeeks.map((w) => {
              const p = weekProgress(state, w);
              const locked = !w.lessons.length || w.lessons.every((l) => lessonStatus(state, l) === 'locked');
              return (
                <div className={'topic-row' + (locked ? ' locked' : '')} key={w.number}>
                  <div className="row between">
                    <strong>
                      S{w.number} · {w.title}
                    </strong>
                    <span className={'pill ' + (p >= 1 ? 'green' : locked ? 'grey' : '')}>
                      {p >= 1 ? 'Dominado' : !w.lessons.length ? 'En preparación' : locked ? 'Bloqueado' : `${Math.round(p * 100)} %`}
                    </span>
                  </div>
                  <Bar value={p} tone={p >= 1 ? 'green' : undefined} label={`Progreso de la semana ${w.number}`} />
                </div>
              );
            })}
          </div>
          {next && (
            <div className="next-step">
              <span className="label accent">Siguiente paso</span>
              <p>
                {lessonLabel(next)}: {next.title}.
              </p>
              <button className="btn primary block" onClick={() => go({ name: 'intro', lessonId: next.id })}>
                Seguir con «{next.title}»
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="two-col">
        <div className="card">
          <div className="summary-head">
            <h3>Resumen del curso</h3>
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
          <p className="muted small">Temas completados, errores frecuentes y puntos pendientes. Guárdalo para retomar donde lo dejaste.</p>
          <pre className="summary-text">{summary}</pre>
          {msg && <p className="muted small">{msg}</p>}
        </div>
        <div className="card">
          <h3>Últimas sesiones</h3>
          {state.sessions.length === 0 && <p className="muted small">Aún no has completado ninguna sesión.</p>}
          {[...state.sessions]
            .reverse()
            .slice(0, 8)
            .map((s, i) => {
              const l = lessonById(s.lessonId);
              return (
                <div className="session-row" key={i}>
                  <div>
                    <strong>{l?.title ?? s.lessonId}</strong>
                    <div className="muted small">
                      {new Date(s.at).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })} · {Math.round(s.seconds / 60)} min
                    </div>
                  </div>
                  <span className={'pill ' + (s.score >= PASS_SCORE ? 'green' : 'amber')}>{Math.round(s.score * 100)} %</span>
                  <button className="icon-btn ghost" title="Copiar resumen de esta sesión" aria-label="Copiar resumen de esta sesión" onClick={() => navigator.clipboard.writeText(s.summary).then(() => setMsg('Resumen de sesión copiado.'))}>
                    <ICopy size={15} />
                  </button>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
