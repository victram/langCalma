// Final del examen de una semana: nota del 1 al 10 y repaso de cada pregunta.
import type { Go } from '../App';
import { ICheck, IX } from '../components/Icons';
import { fmtGrade, gradeLabel } from '../lib/exam';

export interface ExamRow {
  prompt: string;
  given: string;
  expected: string;
  correct: boolean;
}

export function ExamEnd({ week, grade, rows, best, go }: { week: number; grade: number; rows: ExamRow[]; best?: number; go: Go }) {
  const correct = rows.filter((r) => r.correct).length;
  const passed = grade >= 5;
  return (
    <div className="player">
      <div className="end exam-end">
        <div className="muted">Examen · Semana {week}</div>
        <div className={'grade-badge ' + (passed ? 'ok' : 'ko')} aria-label={`Nota: ${fmtGrade(grade)} sobre 10`}>
          {fmtGrade(grade)}
        </div>
        <h1>{gradeLabel(grade)}</h1>
        <p className="muted">
          {correct} de {rows.length} preguntas bien
          {best !== undefined && best > grade ? ` · tu mejor nota en esta semana es un ${fmtGrade(best)}` : best !== undefined && grade > best ? ' · ¡tu mejor nota en esta semana!' : ''}
        </p>
        <p className={'end-goal' + (passed ? '' : ' ko')}>
          {passed
            ? grade >= 9
              ? 'Dominas esta semana. Puedes seguir adelante con tranquilidad.'
              : 'Semana aprobada. Repasa las preguntas falladas: ya están en «Mis errores».'
            : 'Todavía no. Repite las sesiones de la semana y vuelve a intentarlo: las preguntas cambiarán.'}
        </p>

        <details className="placement-review" open={!passed}>
          <summary>Ver las {rows.length} preguntas</summary>
          {rows.map((r, i) => (
            <div key={i} className="review-row">
              <span className={'cloze-mark ' + (r.correct ? 'ok' : 'ko')}>{r.correct ? <ICheck size={14} /> : <IX size={14} />}</span>
              <div className="col tight">
                <span>
                  {i + 1}. {r.prompt}
                </span>
                {!r.correct && (
                  <span className="small">
                    Tu respuesta: <span className="strike">{r.given || '(en blanco)'}</span>
                  </span>
                )}
                <strong className="small">→ {r.expected}</strong>
              </div>
            </div>
          ))}
        </details>

        <div className="end-actions">
          <button className="btn" onClick={() => go({ name: 'temario', week })}>
            Volver al temario
          </button>
          <button className="btn primary" onClick={() => go({ name: 'player', mode: 'exam', week, n: Date.now() })}>
            Otro examen con preguntas nuevas
          </button>
        </div>
      </div>
    </div>
  );
}
