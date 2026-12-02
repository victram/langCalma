import type { Go } from '../App';
import { Speaker } from '../components/Audio';
import { IBack, ICheck } from '../components/Icons';
import { Rich } from '../components/Rich';
import { ALL_LESSONS, lessonById, lessonLabel, WEEKS } from '../content/curriculum';
import { isExercise, lessonStatus } from '../lib/progress';
import { useStore } from '../lib/store';
import { SECTION_LABEL, type ExplainStep, type Section, type VocabStep } from '../types';

const MINUTES: Record<Section, number> = { repaso: 5, explicacion: 10, escucha: 10, aplicacion: 5 };

export function LessonIntro({ lessonId, go }: { lessonId: string; go: Go }) {
  const { state } = useStore();
  const lesson = lessonById(lessonId);
  if (!lesson) return null;
  const week = WEEKS[lesson.week - 1];
  const status = lessonStatus(state, lesson);
  const p = state.lessons[lesson.id];
  const explains = lesson.steps.filter((s): s is ExplainStep => s.kind === 'explain');
  const vocab = lesson.steps.find((s): s is VocabStep => s.kind === 'vocab');
  const exCount = lesson.steps.filter(isExercise).length;
  const sections = (['repaso', 'explicacion', 'escucha', 'aplicacion'] as Section[]).filter((s) => lesson.steps.some((st) => st.section === s));
  const next = ALL_LESSONS[ALL_LESSONS.indexOf(lesson) + 1];
  const mainRule = explains.find((e) => e.section === 'explicacion') ?? explains[0];

  return (
    <div className="page">
      <div className="crumbs">
        <button className="icon-btn square" onClick={() => go({ name: 'temario', week: lesson.week })} aria-label="Volver al temario" title="Volver al temario">
          <IBack />
        </button>
        <span className="muted">Temario</span>
        <span className="muted">/</span>
        <span className="muted">Semana {lesson.week}</span>
        <span className="muted">/</span>
        <strong>Día {lesson.day}</strong>
      </div>

      <div className="intro-grid">
        <div className="col">
          <div className="kicker accent">
            {lessonLabel(lesson)} · {week.title}
          </div>
          <h1 className="display">{lesson.title}</h1>
          <div className="rule-box">
            <span className="label">Al terminar podrás decir…</span>
            <p>🎯 {lesson.goal}</p>
          </div>

          <div className="card">
            <h3>Plan de la sesión · ~30 min</h3>
            <div className="plan">
              {sections.map((s, i) => (
                <div className="plan-row" key={s}>
                  <span className="plan-n">{i + 1}</span>
                  <strong>{SECTION_LABEL[s]}</strong>
                  <span className="muted small">
                    {plural(lesson.steps.filter((st) => st.section === s).length, 'paso', 'pasos')} · {MINUTES[s]} min
                  </span>
                </div>
              ))}
            </div>
            <p className="muted small">
              {exCount} ejercicios. Lo que falles volverá al final de la sesión y se guardará en «Mis errores».
            </p>
          </div>

          {lesson.quiz && (
            <div className="tip">
              <span className="label">Día de repaso</span>
              Hoy no hay contenido nuevo: repasarás la semana y harás una prueba corta. Se evalúa lo que sabes hacer, no solo las reglas.
            </div>
          )}
        </div>

        <div className="col side">
          {mainRule && !lesson.quiz && (
            <div className="card">
              <span className="label">Idea principal</span>
              <h3>{mainRule.title}</h3>
              <p className="small">
                <Rich text={mainRule.body[0]} />
              </p>
            </div>
          )}
          {vocab && (
            <div className="card">
              <h3>Palabras nuevas</h3>
              {vocab.words.map((w) => (
                <div className="word-row" key={w.word}>
                  <Speaker text={w.word} size="sm" slow={false} />
                  <strong>{w.word}</strong>
                  <span className="muted small">{w.es}</span>
                </div>
              ))}
            </div>
          )}
          {p && (
            <div className="card">
              <span className="label">Tus intentos</span>
              <p className="small">
                {p.attempts} {p.attempts === 1 ? 'intento' : 'intentos'} · mejor nota {Math.round(p.bestScore * 100)} %
              </p>
              {status === 'passed' && (
                <p className="small green-text">
                  <ICheck size={14} /> Superada. Si la repites, saldrán ejemplos distintos.
                </p>
              )}
            </div>
          )}
          <div className="spacer" />
          <button className="btn primary block big" disabled={status === 'locked'} onClick={() => go({ name: 'player', mode: 'lesson', lessonId: lesson.id })}>
            {status === 'locked' ? 'Supera la sesión anterior para desbloquearla' : status === 'passed' ? 'Repetir sesión' : p ? 'Reintentar sesión' : 'Empezar sesión'}
          </button>
          {next && <p className="muted small center">Siguiente: {next.title} →</p>}
        </div>
      </div>
    </div>
  );
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
