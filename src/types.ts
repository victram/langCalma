// Modelo de contenido. Cada sesión (~30 min) sigue la estructura pedida:
// repaso (5) → explicación (10) → escucha y habla (10) → aplicación (5).

export type Section = 'repaso' | 'explicacion' | 'escucha' | 'aplicacion';

export const SECTION_LABEL: Record<Section, string> = {
  repaso: 'Repaso',
  explicacion: 'Explicación',
  escucha: 'Escucha y habla',
  aplicacion: 'Aplicación',
};

/** Ejemplo en inglés con traducción y, opcionalmente, pronunciación aproximada. */
export interface Example {
  en: string;
  es: string;
  /** Pronunciación aproximada en español (orientativa). */
  pron?: string;
}

export interface VocabWord {
  word: string;
  es: string;
  /** Frase útil donde aparece la palabra. */
  phrase: string;
  phraseEs: string;
  pron?: string;
}

/** Pista para un error típico: si la respuesta del alumno cumple `pattern`, se muestra `msg`. */
export interface Hint {
  pattern: string; // expresión regular (sin barras), se aplica en minúsculas
  msg: string;
}

interface ExerciseBase {
  /** Identificador único y estable: se usa para guardar errores y repasarlos. */
  id: string;
  section: Section;
  /** Concepto que trabaja; agrupa los errores en «Mis errores». */
  tag: string;
  /** Explicación breve: qué es correcto y por qué. Se muestra SIEMPRE después de responder. */
  explain: string;
}

export interface ChoiceExercise extends ExerciseBase {
  kind: 'choice';
  instruction?: string;
  prompt: string;
  /** Si existe, se reproduce en voz. Con `hideText`, el alumno solo lo escucha. */
  audio?: string;
  hideText?: boolean;
  options: string[];
  answer: number;
  /** Explicación específica de cada opción incorrecta (mismo índice que options). */
  why?: (string | null)[];
}

export interface WriteExercise extends ExerciseBase {
  kind: 'write';
  instruction?: string;
  /** Lo que se pide (normalmente una frase en español para traducir). */
  prompt: string;
  /** Respuestas aceptadas; la primera es la que se enseña como modelo. */
  accept: string[];
  hints?: Hint[];
  placeholder?: string;
}

export interface DictationExercise extends ExerciseBase {
  kind: 'dictation';
  instruction?: string;
  audio: string;
  accept: string[];
  /** Traducción que se muestra tras corregir. */
  es?: string;
  hints?: Hint[];
}

export interface OrderExercise extends ExerciseBase {
  kind: 'order';
  instruction?: string;
  /** Frase en español que hay que construir en inglés. */
  prompt: string;
  /** Fichas a ordenar (puede incluir distractores). */
  tiles: string[];
  accept: string[];
}

export interface MatchExercise extends ExerciseBase {
  kind: 'match';
  instruction?: string;
  pairs: [string, string][];
  /** Si true, la columna izquierda se reproduce al pulsarla. */
  speakLeft?: boolean;
}

/** Expresión oral: escuchar, repetir en voz alta, grabarse y comparar. Se autoevalúa. */
export interface SpeakExercise {
  kind: 'speak';
  id: string;
  section: Section;
  tag: string;
  instruction?: string;
  text: string;
  es: string;
  pron?: string;
  /** Si true: respuesta libre (p. ej. «di tu nombre»); `text` es un modelo. */
  free?: boolean;
}

export type Exercise =
  | ChoiceExercise
  | WriteExercise
  | DictationExercise
  | OrderExercise
  | MatchExercise
  | SpeakExercise;

export interface ExplainStep {
  kind: 'explain';
  section: Section;
  title: string;
  /** Párrafos cortos. Una sola idea por tarjeta. Admite **negrita**. */
  body: string[];
  examples?: Example[];
  /** speak: columna que se puede escuchar (por defecto 0; -1 = ninguna). */
  table?: { head: string[]; rows: string[][]; speak?: number };
  tip?: string;
}

export interface VocabStep {
  kind: 'vocab';
  section: Section;
  title?: string;
  words: VocabWord[];
}

export type Step = ExplainStep | VocabStep | Exercise;

/** Un ejercicio puede tener variantes con ejemplos distintos para cuando se repite. */
export type StepWithVariants = Step & { variants?: Exercise[] };

