// Corrector local para la práctica libre de escritura. No es una IA: detecta,
// con reglas, los errores más típicos de hispanohablantes en nivel inicial y
// explica por qué. Lo que no detecta se compara con el texto modelo.

export interface WritingIssue {
  ruleId: string;
  tag: string;
  start: number;
  end: number;
  wrong: string;
  fix: string;
  why: string;
}

interface Rule {
  id: string;
  tag: string;
  re: RegExp; // siempre con flag g e i
  fix: (m: RegExpExecArray) => string;
  why: string;
}

const DAYS = 'monday|tuesday|wednesday|thursday|friday|saturday|sunday';
const JOBS = 'developer|programmer|teacher|student|engineer|doctor|designer|nurse|manager|tester|analyst|waiter|lawyer|architect';
const VOWEL_JOBS = /^(engineer|architect|analyst)/i;

// Respeta la mayúscula inicial del original, pero «I» (yo) se queda siempre en mayúscula.
const keepCase = (orig: string, rep: string) =>
  /^I\b/.test(rep) ? rep : orig[0] === orig[0].toUpperCase() ? rep[0].toUpperCase() + rep.slice(1) : rep;
const subj = (s: string) => (s.toLowerCase() === 'i' ? 'I' : s);

const RULES: Rule[] = [
  {
    id: 'edad-have',
    tag: 'edad',
    re: /\b(I|you|he|she|we|they) (have|has) (\d+|[a-z]+(?:-[a-z]+)?) years( old)?\b/gi,
    fix: (m) => `${subj(m[1])} ${beFor(m[1])} ${m[3]} years old`,
    why: 'La edad se dice con «to be», no con «have»: I’m 30 (years old).',
  },
  {
    id: 'agree',
    tag: 'to-be',
    re: /\b(I am|I'm) agree\b/gi,
    fix: () => 'I agree',
    why: '«Agree» ya es un verbo («estar de acuerdo»): se dice «I agree», sin «am».',
  },
  {
    id: 'hungry-have',
    tag: 'estado-animo',
    re: /\b(I|you|he|she|we|they) (have|has) (hungry|thirsty|sleepy|cold|hot|right)\b/gi,
    fix: (m) => `${subj(m[1])} ${beFor(m[1])} ${m[3]}`,
    why: 'Hambre, sed, frío, calor o razón «se están» en inglés: I’m hungry, you’re right.',
  },
  {
    id: 'i-is',
    tag: 'to-be',
    re: /\bI (is|are)\b/g,
    fix: () => 'I am',
    why: 'Con «I» el verbo to be es «am».',
  },
  {
    id: 'he-are',
    tag: 'to-be',
    re: /\b(he|she|it) (are|am)\b/gi,
    fix: (m) => `${m[1]} is`,
    why: 'Con he / she / it se usa «is».',
  },
  {
    id: 'we-is',
    tag: 'to-be',
    re: /\b(we|you|they) (is|am)\b/gi,
    fix: (m) => `${m[1]} are`,
    why: 'Con we / you / they se usa «are».',
  },
  {
    id: 'people-is',
    tag: 'to-be',
    re: /\bpeople is\b/gi,
    fix: () => 'people are',
    why: '«People» es plural en inglés: people are.',
  },
  {
    id: 'job-article',
    tag: 'articulo-profesion',
    re: new RegExp(`\\b(I am|I'm|you are|you're|he is|he's|she is|she's) (${JOBS})\\b`, 'gi'),
    fix: (m) => `${m[1]} ${VOWEL_JOBS.test(m[2]) ? 'an' : 'a'} ${m[2]}`,
    why: 'Con las profesiones en singular hay que poner «a» (o «an» delante de vocal): I’m a developer.',
  },
  {
    id: 'a-vowel',
    tag: 'articulo-profesion',
    re: /\ba (engineer|architect|analyst|apple|orange|email|hour|idea|office|umbrella|old|interesting|expensive|easy)\b/gi,
    fix: (m) => `an ${m[1]}`,
    why: 'Delante de sonido vocal, «a» se convierte en «an»: an engineer, an email, an old car.',
  },
  {
    id: 'an-consonant',
    tag: 'a-an',
    re: /\ban (book|key|laptop|chair|table|phone|pen|bag|car|house|cup|desk|door|window|dog|cat|new|big|small|good|red|blue|black|white|brother|sister|developer|teacher)\b/gi,
    fix: (m) => `a ${m[1]}`,
    why: 'Delante de sonido consonante se usa «a»: a book, a new car.',
  },
  {
    id: 'adj-after-noun',
    tag: 'posicion-adjetivo',
    re: /\b(a|an|the|my|your|his|her|our|their) (car|house|laptop|phone|city|book|dog|cat|chair|table|kitchen|cup|office|team) (big|small|new|old|cheap|expensive|red|blue|green|black|white|grey|brown|yellow|beautiful)\b/gi,
    fix: (m) => {
      const art = /^an?$/i.test(m[1]) ? (/^[aeiou]/i.test(m[3]) ? 'an' : 'a') : m[1];
      return `${art} ${m[3]} ${m[2]}`;
    },
    why: 'En inglés el adjetivo va ANTES del nombre: a red car, my new laptop.',
  },
  {
    id: 'adj-plural',
    tag: 'adjetivo-plural',
    re: /\b(bigs|smalls|olds|cheaps|reds|blues|greens|blacks|whites|browns|yellows|expensives|beautifuls|talls|shorts|longs)( [a-z]+s)\b/gi,
    fix: (m) => `${m[1].slice(0, -1)}${m[2]}`,
    why: 'Los adjetivos no tienen plural: two red cars, the big houses.',
  },
  {
    id: 'irregular-plural',
    tag: 'plurales-irregulares',
    re: /\b(childs|childrens|mans|womans|womens|peoples|foots|tooths|mouses)\b/gi,
    fix: (m) =>
      ({ childs: 'children', childrens: 'children', mans: 'men', womans: 'women', womens: 'women', peoples: 'people', foots: 'feet', tooths: 'teeth', mouses: 'mice' })[
        m[1].toLowerCase()
      ] ?? m[1],
    why: 'Es un plural irregular: child → children, man → men, woman → women, person → people.',
  },
  {
    id: 'the-possessive',
    tag: 'posesivos',
    re: /\bthe (my|your|his|her|our|their)\b/gi,
    fix: (m) => m[1],
    why: 'Con un posesivo no se pone «the»: my house, no «the my house».',
  },
  {
    id: 'hair-plural',
    tag: 'describir-personas',
    re: /\b(long|short|black|brown|blond|white|grey|red) hairs\b/gi,
    fix: (m) => `${m[1]} hair`,
    why: '«hair» (el pelo de la cabeza) es incontable: long hair, sin -s.',
  },
  {
    id: 'have-trait-the',
    tag: 'describir-personas',
    re: /\b(has|have) the (hair|eyes) (long|short|black|brown|blond|blue|green|grey)\b/gi,
    fix: (m) => `${m[1]} ${m[3]} ${m[2]}`,
    why: 'Para el físico: has + adjetivo + nombre, sin «the»: She has blue eyes.',
  },
  {
    id: 'lower-i',
    tag: 'i-mayuscula',
    re: /(^|[^A-Za-z'])i(?=( |'m|'ve|'ll|'d|$))/g,
    fix: (m) => `${m[1]}I`,
    why: '«I» (yo) siempre se escribe en mayúscula.',
  },
  {
    id: 'is-no-subject',
    tag: 'sujeto-obligatorio',
    re: /(^|[.!]\s+)(Is|Are) (very |so |really )?(good|nice|bad|cold|hot|late|early|ready|easy|difficult|important|tired|happy|busy)\b(?![^.!?]*\?)/g,
    fix: (m) => `${m[1]}${m[2] === 'Is' ? 'It is' : 'They are'} ${m[3] ?? ''}${m[4]}`,
    why: 'En inglés el sujeto es obligatorio. Si no hay otro, se usa «it»: It is good.',
  },
  {
    id: 'from-where',
    tag: 'to-be-pregunta',
    re: /\bfrom where are you\b/gi,
    fix: () => 'where are you from',
    why: 'En inglés «from» va al final de la pregunta: Where are you from?',
  },
  {
    id: 'in-day',
    tag: 'preposiciones-tiempo',
    re: new RegExp(`\\bin (${DAYS})\\b`, 'gi'),
    fix: (m) => `on ${m[1]}`,
    why: 'Con los días de la semana se usa «on»: on Monday.',
  },
  {
    id: 'he-dont',
    tag: 'tercera-persona',
    re: /\b(he|she|it) don't\b/gi,
    fix: (m) => `${m[1]} doesn't`,
    why: 'Con he / she / it la negativa es «doesn’t».',
  },
  {
    id: 'third-person',
    tag: 'tercera-persona',
    re: /(?<!\b(?:does|did|can|could|will|would|should|must|doesn't|didn't|can't|won't|let|help|make|to)\s)\b(he|she|it) (work|live|study|like|want|need|play|eat|speak|read|write|drink|go|do|have)\b/gi,
    fix: (m) => `${m[1]} ${thirdPerson(m[2])}`,
    why: 'En presente simple, con he / she / it el verbo lleva -s: she works.',
  },
  {
    id: 'did-past',
    tag: 'did-forma-base',
    re: /\b(did|didn't) (\w+ )?(went|ate|saw|had|did|was|were|made|came|took|got|bought|worked|played|studied)\b/gi,
    fix: (m) => `${m[1]} ${m[2] ?? ''}${baseForm(m[3])}`,
    why: 'Después de «did / didn’t» el verbo va en forma base: didn’t go, did you see.',
  },
  {
    id: 'dont-can',
    tag: 'can-negativa',
    re: /\b(don't|doesn't) can\b/gi,
    fix: () => "can't",
    why: 'La negativa de «can» es «can’t» (cannot), sin «don’t».',
  },
  {
    id: 'do-he',
    tag: 'preguntas-do',
    // Solo al principio de pregunta (o tras what/where/how…): «to do it» es correcto.
    re: /(?<=^|[.!?]\s+|\b(?:what|where|when|why|how|who|often|time)\s)(do) (he|she|it)\b/gim,
    fix: (m) => `does ${m[2]}`,
    why: 'Con he / she / it la pregunta se hace con «does»: Does she work?',
  },
  {
    id: 'does-verb-s',
    tag: 'do-does',
    re: /\b(does|doesn't|does not) ((?:[a-z]+ ){0,2}?)(works|lives|likes|wants|needs|goes|has|speaks|drinks|eats|drives|studies|plays|reads|watches|uses|knows|understands|starts|finishes|means|cooks)\b/gi,
    fix: (m) => `${m[1]} ${m[2]}${baseFromThird(m[3])}`,
    why: 'Después de «does / doesn’t» el verbo va sin -s: she doesn’t work, does he live…? La -s ya la lleva «does».',
  },
  {
    id: 'are-you-verb',
    tag: 'to-be-vs-do',
    re: /\b(are|is) (you|they|we|he|she) (work|live|like|want|need|study|speak|drink|eat|have|know|understand|use|drive)\b/gi,
    fix: (m) => `${m[1].toLowerCase() === 'is' ? 'does' : 'do'} ${m[2]} ${m[3]}`,
    why: 'Con un verbo de acción la pregunta se hace con «do / does», no con «are / is»: Do you work here?',
  },
  {
    id: 'am-verb',
    tag: 'presente-simple',
    re: /\b(I am|I'm|you are|you're|we are|we're|they are|they're|he is|she is) (work|live|want|need|study|eat|drink|go|speak|know|understand|use|drive)\b/gi,
    fix: (m) => {
      const s = m[1].split(/[ ']/)[0];
      return /^(he|she)$/i.test(s) ? `${s} ${thirdPerson(m[2])}` : `${subj(s)} ${m[2]}`;
    },
    why: 'Para hábitos y rutinas no se pone «am / are / is» delante del verbo: I work, she lives.',
  },
  {
    id: 'there-is-plural',
    tag: 'there-is',
    re: /\bthere is (two|three|four|five|six|seven|eight|nine|ten|many|\d+)\b/gi,
    fix: (m) => `there are ${m[1]}`,
    why: 'Con varias cosas se usa «there are»: there are two banks.',
  },
  {
    id: 'there-are-singular',
    tag: 'there-is',
    re: /\bthere are (a|an|one)\b(?! lot\b)/gi,
    fix: (m) => `there is ${m[1]}`,
    why: 'Con una sola cosa se usa «there is»: there is a park.',
  },
  {
    id: 'can-to',
    tag: 'can',
    re: /\b(can|can't|cannot) to (\w+)/gi,
    fix: (m) => `${m[1]} ${m[2]}`,
    why: 'Después de «can» el verbo va sin «to»: I can swim.',
  },
  {
    id: 'cans',
    tag: 'can',
    re: /\b(he|she|it) cans\b/gi,
    fix: (m) => `${m[1]} can`,
    why: '«can» no cambia nunca: she can, he can.',
  },
  {
    id: 'part-of-day',
    tag: 'preposiciones-tiempo',
    re: /\b(on|at) the (morning|afternoon|evening)\b/gi,
    fix: (m) => `in the ${m[2]}`,
    why: 'Con las partes del día se usa «in the»: in the morning. (Pero: at night.)',
  },
  {
    id: 'in-hour',
    tag: 'la-hora',
    re: /\b(in|on) ((?:\d{1,2}(?::\d\d)?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) o'clock|\d{1,2}:\d\d|half past \w+|quarter (?:past|to) \w+)/gi,
    fix: (m) => `at ${m[2]}`,
    why: 'Con las horas se usa «at»: at nine o’clock, at half past two.',
  },
  {
    id: 'freq-position',
    tag: 'frecuencia',
    re: /\b(I|you|we|they|he|she) (work|works|go|goes|get|gets|drink|drinks|eat|eats|study|studies|cook|cooks|read|reads|play|plays|use|uses|drive|drives|watch|watches|start|starts|finish|finishes) (always|usually|sometimes|never|often)\b/gi,
    fix: (m) => `${subj(m[1])} ${m[3]} ${m[2]}`,
    why: 'Los adverbios de frecuencia van delante del verbo: I always go… (pero detrás de to be: I’m always tired).',
  },
  {
    id: 'more-er',
    tag: 'comparativos',
    re: /\bmore (big|small|cheap|easy|fast|old|young|tall|short|good|bad|better|bigger|cheaper|easier)\b/gi,
    fix: (m) => comparative(m[1]),
    why: 'Los adjetivos cortos forman el comparativo con -er (bigger), sin «more». Irregulares: good → better.',
  },
];

function beFor(subject: string) {
  const s = subject.toLowerCase();
  if (s === 'i') return 'am';
  if (s === 'he' || s === 'she' || s === 'it') return 'is';
  return 'are';
}

function thirdPerson(v: string) {
  const map: Record<string, string> = { go: 'goes', do: 'does', have: 'has', study: 'studies' };
  return map[v.toLowerCase()] ?? v + 's';
}

function baseFromThird(v: string) {
  const s = v.toLowerCase();
  const map: Record<string, string> = { goes: 'go', has: 'have', studies: 'study', watches: 'watch', finishes: 'finish' };
  return map[s] ?? s.slice(0, -1);
}

function baseForm(v: string) {
  const map: Record<string, string> = {
    went: 'go', ate: 'eat', saw: 'see', had: 'have', did: 'do', was: 'be', were: 'be', made: 'make',
    came: 'come', took: 'take', got: 'get', bought: 'buy', worked: 'work', played: 'play', studied: 'study',
  };
  return map[v.toLowerCase()] ?? v;
}

function comparative(a: string) {
  const map: Record<string, string> = {
    big: 'bigger', small: 'smaller', cheap: 'cheaper', easy: 'easier', fast: 'faster', old: 'older',
    young: 'younger', tall: 'taller', short: 'shorter', good: 'better', bad: 'worse',
  };
  return map[a.toLowerCase()] ?? a;
}

export function checkWriting(text: string): WritingIssue[] {
  const issues: WritingIssue[] = [];
  for (const r of RULES) {
    r.re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = r.re.exec(text))) {
      // Para reglas con prefijo capturado (inicio de frase), el error empieza tras él.
      const prefix = r.id === 'lower-i' || r.id === 'is-no-subject' ? m[1].length : 0;
      const start = m.index + prefix;
      const wrong = m[0].slice(prefix);
      let fix = r.fix(m).slice(r.id === 'is-no-subject' || r.id === 'lower-i' ? m[1].length : 0);
      if (r.id !== 'lower-i') fix = keepCase(wrong, fix);
      if (fix.trim() !== wrong.trim()) issues.push({ ruleId: r.id, tag: r.tag, start, end: start + wrong.length, wrong, fix, why: r.why });
      if (m[0].length === 0) r.re.lastIndex++;
    }
  }
  // Quita solapes: si dos reglas marcan el mismo trozo, se queda la primera.
  issues.sort((a, b) => a.start - b.start);
  const out: WritingIssue[] = [];
  for (const i of issues) if (!out.some((o) => i.start < o.end && o.start < i.end)) out.push(i);
  return out;
}

export function wordCount(t: string) {
  return t.trim() ? t.trim().split(/\s+/).length : 0;
}
