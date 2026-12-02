// Corrección de respuestas escritas: tolerante con mayúsculas, puntuación,
// contracciones (I'm = I am) y pequeñas erratas, pero explicando siempre qué falla.
import type { Hint } from '../types';

const CONTRACTIONS: [RegExp, string][] = [
  [/\bi'm\b/g, 'i am'],
  [/\byou're\b/g, 'you are'],
  [/\bwe're\b/g, 'we are'],
  [/\bthey're\b/g, 'they are'],
  [/\bhe's\b/g, 'he is'],
  [/\bshe's\b/g, 'she is'],
  [/\bit's\b/g, 'it is'],
  [/\bthat's\b/g, 'that is'],
  [/\bwhat's\b/g, 'what is'],
  [/\bwhere's\b/g, 'where is'],
  [/\bwho's\b/g, 'who is'],
  [/\bhow's\b/g, 'how is'],
  [/\bthere's\b/g, 'there is'],
  [/\bisn't\b/g, 'is not'],
  [/\baren't\b/g, 'are not'],
  [/\bwasn't\b/g, 'was not'],
  [/\bweren't\b/g, 'were not'],
  [/\bdon't\b/g, 'do not'],
  [/\bdoesn't\b/g, 'does not'],
  [/\bdidn't\b/g, 'did not'],
  [/\bcan't\b/g, 'cannot'],
  [/\bcan not\b/g, 'cannot'],
  [/\bwon't\b/g, 'will not'],
  [/\bshouldn't\b/g, 'should not'],
  [/\bi'll\b/g, 'i will'],
  [/\byou'll\b/g, 'you will'],
  [/\bi'd\b/g, 'i would'],
  [/\bname's\b/g, 'name is'],
];

/** Normaliza para comparar: minúsculas, apóstrofos rectos, sin puntuación final ni dobles espacios. */
export function normalize(s: string, expand = true): string {
  let t = s
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[“”«»"]/g, '')
    .replace(/[.,!?¡¿;:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (expand) for (const [re, rep] of CONTRACTIONS) t = t.replace(re, rep);
  return t;
}

/**
 * Distancia de edición entre dos textos. Además de añadir, quitar o cambiar una
 * letra, intercambiar dos letras seguidas («nmae» → «name») cuenta como un solo
 * error, porque es la errata más habitual al teclear.
 */
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev2: number[] = [];
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], prev2[j - 2] + 1);
    }
    prev2 = prev;
    prev = cur;
  }
  return prev[n];
}

export type Verdict = 'correct' | 'typo' | 'wrong';

export interface CheckResult {
  verdict: Verdict;
  /** La respuesta modelo más parecida a lo que escribió el alumno. */
  closest: string;
  /** Mensajes específicos (pistas de error típico, notas de estilo). */
  notes: string[];
}

/** Palabras de la respuesta del alumno que no están en la modelo (para resaltar). */
export function diffWords(user: string, model: string): { word: string; ok: boolean }[] {
  const target = new Set(normalize(model, false).split(' '));
  return user
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => ({ word: w, ok: target.has(normalize(w, false)) }));
}

export function checkAnswer(user: string, accept: string[], hints: Hint[] = []): CheckResult {
  const u = normalize(user);
  const notes: string[] = [];
  let best = accept[0];
  let bestDist = Infinity;
  for (const a of accept) {
    const d = levenshtein(u, normalize(a));
    if (d < bestDist) {
      bestDist = d;
      best = a;
    }
  }

  // Notas que no restan: la «I» de «yo» siempre va en mayúscula.
  if (/(^|\s)i(\s|'|$)/.test(user.trim())) {
    notes.push('Recuerda: «I» (yo) siempre se escribe en mayúscula, también en mitad de la frase.');
  }

  if (bestDist === 0) return { verdict: 'correct', closest: best, notes };

  // Pistas de errores típicos (se comprueban sobre la respuesta en minúsculas).
  const raw = normalize(user, false);
  for (const h of hints) {
    try {
      if (new RegExp(h.pattern).test(raw)) notes.unshift(h.msg);
    } catch {
      /* patrón mal escrito: se ignora */
    }
  }

  const len = normalize(best).length;
  // Errata pequeña: 1 letra en respuestas cortas, 2 en largas. Cuenta como acierto, pero se avisa.
  const typoLimit = len >= 18 ? 2 : len >= 6 ? 1 : 0;
  const hintMatched = notes.length > 0 && hints.some((h) => safeTest(h.pattern, raw));
  if (bestDist <= typoLimit && !hintMatched && sameWordCount(u, normalize(best))) {
    return { verdict: 'typo', closest: best, notes };
  }
  return { verdict: 'wrong', closest: best, notes };
}

function safeTest(p: string, s: string) {
  try {
    return new RegExp(p).test(s);
  } catch {
    return false;
  }
}

function sameWordCount(a: string, b: string) {
  return a.split(' ').length === b.split(' ').length;
}

export type DiffWord = { word: string; status: 'ok' | 'typo' | 'missing' | 'extra' };

/**
 * Compara un dictado con la frase correcta palabra a palabra (subsecuencia común
 * más larga): qué palabras están bien, cuáles tienen una errata, cuáles faltan y
 * cuáles sobran. Una palabra cambiada aparece como «sobra» + «falta» seguidas.
 */
export function wordDiff(given: string, expected: string): DiffWord[] {
  const a = normalize(given).split(' ').filter(Boolean);
  const b = normalize(expected).split(' ').filter(Boolean);
  const same = (x: string, y: string) => x === y || (y.length > 3 && levenshtein(x, y) <= 1);
  const dp = Array.from({ length: a.length + 1 }, () => Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--) dp[i][j] = same(a[i], b[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out: DiffWord[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (same(a[i], b[j])) {
      out.push({ word: b[j], status: a[i] === b[j] ? 'ok' : 'typo' });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) out.push({ word: a[i++], status: 'extra' });
    else out.push({ word: b[j++], status: 'missing' });
  }
  while (i < a.length) out.push({ word: a[i++], status: 'extra' });
  while (j < b.length) out.push({ word: b[j++], status: 'missing' });
  return out;
}
