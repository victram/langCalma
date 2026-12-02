// Examen de nivel: 40 preguntas de A1 a C2 (Marco Común Europeo de Referencia).
// Van de más fácil a más difícil. La respuesta correcta es siempre la primera opción
// en estos datos; la pantalla las baraja al mostrarlas.

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
export type Level = (typeof LEVELS)[number];

export interface PlacementQuestion {
  id: string;
  level: Level;
  /** Qué mide (se enseña al repasar los fallos). */
  skill: 'Gramática' | 'Vocabulario' | 'Lectura' | 'Comprensión auditiva';
  /** Frase con hueco («___») o pregunta. */
  prompt: string;
  /** Texto corto que leer antes de la pregunta. */
  text?: string;
  /** Se escucha en vez de leerse (si no hay voz instalada, se muestra el texto). */
  audio?: string;
  /** options[0] es la correcta. */
  options: [string, string, string, string];
  explain: string;
}

const q = (id: string, level: Level, skill: PlacementQuestion['skill'], prompt: string, options: PlacementQuestion['options'], explain: string, extra: Partial<PlacementQuestion> = {}): PlacementQuestion => ({
  id,
  level,
  skill,
  prompt,
  options,
  explain,
  ...extra,
});

export const PLACEMENT: PlacementQuestion[] = [
  // ---------- A1 ----------
  q('a1-1', 'A1', 'Gramática', '___ name is Laura.', ['My', 'I', 'Me', 'Mine'], '«My» (mi) va delante del nombre: my name, my house.'),
  q('a1-2', 'A1', 'Gramática', 'She ___ from Mexico.', ['is', 'are', 'am', 'be'], 'Con he/she/it, el verbo «to be» es «is».'),
  q('a1-3', 'A1', 'Gramática', 'There ___ two books on the table.', ['are', 'is', 'be', 'am'], 'En plural se dice «there are».'),
  q('a1-4', 'A1', 'Gramática', 'I ___ coffee every morning.', ['drink', 'drinks', 'drinking', 'am drink'], 'Presente simple con «I»: el verbo sin -s.'),
  q('a1-5', 'A1', 'Gramática', '___ you like pizza?', ['Do', 'Does', 'Are', 'Is'], 'Las preguntas en presente con «you» empiezan por «Do».'),
  q('a1-6', 'A1', 'Vocabulario', 'The opposite of «big» is…', ['small', 'tall', 'long', 'old'], '«Big» (grande) ↔ «small» (pequeño).'),
  q('a1-7', 'A1', 'Vocabulario', 'Monday, Tuesday, ___, Thursday.', ['Wednesday', 'Friday', 'Sunday', 'Saturday'], 'Los días de la semana: Monday, Tuesday, Wednesday, Thursday, Friday…'),

  // ---------- A2 ----------
  q('a2-1', 'A2', 'Gramática', 'Yesterday we ___ to the beach.', ['went', 'go', 'goed', 'have gone'], '«Go» es irregular: su pasado es «went». Con «yesterday» se usa el pasado simple.'),
  q('a2-2', 'A2', 'Gramática', 'This hotel is ___ than the other one.', ['cheaper', 'more cheap', 'cheapest', 'the cheaper'], 'Adjetivo corto + -er + than: cheaper than.'),
  q('a2-3', 'A2', 'Gramática', "I'm ___ to visit my grandmother next weekend.", ['going', 'will', 'go', 'gonna to'], 'Planes: am/is/are + going to + verbo.'),
  q('a2-4', 'A2', 'Gramática', 'How ___ milk do we need?', ['much', 'many', 'lot', 'few'], '«Milk» es incontable: how much.'),
  q('a2-5', 'A2', 'Gramática', 'She ___ TV when I called her.', ['was watching', 'is watching', 'watches', 'has watched'], 'Acción en curso interrumpida en el pasado: was/were + -ing.'),
  q('a2-6', 'A2', 'Gramática', "You ___ wear a helmet. It's the law.", ['have to', "don't have to", 'can', 'would'], 'Obligación: have to.'),
  q('a2-7', 'A2', 'Lectura', 'Why is Tom walking today?', ["The buses aren't running.", 'He wants some exercise.', 'He missed the bus.', 'He always walks to work.'], '«On strike» = en huelga: hoy no hay autobuses.', {
    text: "Tom usually takes the bus to work, but today he's walking because the bus drivers are on strike.",
  }),

  // ---------- B1 ----------
  q('b1-1', 'B1', 'Gramática', 'I ___ in Madrid since 2019.', ['have lived', 'live', 'am living', 'lived'], 'Con «since» (desde) y algo que sigue hasta hoy: present perfect.'),
  q('b1-2', 'B1', 'Gramática', 'If it rains tomorrow, we ___ at home.', ['will stay', 'would stay', 'stayed', 'stay will'], 'Primer condicional: if + presente, will + verbo.'),
  q('b1-3', 'B1', 'Gramática', 'This book ___ by millions of people.', ['has been read', 'has read', 'is reading', 'reads'], 'Pasiva: el libro no lee, lo leen. has been + participio.'),
  q('b1-4', 'B1', 'Gramática', "That's the man ___ car was stolen.", ['whose', 'who', 'which', 'whom'], '«Whose» = cuyo: el coche del hombre.'),
  q('b1-5', 'B1', 'Gramática', "I'm not used to ___ up so early.", ['getting', 'get', 'got', 'have got'], '«Be used to» (estar acostumbrado a) va seguido de -ing.'),
  q('b1-6', 'B1', 'Gramática', 'Could you tell me where ___?', ['the station is', 'is the station', 'the station', 'does the station be'], 'En una pregunta indirecta, el orden es el de una afirmación: where the station is.'),
  q('b1-7', 'B1', 'Lectura', 'Why is the speaker late?', ['The train was late and they missed the next one.', 'They overslept.', 'There was a lot of traffic.', 'They took the wrong train.'], '«Delayed» = con retraso; «missed my connection» = perdí el enlace.', {
    text: "Sorry I'm late. The train was delayed, so I missed my connection.",
  }),

  // ---------- B2 ----------
  q('b2-1', 'B2', 'Gramática', 'If I had known about the meeting, I ___ it.', ['would have attended', 'would attend', 'had attended', 'will have attended'], 'Tercer condicional (pasado que no ocurrió): if + had + participio, would have + participio.'),
  q('b2-2', 'B2', 'Gramática', 'By the time we arrived, the film ___.', ['had already started', 'has already started', 'already starts', 'is already starting'], 'Algo anterior a otro momento del pasado: past perfect (had + participio).'),
  q('b2-3', 'B2', 'Gramática', 'She suggested ___ a taxi.', ['taking', 'to take', 'take', 'us take to'], '«Suggest» va seguido de -ing (o de «that…»), nunca de «to».'),
  q('b2-4', 'B2', 'Gramática', 'I wish I ___ more time to travel.', ['had', 'have', 'would have', 'am having'], 'Deseo sobre el presente: wish + pasado.'),
  q('b2-5', 'B2', 'Gramática', '___ the bad weather, the match went ahead.', ['Despite', 'Although', 'However', 'Even'], '«Despite» + sustantivo; «although» necesita una frase con verbo.'),
  q('b2-6', 'B2', 'Vocabulario', 'The company had to ___ 200 workers because of the crisis.', ['lay off', 'put off', 'take off', 'set off'], '«Lay off» = despedir por falta de trabajo. «Put off» = aplazar.'),
  q('b2-7', 'B2', 'Lectura', "Why didn't the speaker call?", ['Their phone battery ran out.', "They didn't have the number.", 'They forgot.', 'They were in a meeting.'], '«My phone died» = se me apagó el móvil (sin batería). «I’d have called» = te habría llamado.', {
    text: "I'd have called you last night, but my phone died.",
  }),

  // ---------- C1 ----------
  q('c1-1', 'C1', 'Gramática', 'Not only ___ late, but he also forgot the tickets.', ['was he', 'he was', 'he has been', 'did he be'], 'Tras «not only» al principio, se invierte sujeto y verbo: not only was he…'),
  q('c1-2', 'C1', 'Gramática', '___ I to win the lottery, I would buy a house by the sea.', ['Were', 'Had', 'Should', 'Would'], 'Condicional formal con inversión: were I to… = if I were to…'),
  q('c1-3', 'C1', 'Vocabulario', "Her argument doesn't ___ water.", ['hold', 'keep', 'carry', 'take'], '«Not hold water» = no se sostiene, no es convincente.'),
  q('c1-4', 'C1', 'Gramática', "It's high time we ___ something about the noise.", ['did', 'do', 'will do', 'have done'], '«It’s (high) time» + pasado: ya va siendo hora de que hagamos…'),
  q('c1-5', 'C1', 'Vocabulario', 'The new policy has been met with ___ criticism.', ['widespread', 'widely', 'large', 'wide'], '«Widespread criticism» = críticas generalizadas.'),
  q('c1-6', 'C1', 'Lectura', 'What does «ostensibly» suggest here?', ['That the stated purpose may not be the real one.', 'That the proposal clearly saved money.', 'That the critics supported it.', 'That its real aim was obvious to everyone.'], '«Ostensibly» = en apariencia, supuestamente.', {
    text: 'Although the proposal was ostensibly about saving money, critics argued that its real aim was to centralize control.',
  }),

  // ---------- C2 ----------
  q('c2-1', 'C2', 'Gramática', 'Little ___ that his decision would change the company forever.', ['did he realize', 'he realized', 'had he realize', 'he did realize'], 'Tras «little» al principio (= en absoluto), inversión con auxiliar: little did he realize.'),
  q('c2-2', 'C2', 'Vocabulario', "The minister's remarks seemed ___ to provoke outrage.", ['calculated', 'counted', 'reckoned', 'figured'], '«Calculated to» = pensado a propósito para.'),
  q('c2-3', 'C2', 'Vocabulario', 'He was ___ to admit that he had been wrong.', ['loath', 'loathe', 'loathing', 'loathed'], '«Loath» (adjetivo) = reacio. «Loathe» (verbo) = detestar.'),
  q('c2-4', 'C2', 'Gramática', 'No sooner ___ the house than it started to pour.', ['had we left', 'we had left', 'we left', 'have we left'], '«No sooner» al principio + inversión con past perfect: no sooner had we left… than…'),
  q('c2-5', 'C2', 'Vocabulario', 'The evidence, ___ it is, does not support the claim.', ['such as', 'as such', 'so that', 'such that'], '«Such as it is» = por poco que sea, con lo escaso que es.'),
  q('c2-6', 'C2', 'Vocabulario', 'His speech was full of ___ remarks that alienated even his supporters.', ['disparaging', 'disparate', 'despairing', 'desperate'], '«Disparaging» = despectivo, que menosprecia.'),
];

