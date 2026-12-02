import { useEffect } from 'react';
import type { Go } from '../App';
import { ICheck, ILock } from '../components/Icons';
import { MONTHS, WEEKS } from '../content/curriculum';
import { lessonStatus, weekProgress } from '../lib/progress';
import { EXAM_SIZE, fmtGrade } from '../lib/exam';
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
            const open = w.lessons.length > 0 && lessonStatus(state, w.lessons[0]) !== 'locked';
            const exams = state.exams[w.number] ?? [];
            const bestExam = exams.length ? Math.max(...exams.map((e) => e.grade)) : undefined;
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
                {w.lessons.length > 0 && (
                  <div className="week-exam">
                    <div className="col tight grow">
                      <strong>Examen de la semana {w.number}</strong>
                      <span className="muted small">
                        {EXAM_SIZE} preguntas sorteadas · nota del 1 al 10 al final
                        {bestExam !== undefined ? ` · mejor nota: ${fmtGrade(bestExam)} (${exams.length} ${exams.length === 1 ? 'intento' : 'intentos'})` : !open ? ' · todavía no has llegado a esta semana, pero puedes probarlo' : p < 1 ? ' · mejor al terminar las 5 sesiones' : ''}
                      </span>
                    </div>
                    <button className={'btn ' + (p >= 1 && bestExam === undefined ? 'primary' : '')} onClick={() => go({ name: 'player', mode: 'exam', week: w.number, n: Date.now() })}>
                      {bestExam !== undefined ? 'Repetir examen' : 'Hacer el examen'}
                    </button>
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
