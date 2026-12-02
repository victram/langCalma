import { useEffect } from 'react';
import type { Go } from '../App';
import { ICheck, ILock } from '../components/Icons';
import { MONTHS, WEEKS } from '../content/curriculum';
import { lessonStatus, weekProgress } from '../lib/progress';
import { useStore } from '../lib/store';

export function Temario({ go, focusWeek }: { go: Go; focusWeek?: number }) {
  const { state } = useStore();

  useEffect(() => {
    if (focusWeek) document.getElementById(`week-${focusWeek}`)?.scrollIntoView({ block: 'start' });
  }, [focusWeek]);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="muted">16 semanas · 5 sesiones de 30 min por semana</div>
          <h1 className="h1">Temario</h1>
        </div>
      </div>
      <p className="muted intro-text">
        Avanzas en orden: cada sesión se desbloquea al superar la anterior con un 70 %. El día 5 de cada semana es de repaso y prueba. Puedes repetir cualquier
        sesión ya superada.
      </p>

      {MONTHS.map((m) => (
        <section key={m.number} className="month">
          <div className="month-head">
            <span className="kicker">Mes {m.number}</span>
            <h2>{m.title}</h2>
            <p className="muted small">Objetivo: {m.goal}</p>
          </div>
          {WEEKS.filter((w) => w.month === m.number).map((w) => {
            const p = weekProgress(state, w);
            return (
              <div className="card week" id={`week-${w.number}`} key={w.number}>
                <div className="week-head">
                  <div>
                    <span className="muted small">Semana {w.number}</span>
                    <h3>{w.title}</h3>
                  </div>
                  <span className={'pill ' + (p >= 1 ? 'green' : w.lessons.length ? '' : 'grey')}>
                    {p >= 1 ? 'Completada' : w.lessons.length ? `${Math.round(p * 5)}/5` : 'En preparación'}
                  </span>
                </div>
                <div className="topics">
                  {w.topics.map((t) => (
                    <span key={t} className="topic">
                      {t}
                    </span>
                  ))}
                </div>
                {w.lessons.length > 0 && (
                  <div className="days">
                    {w.lessons.map((l) => {
                      const st = lessonStatus(state, l);
                      const best = state.lessons[l.id]?.bestScore;
                      return (
                        <button key={l.id} className={'day ' + st} disabled={st === 'locked'} onClick={() => go({ name: 'intro', lessonId: l.id })}>
                          <span className="day-n">
                            {st === 'passed' ? <ICheck size={14} /> : st === 'locked' ? <ILock size={13} /> : l.day}
                          </span>
                          <span className="day-title">{l.title}</span>
                          <span className="small muted">
                            {st === 'passed'
                              ? `Superada · ${Math.round((best ?? 0) * 100)} %`
                              : st === 'retry'
                                ? `Por reforzar · ${Math.round((best ?? 0) * 100)} %`
                                : st === 'available'
                                  ? 'Disponible'
                                  : 'Bloqueada'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
