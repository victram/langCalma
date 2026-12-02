// Vistas de cada tipo de paso. Ninguna muestra la solución antes de que el
// alumno responda: la explicación llega siempre DESPUÉS, en la barra inferior.
import { useEffect, useMemo, useRef, useState } from 'react';
import { checkAnswer, normalize, wordDiff, type DiffWord } from '../lib/answer';
import { personalize } from '../lib/progress';
import { speak } from '../lib/speech';
import { useStore } from '../lib/store';
import type {
  ChoiceExercise,
  DictationExercise,
  ExplainStep,
  MatchExercise,
  OrderExercise,
  SpeakExercise,
  VocabStep,
  WriteExercise,
} from '../types';
import { RecorderBox, Speaker } from './Audio';
import { ICheck } from './Icons';
import { Rich } from './Rich';

export interface Outcome {
  correct: boolean;
  /** false para pasos que no puntúan (expresión oral). */
  scored: boolean;
  given: string;
  expected: string;
  notes: string[];
  explain: string;
  typo?: boolean;
}

export type BindSubmit = (fn: (() => void) | null) => void;

interface ExProps<T> {
  ex: T;
  outcome: Outcome | null;
  onDone: (o: Outcome) => void;
  bindSubmit: BindSubmit;
}

function shuffle<T>(arr: T[], seed: number): T[] {
  const a = [...arr];
  let s = seed || 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const seedOf = (id: string) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 100000, 7);

function PronNote() {
  return <p className="pron-note">Las pronunciaciones entre corchetes son aproximadas y solo orientativas: guíate por el audio.</p>;
}

// ---------- Explicación y vocabulario ----------

