// Temario de 16 semanas (4 meses · 5 sesiones de 30 min por semana).
// Las semanas sin lecciones aparecen en la ruta como «en preparación».
import type { DictationExercise, Lesson, MatchExercise, Month, Week, WritingPrompt } from '../types';
import { week01, writing01 } from './week01';
import { week02, writing02 } from './week02';
import { week03, writing03 } from './week03';
import { week04, writing04 } from './week04';
import { week05, writing05 } from './week05';
import { week06, writing06 } from './week06';
import { week07, writing07 } from './week07';
import { week08, writing08 } from './week08';
import { week09, writing09 } from './week09';
import { week10, writing10 } from './week10';
import { week11, writing11 } from './week11';
import { week12, writing12 } from './week12';
import { week13, writing13 } from './week13';
import { week14, writing14 } from './week14';
import { week15, writing15 } from './week15';
import { week16, writing16 } from './week16';

export const MONTHS: Month[] = [
  { number: 1, title: 'Los cimientos', goal: 'Presentarme y describir personas y objetos con frases sencillas.' },
  { number: 2, title: 'Hablar del día a día', goal: 'Explicar mi rutina, hacer preguntas básicas y hablar de lugares y habilidades.' },
  { number: 3, title: 'Situaciones cotidianas y pasado', goal: 'Desenvolverme en compras sencillas y contar acontecimientos pasados.' },
  { number: 4, title: 'Conectar ideas y conversar', goal: 'Mantener conversaciones cortas sobre temas conocidos, aunque todavía cometa errores.' },
];

type WeekMeta = Omit<Week, 'lessons' | 'writing'>;

const META: WeekMeta[] = [
  { number: 1, month: 1, title: 'Primeras palabras y sonidos', topics: ['Abecedario y sonidos básicos', 'Deletrear tu nombre', 'Saludos y despedidas', 'Expresiones de cortesía', 'Números del 0 al 100', 'Presentaciones sencillas'] },
  { number: 2, month: 1, title: 'Pronombres y verbo «to be»', topics: ['I, you, he, she, it, we, they', 'Am, is, are', 'Afirmaciones, negaciones y preguntas', "Contracciones: I'm, isn't, aren't…", 'Respuestas cortas', 'Nombre, edad, origen, profesión y ánimo'] },
  { number: 3, month: 1, title: 'Objetos y artículos', topics: ['A/an y the', 'Singular y plural', 'Plurales irregulares frecuentes', 'This, that, these, those', 'Objetos de casa y del entorno'] },
  { number: 4, month: 1, title: 'Descripciones y posesiones', topics: ['Adjetivos básicos y su posición', 'Colores', 'My, your, his, her, its, our, their', 'Have/has para posesión', 'Familia y descripción de personas', 'Repaso del mes'] },
  { number: 5, month: 2, title: 'Presente simple afirmativo', topics: ['Hábitos y rutinas', 'Forma básica del verbo', 'Tercera persona: he/she/it', 'Work, study, live, eat, want, need…', 'Frases sobre tu rutina'] },
  { number: 6, month: 2, title: 'Presente simple: negativa y pregunta', topics: ['Do/does', "Don't/doesn't", 'Preguntas y respuestas cortas', '«To be» frente a «do»', "Frases útiles: I don't understand"] },
  { number: 7, month: 2, title: 'Preguntas, fechas y frecuencia', topics: ['What, where, when, who, why, how', 'Horas, días y meses', 'In, on, at (tiempo)', 'Always, usually, sometimes, never', 'Preguntar por hábitos'] },
  { number: 8, month: 2, title: 'Lugares y habilidades', topics: ['There is/there are', 'In, on, under, next to, between…', "Can/can't", 'Lugares de la ciudad', 'Dónde están las cosas', 'Repaso del mes'] },
  { number: 9, month: 3, title: 'Presente continuo', topics: ['Am/is/are + -ing', 'Afirmaciones, negaciones y preguntas', 'Acciones que ocurren ahora', 'Presente simple frente a continuo'] },
  { number: 10, month: 3, title: 'Comida y compras', topics: ['Alimentos y tiendas', 'Contables e incontables', 'Some/any', 'Much/many, a lot of', 'How much/how many', 'Pedir comida y preguntar precios'] },
  { number: 11, month: 3, title: 'Pasado de «to be»', topics: ['Was/were', "Wasn't/weren't", 'Preguntas y respuestas cortas', 'Yesterday, last week, last year…', 'Dónde estabas y cómo te encontrabas'] },
  { number: 12, month: 3, title: 'Pasado simple', topics: ['Regulares en -ed', 'Pronunciación de -ed', 'Went, ate, saw, had, did…', "Did/didn't + forma base", 'Contar qué hiciste ayer', 'Repaso del mes'] },
  { number: 13, month: 4, title: 'Planes y futuro', topics: ['Going to: planes', 'Will: decisiones y predicciones', 'Afirmaciones, negaciones y preguntas', 'Tomorrow, next week…', 'Hablar de tus planes'] },
  { number: 14, month: 4, title: 'Comparaciones', topics: ['Bigger, easier, more expensive…', 'The biggest, the easiest…', 'Better/the best, worse/the worst', 'Comparar objetos, lugares y opciones'] },
  { number: 15, month: 4, title: 'Gustos, consejos y obligaciones', topics: ['Like/love + -ing', 'Would like', "Should/shouldn't", "Have to/don't have to", 'And, but, because, so', 'Preferencias y motivos'] },
  { number: 16, month: 4, title: 'Integración y conversaciones', topics: ['Presentarte y hablar de tu trabajo', 'Explicar tu rutina', 'Pedir ayuda y aclaraciones', 'Describir un problema', 'Pasado y planes', 'Simulaciones y evaluación final'] },
];

