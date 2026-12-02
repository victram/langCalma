// Reproductor de sesión: recorre los pasos de una lección (o un repaso de errores),
// corrige, explica y, al final, guarda el progreso y genera el resumen.
import { useEffect, useRef, useState } from 'react';
import type { Go, Route } from '../App';
import { ChoiceView, ExplainView, MatchView, OrderView, SpeakView, VocabView, WriteView, type Outcome } from '../components/Exercises';
import { ICheck, IX } from '../components/Icons';
import { Modal } from '../components/Modal';
import { Rich } from '../components/Rich';
import { lessonById, lessonLabel, PASS_SCORE } from '../content/curriculum';
import { tagLabel } from '../content/tags';
import { isExercise, pickVariant, reviewExercise } from '../lib/progress';
import { stopSpeaking } from '../lib/speech';
import { dictationPractice } from '../lib/dictation';
import { dailyReview, scheduleReview } from '../lib/review';
import { examGrade, examQuestions, seeded } from '../lib/exam';
import { ExamEnd, type ExamRow } from './ExamEnd';
import { addActivity, dueMistakes, mistakeDue, pendingMistakes, recordMistake, recordReviewHit, useStore } from '../lib/store';
import { sessionSummary, type SessionResult } from '../lib/summary';
import { SECTION_LABEL, type Exercise, type Section, type Step } from '../types';
import { SessionEnd } from './SessionEnd';

interface QItem {
  step: Step;
  /** Repetición de un ejercicio fallado: no puntúa otra vez. */
  retry?: boolean;
  /** Error traído de «Mis errores». */
  review?: boolean;
  /** Ejercicio ya aprendido que vuelve en el repaso diario. */
  daily?: boolean;
}

interface ExamDone {
  week: number;
  grade: number;
  rows: ExamRow[];
  best?: number;
}

type PlayerRoute = Extract<Route, { name: 'player' }>;

const MAX_SESSION_SECONDS = 45 * 60;