/** Aciertos necesarios para dar un nivel por superado: el 60 % de sus preguntas, redondeando hacia arriba. */
export const passMark = (total: number) => Math.ceil(total * 0.6);

export interface LevelScore {
  level: Level;
  correct: number;
  total: number;
  passed: boolean;
}

export interface PlacementOutcome {
  /** Nivel alcanzado; null = todavía por debajo de A1. */
  level: Level | null;
  correct: number;
  total: number;
  byLevel: LevelScore[];
}

/**
 * Tu nivel es el más alto que superas sin saltarte ninguno de los anteriores:
 * acertar por suerte preguntas sueltas de niveles altos no te sube de nivel.
 */
export function scorePlacement(answers: Record<string, boolean>): PlacementOutcome {
  const byLevel = LEVELS.map((level): LevelScore => {
    const qs = PLACEMENT.filter((x) => x.level === level);
    const correct = qs.filter((x) => answers[x.id]).length;
    return { level, correct, total: qs.length, passed: correct >= passMark(qs.length) };
  });
  let level: Level | null = null;
  for (const s of byLevel) {
    if (!s.passed) break;
    level = s.level;
  }
  const correct = byLevel.reduce((a, s) => a + s.correct, 0);
  return { level, correct, total: PLACEMENT.length, byLevel };
}

