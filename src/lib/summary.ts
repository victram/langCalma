// Resúmenes en texto plano (Markdown) para guardar o pegar en otro sitio.
import { ALL_LESSONS, lessonLabel, PASS_SCORE, WEEKS } from '../content/curriculum';
import { tagLabel } from '../content/tags';
import type { AppState, Lesson } from '../types';
import { pendingMistakes } from './store';

export interface SessionResult {
  lesson: Lesson;
  score: number; // 0..1
  correct: number;
  total: number;
  seconds: number;
  errors: { prompt: string; wrong: string; correct: string; tag: string }[];
}

const fmtDate = (d = new Date()) => d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
export const fmtMin = (s: number) => `${Math.max(1, Math.round(s / 60))} min`;

export function nextLesson(state: AppState): Lesson | undefined {
  return ALL_LESSONS.find((l) => !(state.lessons[l.id]?.bestScore >= PASS_SCORE));
}

export function sessionSummary(r: SessionResult, state: AppState): string {
  const passed = r.score >= PASS_SCORE;
  const next = passed ? ALL_LESSONS[ALL_LESSONS.indexOf(r.lesson) + 1] : r.lesson;
  const tags = [...new Set(r.errors.map((e) => tagLabel(e.tag)))];
  const lines = [
    `# Calma · Resumen de sesión — ${fmtDate()}`,
    '',
    `**Sesión:** ${lessonLabel(r.lesson)} — ${r.lesson.title}`,
    `**Resultado:** ${r.correct}/${r.total} a la primera (${Math.round(r.score * 100)} %) · ${fmtMin(r.seconds)}`,
    `**Objetivo:** ${r.lesson.goal}`,
  ];
  if (r.lesson.newWords.length) lines.push(`**Palabras nuevas:** ${r.lesson.newWords.join(', ')}`);
  lines.push('', '## Errores de hoy');
  if (!r.errors.length) lines.push('- Ninguno. ¡Muy bien!');
  else for (const e of r.errors) lines.push(`- ${e.wrong ? `«${e.wrong}» → ` : ''}**${e.correct}** (${tagLabel(e.tag)})`);
  lines.push('', '## Puntos pendientes');
  if (tags.length) lines.push(`- Repasar: ${tags.join(', ')}`);
  const pend = pendingMistakes(state).length;
  if (pend) lines.push(`- ${pend} errores en «Mis errores» pendientes de repaso`);
  if (!tags.length && !pend) lines.push('- Nada pendiente.');
  lines.push('', '## Siguiente paso');
  if (!passed) lines.push(`- Repetir «${r.lesson.title}» (hace falta un ${Math.round(PASS_SCORE * 100)} % para avanzar). Saldrán ejemplos distintos.`);
  else if (next) lines.push(`- ${lessonLabel(next)} — ${next.title}`);
  else lines.push('- Has completado todas las sesiones disponibles.');
  return lines.join('\n');
}

export function courseSummary(state: AppState): string {
  const done = ALL_LESSONS.filter((l) => (state.lessons[l.id]?.bestScore ?? 0) >= PASS_SCORE);
  const next = nextLesson(state);
  const freq = pendingMistakes(state).slice(0, 8);
  const resolved = Object.values(state.mistakes).filter((m) => m.resolvedAt);
  const lines = [
    `# Calma · Resumen del curso — ${fmtDate()}`,
    '',
    `**Alumno:** ${state.name || '—'}`,
    `**Sesiones superadas:** ${done.length} de ${WEEKS.length * 5} del temario`,
    '',
    '## Temas completados',
  ];
  if (!done.length) lines.push('- Todavía ninguno.');
  for (const w of WEEKS) {
    const ls = w.lessons.filter((l) => done.includes(l));
    if (ls.length) lines.push(`- Semana ${w.number} (${w.title}): ${ls.map((l) => l.title).join(' · ')}`);
  }
  lines.push('', '## Errores frecuentes');
  if (!freq.length) lines.push('- Ninguno pendiente.');
  for (const m of freq) lines.push(`- ${tagLabel(m.tag)}: «${m.wrong}» → **${m.correct}** (×${m.count})`);
  if (resolved.length) lines.push(`- Superados: ${resolved.length}`);
  lines.push('', '## Puntos pendientes');
  if (next) lines.push(`- Siguiente sesión: ${lessonLabel(next)} — ${next.title}`);
  const weak = Object.entries(state.lessons)
    .filter(([, p]) => p.bestScore < PASS_SCORE)
    .map(([id]) => ALL_LESSONS.find((l) => l.id === id)?.title)
    .filter(Boolean);
  if (weak.length) lines.push(`- Sesiones por reforzar: ${weak.join(', ')}`);
  return lines.join('\n');
}