export function Player({ route, go }: { route: PlayerRoute; go: Go }) {
  const { state, update } = useStore();
  const lesson = route.mode === 'lesson' ? lessonById(route.lessonId) : undefined;
  const [startedAt] = useState(() => Date.now());
  const isExam = route.mode === 'exam';
  const [examDone, setExamDone] = useState<ExamDone | null>(null);

  // Cola inicial (se calcula una vez al abrir la sesión).
  const [queue, setQueue] = useState<QItem[]>(() => {
    if (lesson) {
      const attempt = state.lessons[lesson.id]?.attempts ?? 0;
      const own = new Set(lesson.steps.filter(isExercise).map((s) => s.id));
      // Hasta 2 errores pendientes de otras sesiones se mezclan en el repaso inicial.
      const carry = dueMistakes(state)
        .filter((m) => m.source === 'leccion' && !own.has(m.key))
        .slice(0, 2)
        .map((m, i) => ({ step: { ...reviewExercise(m, attempt + i), section: 'repaso' as Section }, review: true }));
      const steps = lesson.steps.map((s) => ({ step: pickVariant(s, attempt) }));
      const firstNonReview = steps.findIndex((s) => s.step.section !== 'repaso');
      steps.splice(firstNonReview < 0 ? 0 : firstNonReview, 0, ...carry);
      return steps;
    }
    if (route.mode === 'exam') return examQuestions(route.week, seeded(Date.now())).map((step) => ({ step }));
    if (route.mode === 'daily') return dailyReview(state).map((step) => ({ step, daily: true }));
    if (route.mode === 'dictation') return dictationPractice(state, Date.now() % 233280).map((step) => ({ step }));
    const tag = route.mode === 'review' ? route.tag : undefined;
    const all = pendingMistakes(state).filter((m) => !tag || m.tag === tag);
    // Primero los que tocan hoy; si no toca ninguno (repaso a petición), todos.
    const due = all.filter((m) => mistakeDue(m));
    const list = due.length ? due : all;
    return list.slice(0, 10).map((m, i) => ({ step: { ...reviewExercise(m, i + 1), section: 'repaso' as Section }, review: true }));
  });

  const [pos, setPos] = useState(0);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [results, setResults] = useState<{ item: QItem; outcome: Outcome }[]>([]);
  const [finished, setFinished] = useState<SessionResult | null>(null);
  const [confirmExit, setConfirmExit] = useState(false);
  const submitRef = useRef<(() => void) | null>(null);
  const [canSubmit, setCanSubmit] = useState(false);

  const item = queue[pos];
  const step = item?.step;
  const isEx = step && isExercise(step);

  useEffect(() => () => stopSpeaking(), []);

  const bindSubmit = (fn: (() => void) | null) => {
    submitRef.current = fn;
    setCanSubmit(!!fn);
  };

  const handleOutcome = (o: Outcome) => {
    const ex = step as Exercise;
    // Examen: no se enseña si está bien o mal; se guarda y se pasa a la siguiente.
    if (route.mode === 'exam') {
      update((d) => {
        addActivity(d, { exercises: 1, correct: o.correct ? 1 : 0 });
        if (!o.correct)
          recordMistake(d, { key: ex.id, tag: ex.tag, source: 'leccion', prompt: promptOf(ex), wrong: o.given, correct: o.expected, explain: 'explain' in ex ? ex.explain : '' });
      });
      const all = [...results, { item, outcome: o }];
      setResults(all);
      bindSubmit(null);
      stopSpeaking();
      if (pos + 1 < queue.length) setPos(pos + 1);
      else finishExam(route.week, all);
      return;
    }
    setOutcome(o);
    if (!o.scored) return;
    const firstTry = !item.retry;
    update((d) => {
      if (firstTry) addActivity(d, { exercises: 1, correct: o.correct ? 1 : 0 });
      if (item.daily && firstTry) scheduleReview(d, ex.id, o.correct);
      if (!o.correct) {
        recordMistake(d, {
          key: ex.id,
          tag: ex.tag,
          source: 'leccion',
          prompt: promptOf(ex),
          wrong: o.given,
          correct: o.expected,
          explain: 'explain' in ex ? ex.explain : '',
        });
      } else if (item.review && !item.retry) {
        recordReviewHit(d, ex.id);
      }
    });
    // Si falla a la primera, el ejercicio vuelve al final de la sesión (con otro ejemplo si existe).
    if (!o.correct && !item.retry) {
      const again = lesson ? retryVersion(lesson.steps, ex) : ex;
      setQueue((q) => [...q, { step: again, retry: true, review: item.review }]);
    }
  };

  const next = () => {
    if (isEx && outcome) setResults((r) => [...r, { item, outcome }]);
    setOutcome(null);
    bindSubmit(null);
    stopSpeaking();
    if (pos + 1 < queue.length) setPos(pos + 1);
    else finish(isEx && outcome ? [...results, { item, outcome }] : results);
  };

  const finishExam = (week: number, all: { item: QItem; outcome: Outcome }[]) => {
    // oxlint-disable-next-line react/purity -- se llama desde un manejador (al terminar), no al pintar
    const seconds = Math.min(MAX_SESSION_SECONDS, Math.round((Date.now() - startedAt) / 1000));
    const correct = all.filter((r) => r.outcome.correct).length;
    const grade = examGrade(correct, all.length);
    const prev = state.exams[week] ?? [];
    const best = prev.length ? Math.max(...prev.map((e) => e.grade)) : undefined;
    update((d) => {
      addActivity(d, { seconds });
      (d.exams[week] ??= []).push({ at: new Date().toISOString(), grade, correct, total: all.length });
    });
    setExamDone({
      week,
      grade,
      best,
      rows: all.map((r) => ({ prompt: promptOf(r.item.step as Exercise), given: r.outcome.given, expected: r.outcome.expected, correct: r.outcome.correct })),
    });
  };

  const finish = (all: { item: QItem; outcome: Outcome }[]) => {
    // oxlint-disable-next-line react/purity -- se llama desde un manejador (al terminar), no al pintar
    const seconds = Math.min(MAX_SESSION_SECONDS, Math.round((Date.now() - startedAt) / 1000));
    const scored = all.filter((r) => r.outcome.scored && !r.item.retry);
    const correct = scored.filter((r) => r.outcome.correct).length;
    const score = scored.length ? correct / scored.length : 1;
    const errors = all
      .filter((r) => r.outcome.scored && !r.outcome.correct)
      .map((r) => ({ prompt: promptOf(r.item.step as Exercise), wrong: r.outcome.given, correct: r.outcome.expected, tag: (r.item.step as Exercise).tag }));
    const res: SessionResult = {
      lesson: lesson ?? reviewLesson(),
      score,
      correct,
      total: scored.length,
      seconds,
      errors,
    };
    update((d) => {
      addActivity(d, { seconds, sessions: lesson ? 1 : 0 });
      if (lesson) {
        const now = new Date().toISOString();
        const p = (d.lessons[lesson.id] ??= { attempts: 0, bestScore: 0, lastScore: 0, lastAt: now });
        p.attempts += 1;
        p.lastScore = score;
        p.lastAt = now;
        if (score > p.bestScore) p.bestScore = score;
        if (score >= PASS_SCORE && !p.passedAt) p.passedAt = now;
        d.sessions.push({ lessonId: lesson.id, at: now, score, seconds, summary: sessionSummary(res, d) });
      }
    });
    setFinished(res);
  };

  // Enter: comprobar o continuar.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || finished || confirmExit) return;
      // Se gestiona aquí siempre (también con un botón enfocado) para que Enter
      // no «pulse» por accidente la última ficha o botón que se tocó.
      e.preventDefault();
      if (outcome || !isEx) next();
      else submitRef.current?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const isDictation = route.mode === 'dictation';
  const isDaily = route.mode === 'daily';
  const practice = isDictation ? 'dictation' : isDaily ? 'daily' : undefined;

  if (examDone) return <ExamEnd {...examDone} go={go} />;
  if (finished) return <SessionEnd result={finished} isReview={!lesson} practice={practice} go={go} />;

  if (!queue.length) {
    return (
      <div className="player">
        <div className="player-empty">
          <h1>{isDictation ? 'Todavía no hay dictados' : isDaily ? 'Hoy no te toca repasar nada' : 'No tienes errores pendientes'}</h1>
          <p className="muted">
            {isDictation
              ? 'Haz tu primera sesión del temario y sus frases aparecerán aquí para practicar el dictado.'
              : isDaily
                ? 'Lo que aprendes en cada sesión superada vuelve al día siguiente y, si lo aciertas, cada vez más espaciado.'
                : 'Cuando falles algo en una sesión, aparecerá aquí para repasarlo.'}
          </p>
          <button className="btn primary" onClick={() => go(practice ? { name: 'home' } : { name: 'errors' })}>
            Volver
          </button>
        </div>
      </div>
    );
  }

  const title = lesson ? `${lessonLabel(lesson)} · ${lesson.title}` : isExam ? `Examen · Semana ${route.week}` : isDictation ? 'Dictado' : isDaily ? 'Repaso diario' : 'Repaso de errores';
  const showFooterContinue = !isEx || (step.kind === 'speak' && outcome);

  return (
    <div className="player">
      <header className="player-head">
        <button className="icon-btn square" onClick={() => setConfirmExit(true)} title="Salir" aria-label="Salir de la sesión">
          <IX />
        </button>
        <div className="player-progress">
          <div className="player-title">
            <span>{title}</span>
            <span className="muted">
              {pos + 1} / {queue.length}
            </span>
          </div>
          <div className="segments">
            {queue.map((q, i) => (
              <span key={i} className={i < pos ? 'done' : i === pos ? 'current' : q.retry ? 'retry' : ''} />
            ))}
          </div>
        </div>
      </header>

      <div className="player-body">
        <div className="player-inner" key={pos}>
          <div className="section-chip">
            {isExam
              ? `Pregunta ${pos + 1} de ${queue.length} · no verás si aciertas hasta el final`
              : item.review
                ? 'Repaso de tus errores'
                : item.retry
                  ? 'Otra oportunidad'
                  : isDictation
                    ? 'Dictado'
                    : isDaily
                      ? 'Repaso de lo aprendido'
                      : SECTION_LABEL[step.section]}
            {isEx && !isExam && <span className="muted"> · {tagLabel((step as Exercise).tag)}</span>}
          </div>
          {step.kind === 'explain' && <ExplainView step={step} />}
          {step.kind === 'vocab' && <VocabView step={step} />}
          {step.kind === 'choice' && <ChoiceView ex={step} outcome={outcome} onDone={handleOutcome} bindSubmit={bindSubmit} />}
          {(step.kind === 'write' || step.kind === 'dictation') && (
            <WriteView ex={step} outcome={outcome} onDone={handleOutcome} bindSubmit={bindSubmit} />
          )}
          {step.kind === 'order' && <OrderView ex={step} outcome={outcome} onDone={handleOutcome} bindSubmit={bindSubmit} />}
          {step.kind === 'match' && <MatchView ex={step} outcome={outcome} onDone={handleOutcome} bindSubmit={bindSubmit} />}
          {step.kind === 'speak' && <SpeakView ex={step} outcome={outcome} onDone={handleOutcome} bindSubmit={bindSubmit} />}
        </div>
      </div>

      {outcome && outcome.scored ? (
        <footer className={'feedback ' + (outcome.correct ? 'ok' : 'ko')} role="status" aria-live="polite">
          <span className="fb-icon">{outcome.correct ? <ICheck /> : <IX />}</span>
          <div className="fb-text">
            <strong>{outcome.correct ? (outcome.typo ? '¡Casi perfecto!' : '¡Correcto!') : 'No exactamente'}</strong>
            {!outcome.correct && (
              <div className="fb-line">
                Se dice: <span className="fb-answer">{outcome.expected}</span>
              </div>
            )}
            {outcome.notes.map((n, i) => (
              <div className="fb-line" key={i}>
                <Rich text={n} />
              </div>
            ))}
            <div className="fb-line">
              <Rich text={outcome.explain} />
            </div>
            {!outcome.correct && !item.retry && <div className="fb-line small">Lo repetirás al final de la sesión.</div>}
          </div>
          <button className="btn primary big" onClick={next} autoFocus>
            Continuar
          </button>
        </footer>
      ) : showFooterContinue ? (
        <footer className="feedback neutral">
          <div className="fb-text">
            {outcome ? <Rich text={outcome.explain + (outcome.notes[0] ? ' ' + outcome.notes[0] : '')} /> : <span className="muted">Lee con calma y escucha los ejemplos.</span>}
          </div>
          <button className="btn primary big" onClick={next}>
            Continuar
          </button>
        </footer>
      ) : isEx && step.kind !== 'choice' && step.kind !== 'match' && step.kind !== 'speak' ? (
        <footer className="feedback neutral">
          <div className="fb-text" />
          <button className="btn primary big" disabled={!canSubmit} onClick={() => submitRef.current?.()}>
            {isExam ? 'Siguiente' : 'Comprobar'}
          </button>
        </footer>
      ) : null}

      {confirmExit && (
        <Modal label={isExam ? '¿Salir del examen?' : '¿Salir de la sesión?'} small onClose={() => setConfirmExit(false)}>
            <h2>{isExam ? '¿Salir del examen?' : '¿Salir de la sesión?'}</h2>
            <p className="muted">
              {isExam
                ? 'No se guardará ninguna nota. La próxima vez las preguntas serán otras.'
                : 'Los errores que hayas cometido ya están guardados en «Mis errores», pero la sesión no contará como completada.'}
            </p>
            <div className="modal-actions">
              <button className="btn" onClick={() => setConfirmExit(false)}>
                Seguir practicando
              </button>
              <button
                className="btn danger"
                onClick={() =>
                  go(route.mode === 'exam' ? { name: 'temario', week: route.week } : lesson ? { name: 'intro', lessonId: lesson.id } : practice ? { name: 'home' } : { name: 'errors' })
                }
              >
                Salir
              </button>
            </div>
        </Modal>
      )}
    </div>
  );
}

function promptOf(ex: Exercise): string {
  switch (ex.kind) {
    case 'choice':
      return ex.hideText && ex.audio ? `(audio) ${ex.audio}` : ex.prompt;
    case 'write':
    case 'order':
      return ex.prompt;
    case 'dictation':
      return `(dictado) ${ex.audio}`;
    case 'match':
      return ex.instruction ?? 'Emparejar';
    case 'speak':
      return ex.text;
  }
}

/** Para repetir un fallo, usa otra variante del mismo ejercicio si la hay. */
function retryVersion(steps: Step[], ex: Exercise): Exercise {
  const base = steps.find((s) => isExercise(s) && s.id === ex.id) as (Exercise & { variants?: Exercise[] }) | undefined;
  const all = base ? [base, ...(base.variants ?? [])] : [ex];
  const other = all.find((v) => v !== ex && JSON.stringify(v) !== JSON.stringify(ex));
  return other ?? ex;
}

function reviewLesson() {
  return { id: 'review', week: 0, day: 0, title: 'Repaso de errores', goal: 'Superar los errores pendientes.', newWords: [], steps: [] };
}