const LESSONS: Record<number, Lesson[]> = { 1: week01, 2: week02, 3: week03, 4: week04, 5: week05, 6: week06, 7: week07, 8: week08, 9: week09, 10: week10, 11: week11, 12: week12, 13: week13, 14: week14, 15: week15, 16: week16 };
const WRITING: Record<number, WritingPrompt[]> = { 1: writing01, 2: writing02, 3: writing03, 4: writing04, 5: writing05, 6: writing06, 7: writing07, 8: writing08, 9: writing09, 10: writing10, 11: writing11, 12: writing12, 13: writing13, 14: writing14, 15: writing15, 16: writing16 };

/**
 * Cada sesión con vocabulario nuevo y sin ejercicio de emparejar recibe uno con
 * esas palabras, para recuperarlas de memoria justo antes de aplicarlas.
 */
export function withVocabMatch(lesson: Lesson): Lesson {
  if (lesson.steps.some((s) => s.kind === 'match')) return lesson;
  const words = lesson.steps.flatMap((s) => (s.kind === 'vocab' ? s.words : []));
  const pairs = words.map((w): [string, string] => [w.word, w.es.split(/[,;]/)[0].trim()]);
  const unique = (i: 0 | 1) => new Set(pairs.map((p) => p[i].toLowerCase())).size === pairs.length;
  if (pairs.length < 3 || !unique(0) || !unique(1)) return lesson;
  const match: MatchExercise = {
    kind: 'match',
    id: `${lesson.id}-vocab-match`,
    section: 'aplicacion',
    tag: 'vocabulario',
    instruction: 'Une cada palabra nueva con su traducción',
    pairs: pairs.slice(0, 6),
    speakLeft: true,
    explain: 'Recordar una palabra sin mirarla es lo que la fija en la memoria.',
  };
  const at = lesson.steps.findIndex((s) => s.section === 'aplicacion');
  const steps = [...lesson.steps];
  steps.splice(at < 0 ? steps.length : at, 0, match);
  return { ...lesson, steps };
}

/**
 * Cada sesión acaba la aplicación con un dictado de una frase de ejemplo de su
 * vocabulario (si no tiene ya dos). Escuchar y escribir obliga a separar las
 * palabras de oído y une sonido y ortografía.
 */
export function withVocabDictation(lesson: Lesson): Lesson {
  const dictations = lesson.steps.filter((s) => s.kind === 'dictation');
  if (dictations.length >= 2) return lesson;
  const heard = new Set(dictations.map((d) => (d as DictationExercise).audio.toLowerCase()));
  const words = lesson.steps.flatMap((s) => (s.kind === 'vocab' ? s.words : []));
  const pick = words.find((w) => {
    const n = w.phrase.trim().split(/\s+/).length;
    return n >= 3 && n <= 10 && !/[0-9{}]/.test(w.phrase) && !heard.has(w.phrase.toLowerCase());
  });
  if (!pick) return lesson;
  const dictation: DictationExercise = {
    kind: 'dictation',
    id: `${lesson.id}-vocab-dictation`,
    section: 'aplicacion',
    tag: 'escucha',
    instruction: 'Escucha y escribe la frase',
    audio: pick.phrase,
    accept: [pick.phrase],
    es: pick.phraseEs,
    explain: `Usa «${pick.word}» (${pick.es}).`,
  };
  const steps = [...lesson.steps];
  const lastApp = steps.map((s) => s.section).lastIndexOf('aplicacion');
  steps.splice(lastApp < 0 ? steps.length : lastApp + 1, 0, dictation);
  return { ...lesson, steps };
}

export const WEEKS: Week[] = META.map((m) => ({
  ...m,
  lessons: (LESSONS[m.number] ?? []).map((l) => withVocabDictation(withVocabMatch(l))),
  writing: WRITING[m.number] ?? [],
}));

export const ALL_LESSONS: Lesson[] = WEEKS.flatMap((w) => w.lessons);

export const lessonById = (id: string) => ALL_LESSONS.find((l) => l.id === id);

export const ALL_WRITING: WritingPrompt[] = WEEKS.flatMap((w) => w.writing ?? []);

/** Puntuación mínima para dar una sesión por superada y desbloquear la siguiente. */
export const PASS_SCORE = 0.7;

export function lessonLabel(l: Lesson) {
  return `Semana ${l.week} · Día ${l.day}`;
}