/** Qué significa cada nivel, en palabras sencillas. */
export const LEVEL_INFO: Record<Level | 'pre', { name: string; can: string; next: string }> = {
  pre: {
    name: 'Principiante',
    can: 'Estás empezando: reconoces algunas palabras sueltas, pero todavía no puedes formar frases básicas.',
    next: 'Empieza el temario de Calma desde la semana 1: está pensado justo para ti.',
  },
  A1: {
    name: 'Acceso',
    can: 'Puedes presentarte, decir de dónde eres y usar frases muy básicas sobre ti y tu entorno si te hablan despacio.',
    next: 'El temario de Calma te lleva de A1 a A2: puedes empezar por el principio e ir rápido en las primeras semanas.',
  },
  A2: {
    name: 'Plataforma',
    can: 'Te defiendes en situaciones cotidianas: compras, rutinas, planes, contar lo que hiciste y describir personas y lugares.',
    next: 'Calma cubre A1–A2: te servirá para afianzar la base; las semanas 9–16 serán las más útiles para ti.',
  },
  B1: {
    name: 'Umbral',
    can: 'Te desenvuelves en la mayoría de situaciones de un viaje, hablas de experiencias y planes y entiendes lo esencial de temas conocidos.',
    next: 'El temario de Calma te quedará fácil; úsalo como repaso y practica sobre todo con el Contrarreloj, el dictado y la escritura.',
  },
  B2: {
    name: 'Avanzado',
    can: 'Hablas con fluidez y espontaneidad con nativos, entiendes textos complejos y argumentas a favor y en contra de una idea.',
    next: 'Ya estás por encima del temario de Calma. Lo que más te ayudará ahora es mucho inglés real: series, libros, pódcast y conversación.',
  },
  C1: {
    name: 'Dominio operativo eficaz',
    can: 'Usas el idioma con flexibilidad en el trabajo y los estudios, entiendes textos largos y exigentes y captas lo que se dice entre líneas.',
    next: 'Estás muy por encima del temario de Calma. Para pulir, busca registro formal, expresiones idiomáticas y conversación exigente.',
  },
  C2: {
    name: 'Maestría',
    can: 'Entiendes prácticamente todo lo que oyes y lees y te expresas con precisión y matices, como un hablante culto.',
    next: 'Nivel máximo de la escala: lo que queda es mantenerlo usándolo.',
  },
};
