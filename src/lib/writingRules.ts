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

const ING_FIX: Record<string, string> = {
  writeing: 'writing', makeing: 'making', comeing: 'coming', haveing: 'having', takeing: 'taking', useing: 'using',
  driveing: 'driving', danceing: 'dancing', runing: 'running', siting: 'sitting', swiming: 'swimming', geting: 'getting',
  stoping: 'stopping', puting: 'putting', shoping: 'shopping', planing: 'planning',
};
const STATE_BASE: Record<string, string> = {
  liking: 'like', knowing: 'know', wanting: 'want', needing: 'need', understanding: 'understand', loving: 'love', hating: 'hate',
};
const IRREGULAR_PAST: Record<string, string> = {
  goed: 'went', eated: 'ate', buyed: 'bought', seed: 'saw', comed: 'came', taked: 'took', maked: 'made', haved: 'had',
  getted: 'got', writed: 'wrote', leaved: 'left', meeted: 'met', sended: 'sent', finded: 'found', losed: 'lost',
  forgetted: 'forgot', drinked: 'drank', thinked: 'thought', speaked: 'spoke', drived: 'drove',
};
const NUM_WORDS = 'one|two|three|four|five|six|seven|eight|nine|ten|a|an|\\d+';

const RULES: Rule[] = [
  {
    id: 'edad-have',
    tag: 'edad',
    re: /\b(I|you|he|she|we|they) (have|has) (\d+|[a-z]+(?:-[a-z]+)?) years( old)?\b(?! of)/gi,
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
    re: /\b(did|didn't) (\w+ )?(went|ate|saw|had|did|made|came|took|got|bought|left|met|sent|found|lost|forgot|wrote|worked|played|studied|visited|walked|stayed|called|arrived|asked|cooked|watched)\b/gi,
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
  // ---- mes 3 ----
  {
    id: 'no-be-ing',
    tag: 'presente-continuo',
    re: /(?<!(?:'s|'re|\bam|\bis|\bare|\bwas|were|isn't|aren't|wasn't|weren't|not|see|saw|watch|hear|heard|thank)\s)\b(I|you|we|they|he|she) (working|doing|going|eating|reading|writing|watching|waiting|talking|calling|cooking|sitting|running|making|listening|studying|wearing|looking|testing|building|playing|sleeping|drinking|travelling|planning|trying|raining)\b/gi,
    fix: (m) => `${subj(m[1])} ${beFor(m[1])} ${m[2]}`,
    why: 'El presente continuo necesita el verbo to be: I am working, she is talking.',
  },
  {
    id: 'state-ing',
    tag: 'verbos-estado',
    re: /\b(I am|I'm|you are|you're|we are|we're|they are|they're|he is|he's|she is|she's) (liking|knowing|wanting|needing|understanding|loving|hating)\b/gi,
    fix: (m) => {
      const s = m[1].split(/[ ']/)[0];
      const base = STATE_BASE[m[2].toLowerCase()];
      return /^(he|she)$/i.test(s) ? `${s} ${thirdPerson(base)}` : `${subj(s)} ${base}`;
    },
    why: 'Verbos de estado como like, know, want, need o understand casi nunca van en -ing: I know, she likes.',
  },
  {
    id: 'ing-spelling',
    tag: 'ortografia-ing',
    re: new RegExp(`\\b(${Object.keys(ING_FIX).join('|')})\\b`, 'gi'),
    fix: (m) => ING_FIX[m[1].toLowerCase()],
    why: 'Ortografía de -ing: la e final se quita (write → writing) y en verbos cortos se dobla la consonante (run → running).',
  },
  {
    id: 'uncount-a',
    tag: 'contables',
    re: /\b(a|an) (bread|milk|money|information|advice|rice|sugar|butter|water|furniture)\b/gi,
    fix: (m) => `some ${m[2]}`,
    why: 'Es incontable: no lleva a/an. Se dice «some bread» o se usa un envase: a bottle of water, a piece of bread.',
  },
  {
    id: 'uncount-s',
    tag: 'contables',
    re: /\b(informations|advices|furnitures|homeworks|moneys)\b/gi,
    fix: (m) => m[1].slice(0, -1),
    why: 'Los incontables no tienen plural: information, advice, money…',
  },
  {
    id: 'much-plural',
    tag: 'much-many',
    re: /\bmuch (people|apples|eggs|friends|bottles|things|questions|bugs|books|cars|emails|meetings)\b/gi,
    fix: (m) => `many ${m[1]}`,
    why: '«much» es para incontables; con plurales contables se usa «many» (o «a lot of»): many people.',
  },
  {
    id: 'many-uncount',
    tag: 'much-many',
    re: /\bmany (money|water|milk|time|work|sugar|information|traffic|bread|rice)\b/gi,
    fix: (m) => `much ${m[1]}`,
    why: '«many» es para contables en plural; con incontables se usa «much» (o «a lot of»): much time.',
  },
  {
    id: 'some-negative',
    tag: 'some-any',
    re: /\b(isn't|aren't|don't|doesn't|didn't|not) (have )?some\b/gi,
    fix: (m) => `${m[1]} ${m[2] ?? ''}any`,
    why: 'En negativas se usa «any»: there isn’t any milk, I don’t have any time.',
  },
  {
    id: 'like-order',
    tag: 'pedir-comida',
    re: /\bI like (a|an|the|some) ([a-z]+),? please\b/gi,
    fix: (m) => m[0].replace(/^I like/i, "I'd like"),
    why: 'Para pedir algo se dice «I’d like…, please» (me gustaría). «I like» significa «me gusta» en general.',
  },
  {
    id: 'i-were',
    tag: 'was-were',
    re: /(?<!\bif\s)\b(I|he|she|it) were\b/gi,
    fix: (m) => `${subj(m[1])} was`,
    why: 'En pasado: I / he / she / it → was.',
  },
  {
    id: 'you-was',
    tag: 'was-were',
    re: /\b(you|we|they) was\b/gi,
    fix: (m) => `${m[1]} were`,
    why: 'En pasado: you / we / they → were.',
  },
  {
    id: 'yesterday-present',
    tag: 'was-were',
    re: /\byesterday,? (I|you|we|they|he|she|it) (am|is|are)\b/gi,
    fix: (m) => m[0].replace(/(am|is|are)$/i, (v) => (v.toLowerCase() === 'are' ? 'were' : 'was')),
    why: 'Si hablas de ayer, el verbo to be va en pasado: Yesterday I was tired.',
  },
  {
    id: 'born',
    tag: 'was-were',
    re: /\b(I|he|she|we|they|you) (am |is |are )?born\b/gi,
    fix: (m) => `${subj(m[1])} ${/^(we|they|you)$/i.test(m[1]) ? 'were' : 'was'} born`,
    why: '«nacer» en pasado se dice con to be: I was born in 1990.',
  },
  {
    id: 'didnt-be',
    tag: 'was-were',
    re: /\b(didn't|did not) (was|were)\b/gi,
    fix: (m) => `${m[2].toLowerCase() === 'was' ? 'wasn' : 'weren'}'t`,
    why: 'Con was / were no se usa «didn’t»: I wasn’t, they weren’t.',
  },
  {
    id: 'irregular-ed',
    tag: 'pasado-irregular',
    re: new RegExp(`\\b(${Object.keys(IRREGULAR_PAST).join('|')})\\b`, 'gi'),
    fix: (m) => IRREGULAR_PAST[m[1].toLowerCase()],
    why: 'Es un verbo irregular: go → went, buy → bought, eat → ate, see → saw…',
  },
  {
    id: 'ago-position',
    tag: 'expresiones-pasado',
    re: new RegExp(`\\bago (${NUM_WORDS}) (minute|hour|day|week|month|year)(s?)\\b`, 'gi'),
    fix: (m) => `${m[1]} ${m[2]}${m[3]} ago`,
    why: '«ago» va detrás del tiempo: two days ago (hace dos días).',
  },
  {
    id: 'in-last',
    tag: 'expresiones-pasado',
    re: /\b(in|on) last (night|week|month|year|weekend|summer|winter|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi,
    fix: (m) => `last ${m[2]}`,
    why: 'Con «last» no se pone preposición: last week, last Saturday.',
  },
  // mes 4
  {
    id: 'will-to',
    tag: 'will',
    re: /(\bwill|\bwon't|'ll) to ([a-z]+)\b/gi,
    fix: (m) => `${m[1]} ${m[2]}`,
    why: 'will / won’t + verbo en forma base, sin «to»: I will help, it won’t rain.',
  },
  {
    id: 'modal-s',
    tag: 'will',
    re: /(\bwill|\bwon't|'ll|\bshould|\bshouldn't|\bmust|\bwould) (goes|works|comes|has|does|is|rains|calls|helps|finishes|makes|takes|gets|lives|wants|needs|plays|studies|watches|sleeps|eats|drinks|starts|arrives)\b/gi,
    fix: (m) => `${m[1]} ${baseFromThird(m[2])}`,
    why: 'Después de will, should, must o would el verbo va en forma base, sin -s: she will go, he should rest.',
  },
  {
    id: 'than-that',
    tag: 'comparativos',
    re: /\b(bigger|smaller|cheaper|faster|slower|older|younger|taller|shorter|worse|easier|higher|longer|hotter|nicer|more (?:expensive|comfortable|interesting|modern|popular|beautiful|important|difficult)) that\b/gi,
    fix: (m) => `${m[1]} than`,
    why: 'Al comparar, «que» se dice than: bigger than, more expensive than.',
  },
  {
    id: 'most-short',
    tag: 'superlativos',
    re: /\bthe most (big|small|cheap|fast|slow|old|young|tall|short|high|long|good|bad|easy|nice|hot)\b/gi,
    fix: (m) => `the ${superlative(m[1])}`,
    why: 'Los adjetivos cortos forman el superlativo con -est: the biggest. Irregulares: the best, the worst.',
  },
  {
    id: 'irregular-comparative',
    tag: 'comparativos',
    re: /\b(gooder|badder|goodest|baddest)\b/gi,
    fix: (m) => ({ gooder: 'better', badder: 'worse', goodest: 'best', baddest: 'worst' })[m[1].toLowerCase()] ?? m[1],
    why: 'good y bad son irregulares: good → better → the best; bad → worse → the worst.',
  },
  {
    id: 'long-er',
    tag: 'comparativos',
    re: /\b(expensiver|interestinger|beautifuler|comfortabler|importanter|popularer|moderner|difficulter|dangerouser)\b/gi,
    fix: (m) => `more ${m[1].slice(0, -2).replace(/(v|bl)$/i, '$1e')}`,
    why: 'Los adjetivos largos forman el comparativo con more: more expensive, more comfortable.',
  },
  {
    id: 'enjoy-to',
    tag: 'gustos-ing',
    re: /\b(enjoy|enjoys|enjoyed|mind) to ([a-z]+)\b/gi,
    fix: (m) => `${m[1]} ${ingForm(m[2])}`,
    why: 'Después de enjoy y mind el verbo va en -ing: I enjoy cooking, I don’t mind waiting.',
  },
  {
    id: 'would-like-to',
    tag: 'would-like',
    re: /(\bwould like|'d like) (go|come|have|eat|drink|join|see|book|order|try|talk|speak|ask|be|know|visit|work|meet|buy|travel|learn|improve)\b/gi,
    fix: (m) => `${m[1]} to ${m[2]}`,
    why: 'would like + to + verbo: I’d like to go. (Con una cosa, sin to: I’d like a coffee.)',
  },
  {
    id: 'should-to',
    tag: 'should',
    re: /\b(should|shouldn't|must|mustn't) to ([a-z]+)\b/gi,
    fix: (m) => `${m[1]} ${m[2]}`,
    why: 'should y must van sin «to»: You should rest. (have to sí lleva to.)',
  },
  {
    id: 'shoulds',
    tag: 'should',
    re: /\b(he|she|it) (shoulds|musts|woulds|wills)\b/gi,
    fix: (m) => `${m[1]} ${m[2].slice(0, -1)}`,
    why: 'should, must, will y would nunca llevan -s: she should, he will.',
  },
  {
    id: 'she-have-to',
    tag: 'have-to',
    re: /\b(he|she|it) have to\b/gi,
    fix: (m) => `${m[1]} has to`,
    why: 'Con he / she / it: has to (She has to work).',
  },
  {
    id: 'more-er',
    tag: 'comparativos',
    re: /\bmore (big|small|cheap|easy|fast|slow|old|young|tall|short|high|long|hot|nice|good|bad|better|bigger|cheaper|easier|faster|worse)\b/gi,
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
  const map: Record<string, string> = { goes: 'go', has: 'have', studies: 'study', watches: 'watch', finishes: 'finish', does: 'do', is: 'be' };
  return map[s] ?? s.slice(0, -1);
}

function baseForm(v: string) {
  const map: Record<string, string> = {
    went: 'go', ate: 'eat', saw: 'see', had: 'have', did: 'do', was: 'be', were: 'be', made: 'make',
    came: 'come', took: 'take', got: 'get', bought: 'buy', worked: 'work', played: 'play', studied: 'study',
    left: 'leave', met: 'meet', sent: 'send', found: 'find', lost: 'lose', forgot: 'forget', wrote: 'write',
    visited: 'visit', walked: 'walk', stayed: 'stay', called: 'call', arrived: 'arrive', asked: 'ask', cooked: 'cook', watched: 'watch',
  };
  return map[v.toLowerCase()] ?? v;
}


function comparative(a: string) {
  const map: Record<string, string> = {
    big: 'bigger', small: 'smaller', cheap: 'cheaper', easy: 'easier', fast: 'faster', old: 'older',
    young: 'younger', tall: 'taller', short: 'shorter', good: 'better', bad: 'worse',
    slow: 'slower', high: 'higher', long: 'longer', hot: 'hotter', nice: 'nicer',
  };
  return map[a.toLowerCase()] ?? a;
}

function superlative(a: string) {
  const map: Record<string, string> = { good: 'best', bad: 'worst', big: 'biggest', hot: 'hottest', easy: 'easiest', nice: 'nicest' };
  return map[a.toLowerCase()] ?? a.toLowerCase() + 'est';
}

function ingForm(v: string) {
  const s = v.toLowerCase();
  if (/ing$/.test(s)) return s;
  if (/^(run|swim|get|stop|sit|shop|plan|put|cut|begin)$/.test(s)) return s + s.slice(-1) + 'ing';
  if (/ie$/.test(s)) return s.slice(0, -2) + 'ying';
  if (/[^e]e$/.test(s)) return s.slice(0, -1) + 'ing';
  return s + 'ing';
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