export function ExplainView({ step }: { step: ExplainStep }) {
  const { state } = useStore();
  const showPron = state.settings.showPron;
  const hasPron = step.examples?.some((e) => e.pron) || step.table?.head.some((h) => /suena/i.test(h));
  return (
    <div className="explain">
      <h1 className="step-title">{step.title}</h1>
      <div className="rule-box">
        {step.body.map((p, i) => (
          <p key={i}>
            <Rich text={p} />
          </p>
        ))}
      </div>
      {step.table && (
        <table className="table">
          <thead>
            <tr>
              {step.table.head.map((h, i) => (
                <th key={i}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {step.table.rows.map((r, i) => (
              <tr key={i}>
                {r.map((c, j) => (
                  <td key={j} className={j === 0 ? 'strong' : ''}>
                    {j === (step.table?.speak ?? 0) && /[a-z]/i.test(c) ? (
                      <span className="with-speaker">
                        <Speaker text={c} size="sm" slow={false} /> {c}
                      </span>
                    ) : (
                      c
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {step.examples && (
        <div className="examples">
          {step.examples.map((e, i) => (
            <div className="example" key={i}>
              <Speaker text={e.en} size="sm" />
              <div>
                <div className="ex-en" lang="en">{e.en}</div>
                <div className="ex-es">
                  {e.es}
                  {showPron && e.pron && <span className="pron"> · [{e.pron}]</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {step.tip && (
        <div className="tip">
          <span className="label">Truco</span>
          <Rich text={step.tip} />
        </div>
      )}
      {showPron && hasPron && <PronNote />}
    </div>
  );
}

export function VocabView({ step }: { step: VocabStep }) {
  const { state } = useStore();
  return (
    <div className="explain">
      <h1 className="step-title">{step.title ?? `${step.words.length} palabras nuevas`}</h1>
      <p className="muted">Escucha cada frase y repítela en voz alta. Aprenderás las palabras dentro de frases útiles.</p>
      <div className="vocab-grid">
        {step.words.map((w) => (
          <div className="vocab" key={w.word}>
            <div className="vocab-head">
              <span className="vocab-word" lang="en">{w.word}</span>
              <span className="muted">{w.es}</span>
              {state.settings.showPron && w.pron && <span className="pron">[{w.pron}]</span>}
            </div>
            <div className="vocab-phrase">
              <Speaker text={w.phrase} size="sm" />
              <div>
                <div className="ex-en" lang="en">{w.phrase}</div>
                <div className="ex-es">{w.phraseEs}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {state.settings.showPron && <PronNote />}
    </div>
  );
}

// ---------- Elección múltiple (con o sin audio) ----------

export function ChoiceView({ ex, outcome, onDone }: ExProps<ChoiceExercise>) {
  const [picked, setPicked] = useState<number | null>(null);

  const choose = (i: number) => {
    if (outcome) return;
    setPicked(i);
    const ok = i === ex.answer;
    const why = ex.why?.[i];
    onDone({
      correct: ok,
      scored: true,
      given: ex.options[i],
      expected: ex.options[ex.answer],
      notes: !ok && why ? [why] : [],
      explain: ex.explain,
    });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= ex.options.length) choose(n - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="exercise">
      <div className="ex-kicker">{ex.instruction ?? 'Elige la respuesta'}</div>
      {ex.audio && (
        <div className="listen-row">
          <Speaker text={ex.audio} size="lg" autoPlay />
          {ex.hideText && !outcome && <span className="muted">Pulsa para escuchar otra vez (la tortuga, más despacio)</span>}
          {ex.hideText && outcome && <span className="ex-en big" lang="en">«{ex.audio}»</span>}
        </div>
      )}
      <h1 className="ex-prompt">
        <Rich text={ex.prompt} />
      </h1>
      <div className={'options' + (ex.options.some((o) => o.length > 28) ? ' one-col' : '')}>
        {ex.options.map((o, i) => {
          let cls = 'option';
          if (outcome) {
            if (i === ex.answer) cls += ' right';
            else if (i === picked) cls += ' wrong';
            else cls += ' dim';
          }
          return (
            <button key={i} className={cls} onClick={() => choose(i)} disabled={!!outcome}>
              <span className="key">{i + 1}</span>
              <span>{o}</span>
              {outcome && i === ex.answer && <ICheck className="opt-check" />}
            </button>
          );
        })}
      </div>
      <p className="hint-keys">Pulsa 1–{ex.options.length} para elegir · Enter para continuar</p>
    </div>
  );
}

// ---------- Escribir / dictado ----------

export function WriteView({ ex, outcome, onDone, bindSubmit }: ExProps<WriteExercise | DictationExercise>) {
  const [value, setValue] = useState('');
  const ref = useRef<HTMLTextAreaElement>(null);
  const isDictation = ex.kind === 'dictation';

  useEffect(() => {
    ref.current?.focus();
  }, [ex.id]);

  useEffect(() => {
    bindSubmit(
      value.trim() && !outcome
        ? () => {
            const r = checkAnswer(value, ex.accept, ex.hints);
            const notes = [...r.notes];
            if (r.verdict === 'typo') notes.unshift(`Casi perfecto: revisa la ortografía. Se escribe «${r.closest}».`);
            onDone({
              correct: r.verdict !== 'wrong',
              typo: r.verdict === 'typo',
              scored: true,
              given: value.trim(),
              expected: r.closest,
              notes,
              explain: ex.explain,
            });
          }
        : null,
    );
  // oxlint-disable-next-line react-hooks/exhaustive-deps -- onDone y bindSubmit cambian en cada render del reproductor; incluirlos crearía un bucle
  }, [value, outcome]);

  return (
    <div className="exercise">
      <div className="ex-kicker">{ex.instruction ?? (isDictation ? 'Escucha y escribe' : 'Escríbelo en inglés')}</div>
      {isDictation ? (
        <div className="listen-row">
          <Speaker text={(ex as DictationExercise).audio} size="lg" autoPlay />
          <span className="muted">Puedes escucharlo las veces que quieras</span>
        </div>
      ) : (
        <h1 className="ex-prompt">{(ex as WriteExercise).prompt}</h1>
      )}
      <textarea
        ref={ref}
        className={'answer-input' + (outcome ? (outcome.correct ? ' ok' : ' ko') : '')}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        readOnly={!!outcome}
        placeholder={(ex as WriteExercise).placeholder ?? 'Escribe tu respuesta en inglés…'}
        rows={2}
        spellCheck={false}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) e.preventDefault();
        }}
      />
      {outcome && isDictation && normalize(outcome.given) !== normalize(outcome.expected) && <DictationDiff given={outcome.given} expected={outcome.expected} />}
      {outcome && isDictation && (ex as DictationExercise).es && <p className="muted">Traducción: {(ex as DictationExercise).es}</p>}
      <p className="hint-keys">Enter para comprobar · no importan mayúsculas ni puntos · I’m = I am</p>
    </div>
  );
}

const DIFF_SR: Record<DiffWord['status'], string> = { ok: '', typo: ' (con errata)', missing: ' (falta)', extra: ' (sobra)' };

/** Dictado corregido palabra a palabra: bien, con errata, falta o sobra. */
function DictationDiff({ given, expected }: { given: string; expected: string }) {
  const diff = wordDiff(given, expected);
  const ok = diff.filter((d) => d.status === 'ok' || d.status === 'typo').length;
  const total = diff.filter((d) => d.status !== 'extra').length;
  return (
    <div className="dict-diff">
      <div className="label">
        Palabra a palabra · {ok} de {total} bien
      </div>
      <p lang="en">
        {diff.map((d, i) => (
          <span key={i} className={'dw ' + d.status}>
            {d.word}
            <span className="sr-only">{DIFF_SR[d.status]}</span>
          </span>
        ))}
      </p>
      <div className="dict-legend muted small" aria-hidden="true">
        <span className="dw typo">errata</span> <span className="dw missing">falta</span> <span className="dw extra">sobra</span>
      </div>
    </div>
  );
}

// ---------- Ordenar palabras ----------

export function OrderView({ ex, outcome, onDone, bindSubmit }: ExProps<OrderExercise>) {
  const pool = useMemo(() => shuffle(ex.tiles.map((t, i) => ({ t, i })), seedOf(ex.id + ex.prompt)), [ex.id, ex.prompt, ex.tiles]);
  const [chosen, setChosen] = useState<number[]>([]);
  const sentence = chosen.map((i) => ex.tiles[i]).join(' ');

  useEffect(() => {
    bindSubmit(
      chosen.length && !outcome
        ? () => {
            const ok = ex.accept.some((a) => normalize(a) === normalize(sentence));
            onDone({ correct: ok, scored: true, given: sentence, expected: ex.accept[0], notes: [], explain: ex.explain });
          }
        : null,
    );
  // oxlint-disable-next-line react-hooks/exhaustive-deps -- onDone y bindSubmit cambian en cada render del reproductor; incluirlos crearía un bucle
  }, [chosen, outcome]);

  return (
    <div className="exercise">
      <div className="ex-kicker">{ex.instruction ?? 'Ordena las palabras'}</div>
      <h1 className="ex-prompt">{ex.prompt}</h1>
      <div className={'order-line' + (outcome ? (outcome.correct ? ' ok' : ' ko') : '')}>
        {chosen.length === 0 && <span className="muted">Pulsa las palabras en orden…</span>}
        {chosen.map((i) => (
          <button key={i} className="tile in" disabled={!!outcome} onClick={() => setChosen(chosen.filter((c) => c !== i))}>
            {ex.tiles[i]}
          </button>
        ))}
      </div>
      <div className="tiles">
        {pool.map(({ t, i }) => (
          <button key={i} className="tile" disabled={chosen.includes(i) || !!outcome} onClick={() => setChosen([...chosen, i])}>
            {t}
          </button>
        ))}
      </div>
      <p className="hint-keys">Pulsa una palabra colocada para quitarla · puede sobrar alguna · Enter para comprobar</p>
    </div>
  );
}

// ---------- Emparejar ----------

export function MatchView({ ex, outcome, onDone }: ExProps<MatchExercise>) {
  const right = useMemo(() => shuffle(ex.pairs.map((p, i) => ({ t: p[1], i })), seedOf(ex.id)), [ex.id, ex.pairs]);
  const [selLeft, setSelLeft] = useState<number | null>(null);
  const [done, setDone] = useState<number[]>([]);
  const [wrongFlash, setWrongFlash] = useState<number | null>(null);
  const [misses, setMisses] = useState<string[]>([]);
  const [missedLeft, setMissedLeft] = useState<number[]>([]);

  const pickRight = (i: number) => {
    if (selLeft === null || outcome) return;
    if (i === selLeft) {
      const nd = [...done, i];
      setDone(nd);
      setSelLeft(null);
      if (nd.length === ex.pairs.length) {
        onDone({
          correct: misses.length === 0,
          scored: true,
          given: misses.join(' · '),
          // Solo se recuerdan las parejas que ha fallado.
          expected: missedLeft.map((l) => `${ex.pairs[l][0]} = ${ex.pairs[l][1]}`).join(' · '),
          notes: misses.length ? [`Has confundido: ${misses.join(', ')}.`] : [],
          explain: ex.explain,
        });
      }
    } else {
      setWrongFlash(i);
      setMissedLeft((m) => (m.includes(selLeft) ? m : [...m, selLeft]));
      setMisses((m) => [...new Set([...m, `${ex.pairs[selLeft][0]} ≠ ${ex.pairs[i][1]}`])]);
      setTimeout(() => setWrongFlash(null), 500);
    }
  };

  return (
    <div className="exercise">
      <div className="ex-kicker">{ex.instruction ?? 'Une las parejas'}</div>
      <h1 className="ex-prompt">Une cada expresión con su pareja</h1>
      <div className="match">
        <div className="match-col">
          {ex.pairs.map((p, i) => (
            <button
              key={i}
              className={'option' + (done.includes(i) ? ' right dim-ok' : selLeft === i ? ' selected' : '')}
              disabled={done.includes(i) || !!outcome}
              onClick={() => {
                setSelLeft(i);
                if (ex.speakLeft) speak(p[0]);
              }}
            >
              {p[0]}
            </button>
          ))}
        </div>
        <div className="match-col">
          {right.map(({ t, i }) => (
            <button
              key={i}
              className={'option' + (done.includes(i) ? ' right dim-ok' : wrongFlash === i ? ' wrong' : '')}
              disabled={done.includes(i) || !!outcome}
              onClick={() => pickRight(i)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------- Expresión oral ----------

export function SpeakView({ ex, onDone, outcome }: ExProps<SpeakExercise>) {
  const { state } = useStore();
  const text = personalize(ex.text, state.name);
  const es = personalize(ex.es, state.name);
  const [recorded, setRecorded] = useState(false);

  const finish = (good: boolean) =>
    onDone({
      correct: true,
      scored: false,
      given: '',
      expected: text,
      notes: good ? [] : ['Sin prisa: escucha el modelo despacio (tortuga), repite por partes y vuelve a grabarte cuando quieras.'],
      explain: good ? '¡Bien! Practicar en voz alta es lo que más ayuda a soltarse.' : 'Repetir es parte del aprendizaje.',
    });

  return (
    <div className="exercise">
      <div className="ex-kicker">{ex.instruction ?? 'Escucha y repite'}</div>
      <div className="speak-card">
        <div className="listen-row">
          <Speaker text={text} size="lg" autoPlay={!ex.free} />
          <div>
            <div className={'ex-en big' + (ex.free ? ' model' : '')} lang="en">{text}</div>
            <div className="ex-es">{es}</div>
            {state.settings.showPron && ex.pron && <div className="pron">[{ex.pron}] · aproximado</div>}
          </div>
        </div>
        {ex.free && <p className="muted small">Es un modelo: dilo con tus propios datos. Escúchalo si necesitas ayuda.</p>}
      </div>
      <ol className="speak-steps">
        <li>Escucha el modelo (prueba también la versión lenta).</li>
        <li>Dilo en voz alta 2 o 3 veces.</li>
        <li>Grábate y compara tu grabación con el modelo.</li>
      </ol>
      <RecorderBox onRecorded={() => setRecorded(true)} />
      {!outcome && (
        <div className="self-eval">
          <span className="muted small">{recorded ? '¿Cómo te ha salido comparado con el modelo?' : 'Cuando hayas practicado:'}</span>
          <button className="btn" onClick={() => finish(false)}>
            Necesito más práctica
          </button>
          <button className="btn primary" onClick={() => finish(true)}>
            Me ha salido bien
          </button>
        </div>
      )}
      <p className="pron-note">
        La app no puede evaluar tu pronunciación automáticamente sin conexión: por eso te grabas y comparas tú con el modelo.
      </p>
    </div>
  );
}
