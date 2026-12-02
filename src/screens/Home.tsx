import { useMemo, useState } from 'react';
import { Bar } from '../components/Bar';
import type { Go } from '../App';
import { Speaker } from '../components/Audio';
import { IArrow, IHeadphones, IPen, IRedo, ITimer } from '../components/Icons';
import { dictationPool } from '../lib/dictation';
import { DAILY_SIZE, dueReviews } from '../lib/review';
import { WeekChart } from '../components/WeekChart';
import { ALL_LESSONS, lessonLabel, MONTHS, PASS_SCORE, WEEKS } from '../content/curriculum';
import { checkAnswer } from '../lib/answer';
import { currentWeekActivity, lessonStatus, weekProgress } from '../lib/progress';
import { dueMistakes, pendingMistakes, today, useStore } from '../lib/store';
import { dueWords } from '../lib/wordgame';
import { nextLesson } from '../lib/summary';
import type { WriteExercise } from '../types';

function greeting() {
  const h = new Date().getHours();
  return h < 13 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches';
}

export function Home({ go }: { go: Go }) {
  const { state } = useStore();
  const next = nextLesson(state);
  const pending = pendingMistakes(state).length;
  const dueErr = dueMistakes(state).length;
  const dictations = dictationPool(state).length;
  const dueDaily = dueReviews(state).length;
  const lastPlacement = state.placements.at(-1);
  const level = lastPlacement ? lastPlacement.level : undefined;
  const dailyNow = Math.min(DAILY_SIZE, dueDaily);
  const dueW = dueWords(state).length;
  const week = currentWeekActivity(state);
  const daysThisWeek = week.filter((d) => d.sessions > 0).length;
  const todayMin = Math.round((state.activity[today()]?.seconds ?? 0) / 60);
  const goal = state.settings.dailyMinutes;
  const status = next ? lessonStatus(state, next) : null;
  const month = next ? MONTHS[WEEKS[next.week - 1].month - 1] : MONTHS[0];
  const monthWeeks = WEEKS.filter((w) => w.month === month.number);
  const nextWeek = next ? WEEKS[next.week - 1] : undefined;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="muted">{greeting()}</div>
          <h1 className="h1">{state.name}</h1>
        </div>
        <div className="row gap">
          {level !== undefined && (
            <button className="chip level-chip" onClick={() => go({ name: 'placement' })} title="Repetir el examen de nivel">
              Nivel <strong>{level ?? 'Pre-A1'}</strong>
            </button>
          )}
          <div className="chip">📅 {daysThisWeek} / 5 días</div>
          <div className="goal-chip">
            <div className="row between">
              <span>Hoy</span>
              <strong className="accent">
                {todayMin} / {goal} min
              </strong>
            </div>
            <Bar value={todayMin / goal} label="Minutos de hoy respecto a tu objetivo" />
          </div>
        </div>
      </div>

      <div className="home-grid">
        <div className="col">
          {next ? (
            <section className="hero">
              <div className="hero-kicker">
                {lessonLabel(next)} · {nextWeek?.title}
              </div>
              <h2 className="hero-title">{next.title}</h2>
              <p className="hero-sub">
                {status === 'retry' ? 'Refuerzo: la repetirás con ejemplos nuevos · ' : ''}
                {next.quiz ? 'Repaso y pequeña prueba' : `${next.newWords.length} palabras nuevas`} · ~30 min
              </p>
              <p className="hero-goal">🎯 {next.goal}</p>
              <button className="btn white" onClick={() => go({ name: 'intro', lessonId: next.id })}>
                {status === 'retry' ? 'Repetir sesión' : 'Empezar'}
              </button>
            </section>
          ) : (
            <section className="hero">
              <div className="hero-kicker">Contenido disponible completado</div>
              <h2 className="hero-title">¡Lo has hecho todo!</h2>
              <p className="hero-sub">Las siguientes semanas del temario están en preparación. Mientras, repasa tus errores y escribe.</p>
              <button className="btn white" onClick={() => go({ name: 'errors' })}>
                Repasar
              </button>
            </section>
          )}

          {!lastPlacement && (
            <section className="card daily-card">
              <span className="q-icon">🎯</span>
              <div className="col tight grow">
                <strong>¿Qué nivel de inglés tienes?</strong>
                <span className="muted small">Examen de nivel de A1 a C2 · 40 preguntas · unos 15 minutos</span>
              </div>
              <button className="btn primary" onClick={() => go({ name: 'placement' })}>
                Hacer el examen
              </button>
            </section>
          )}

          {dailyNow > 0 && (
            <section className="card daily-card">
              <span className="q-icon">
                <IRedo />
              </span>
              <div className="col tight grow">
                <strong>Repaso diario</strong>
                <span className="muted small">
                  {dailyNow} ejercicios de sesiones que ya superaste · ~{Math.max(2, Math.round(dailyNow * 0.5))} min
                  {dueDaily > dailyNow ? ` · quedan ${dueDaily - dailyNow} para otro día` : ''}
                </span>
              </div>
              <button className="btn primary" onClick={() => go({ name: 'player', mode: 'daily' })}>
                Repasar
              </button>
            </section>
          )}

          <h3 className="section-title">Práctica rápida</h3>
          <div className="quick">
            <button className="card quick-card" onClick={() => go({ name: 'player', mode: 'dictation' })}>
              <span className="q-icon">
                <IHeadphones />
              </span>
              <strong>Dictado</strong>
              <span className="muted small">{dictations ? `Escucha y escribe · ${dictations} frases de tus sesiones` : 'Se abre al hacer tu primera sesión'}</span>
            </button>
            <button className="card quick-card" onClick={() => go({ name: 'game' })}>
              <span className="q-icon">
                <ITimer />
              </span>
              <strong>Contrarreloj</strong>
              <span className="muted small">
                {dueW ? `${dueW} palabras para repasar hoy` : state.game.best ? `Récord: ${state.game.best} puntos` : 'Traduce palabras contra el reloj'}
              </span>
            </button>
            <button className="card quick-card" onClick={() => go({ name: 'cloze' })}>
              <span className="q-icon">
                <IPen />
              </span>
              <strong>Completar frases</strong>
              <span className="muted small">5, 8 o 10 frases distintas cada vez</span>
            </button>
            <button className="card quick-card" onClick={() => go({ name: 'errors' })}>
              <span className="q-icon">
                <IRedo />
              </span>
              {pending > 0 && <span className="badge-count abs">{pending}</span>}
              <strong>Mis errores</strong>
              <span className="muted small">
                {dueErr ? `${dueErr} para repasar hoy` : pending ? `${pending} pendientes · hoy no toca ninguno` : 'Sin errores pendientes'}
              </span>
            </button>
          </div>

          <h3 className="section-title">
            Tu ruta · Mes {month.number}: {month.title}
          </h3>
          <div className="card route">
            {monthWeeks.map((w) => {
              const p = weekProgress(state, w);
              const locked = !w.lessons.length || w.lessons.every((l) => lessonStatus(state, l) === 'locked');
              const isCurrent = next?.week === w.number;
              return (
                <button key={w.number} className={'route-step' + (isCurrent ? ' current' : '') + (locked ? ' locked' : '')} onClick={() => go({ name: 'temario', week: w.number })}>
                  <span className="muted small">Semana {w.number}</span>
                  <strong>{w.title}</strong>
                  <Bar value={p} tone={p >= 1 ? 'green' : undefined} label={`Progreso de la semana ${w.number}`} />
                  <span className={'small ' + (p >= 1 ? 'green-text' : locked ? 'muted' : 'accent')}>
                    {p >= 1 ? 'Completada' : !w.lessons.length ? 'En preparación' : locked ? 'Bloqueada' : `${Math.round(p * 5)}/5 sesiones${isCurrent ? ' · ahora' : ''}`}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="muted small month-goal">Objetivo del mes: {month.goal}</p>
        </div>

        <div className="col">
          <PhraseOfDay />
          <div className="card">
            <div className="row between">
              <h3>Esta semana</h3>
              <strong className="accent">{week.reduce((a, d) => a + d.minutes, 0)} min</strong>
            </div>
            <p className="muted small">Tu plan: 5 días de {goal} min</p>
            <WeekChart days={week} goal={goal} height={170} />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Mini ejercicio diario con frases de las sesiones ya superadas. */
function PhraseOfDay() {
  const { state } = useStore();
  const pool = useMemo(() => {
    const passed = ALL_LESSONS.filter((l) => (state.lessons[l.id]?.bestScore ?? 0) >= PASS_SCORE);
    const src = passed.length ? passed : ALL_LESSONS.slice(0, 1);
    return src.flatMap((l) => l.steps.filter((s): s is WriteExercise => s.kind === 'write'));
  }, [state.lessons]);
  const [dayNum] = useState(() => Math.floor(Date.now() / 86400000));
  const ex = pool[dayNum % Math.max(1, pool.length)];
  const [value, setValue] = useState('');
  const [result, setResult] = useState<null | { ok: boolean; text: string }>(null);
  if (!ex) return null;
  const check = () => {
    if (!value.trim()) return;
    const r = checkAnswer(value, ex.accept, ex.hints);
    setResult({ ok: r.verdict !== 'wrong', text: r.verdict === 'wrong' ? `Se dice: ${r.closest}. ${ex.explain}` : r.verdict === 'typo' ? `Casi: «${r.closest}».` : '¡Perfecto!' });
  };
  return (
    <div className="card phrase-day">
      <div className="kicker">Frase del día · tradúcela</div>
      <div className="phrase">{ex.prompt}</div>
      {result && (
        <div className={'phrase-result ' + (result.ok ? 'ok' : 'ko')}>
          {result.text} {result.ok && <Speaker text={ex.accept[0]} size="sm" slow={false} />}
        </div>
      )}
      <div className="row gap phrase-input">
        <input
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setResult(null);
          }}
          onKeyDown={(e) => e.key === 'Enter' && check()}
          placeholder="Escribe tu respuesta…"
        />
        <button className="icon-btn soft" onClick={check} title="Comprobar" aria-label="Comprobar la traducción">
          <IArrow />
        </button>
      </div>
    </div>
  );
}