export interface Lesson {
  id: string; // p. ej. w01d1
  week: number;
  day: number; // 1..5 (el 5 es repaso + prueba)
  title: string;
  /** Lo que sabrás hacer al terminar («puedo…»). */
  goal: string;
  newWords: string[];
  steps: StepWithVariants[];
  /** Sesión de repaso y prueba (día 5). */
  quiz?: boolean;
}

export interface Week {
  number: number;
  month: number;
  title: string;
  topics: string[];
  lessons: Lesson[];
  /** Propuesta para la práctica libre de escritura de esa semana. */
  writing?: WritingPrompt[];
}

export interface Month {
  number: number;
  title: string;
  goal: string;
}

export interface WritingPrompt {
  id: string;
  week: number;
  title: string;
  task: string;
  model: string;
  checklist: string[];
}

// ---------- Estado guardado en disco ----------

export interface LessonProgress {
  attempts: number;
  bestScore: number; // 0..1
  lastScore: number;
  passedAt?: string;
  lastAt: string;
}

export interface MistakeRecord {
  /** Id del ejercicio (o de la regla de escritura). */
  key: string;
  tag: string;
  source: 'leccion' | 'escritura';
  prompt: string;
  wrong: string;
  correct: string;
  explain: string;
  count: number;
  /** Aciertos seguidos en repasos: con 3 pasa a «superado». */
  streak: number;
  firstAt: string;
  lastAt: string;
  resolvedAt?: string;
}

export interface DayActivity {
  seconds: number;
  exercises: number;
  correct: number;
  sessions: number;
}

export interface WritingEntry {
  promptId: string;
  text: string;
  at: string;
  issues: number;
}

export interface SessionLog {
  lessonId: string;
  at: string;
  score: number;
  seconds: number;
  summary: string;
}

export interface Settings {
  voiceURI?: string;
  rate: number;
  showPron: boolean;
  dailyMinutes: number;
}

export interface WordStat {
  /** Veces acertada en el Contrarreloj. */
  ok: number;
  fail: number;
  skip: number;
  lastAt: string;
  /** Repaso espaciado (cajas de Leitner): caja actual y cuándo toca repasarla. */
  box?: number;
  due?: string;
}

export interface GameResult {
  at: string;
  score: number;
  correct: number;
  fails: number;
  skips: number;
  bestStreak: number;
  seconds: number;
  /** Sentido de la partida y categoría elegida ('' = todas). */
  mode?: GameMode;
  cat?: string;
}

export type GameMode = 'es-en' | 'en-es' | 'mix';

export interface GameStats {
  best: number;
  bestStreak: number;
  plays: number;
  totalCorrect: number;
  history: GameResult[];
  /** Acumulados para los logros (no se recortan como el historial). */
  bestCorrect: number;
  longest: number;
  perfect: number;
  noSkip: number;
  totalFails: number;
  totalSkips: number;
  totalSeconds: number;
  modes: Record<GameMode, number>;
  catGames: number;
  night: number;
  morning: number;
  /** Días (AAAA-MM-DD) en que has jugado. */
  days: string[];
}

export interface AppState {
  version: 1;
  name: string;
  createdAt: string;
  settings: Settings;
  lessons: Record<string, LessonProgress>;
  mistakes: Record<string, MistakeRecord>;
  activity: Record<string, DayActivity>;
  writings: WritingEntry[];
  sessions: SessionLog[];
  words: Record<string, WordStat>;
  game: GameStats;
  /** Repaso diario de lo aprendido: caja y próxima fecha de cada ejercicio repasado. */
  reviews: Record<string, { box: number; due: string }>;
  /** Resultados del examen de nivel (el último es el vigente). */
  placements: PlacementRecord[];
  /** Notas de los exámenes de cada semana (número de semana → intentos). */
  exams: Record<number, ExamRecord[]>;
}

export interface ExamRecord {
  at: string;
  /** Nota del 1 al 10. */
  grade: number;
  correct: number;
  total: number;
}

export interface PlacementRecord {
  at: string;
  /** A1…C2, o null si todavía está por debajo de A1. */
  level: string | null;
  correct: number;
  total: number;
  byLevel: { level: string; correct: number; total: number }[];
}
