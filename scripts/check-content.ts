// Validación del contenido y del corrector: `npm test`.
// Comprueba que cada ejercicio tiene solución válida y que la corrección se
// comporta como se espera con respuestas típicas de alumnos.
import { ALL_LESSONS, WEEKS } from '../src/content/curriculum';
import { TAGS } from '../src/content/tags';
import { checkAnswer, normalize } from '../src/lib/answer';
import { checkWriting } from '../src/lib/writingRules';
import type { Exercise, StepWithVariants } from '../src/types';

let fails = 0;
let checks = 0;
const fail = (msg: string) => {
  fails++;
  console.error('✗ ' + msg);
};
const ok = (cond: unknown, msg: string) => {
  checks++;
  if (!cond) fail(msg);
};

// ---------- contenido ----------
const ids = new Set<string>();
for (const w of WEEKS) {
  if (w.lessons.length) ok(w.lessons.length === 5, `Semana ${w.number}: debe tener 5 sesiones`);
}
for (const l of ALL_LESSONS) {
  ok(l.id === `w${String(l.week).padStart(2, '0')}d${l.day}`, `${l.id}: id no coincide con semana/día`);
  const sections = l.steps.map((s) => s.section);
  const order = ['repaso', 'explicacion', 'escucha', 'aplicacion'];
  ok(
    sections.every((s, i) => i === 0 || order.indexOf(s) >= order.indexOf(sections[i - 1])),
    `${l.id}: las secciones deben ir en orden repaso → explicación → escucha → aplicación`,
  );
  if (!l.quiz) {
    ok(l.newWords.length >= 4 && l.newWords.length <= 6, `${l.id}: unas 5 palabras nuevas (tiene ${l.newWords.length})`);
    ok(l.steps.some((s) => s.kind === 'speak'), `${l.id}: falta práctica oral`);
    ok(l.steps.some((s) => s.kind === 'dictation' || (s.kind === 'choice' && s.hideText)), `${l.id}: falta comprensión auditiva`);
    ok(l.steps.some((s) => s.kind === 'write'), `${l.id}: falta escritura`);
  }
  for (const s of l.steps as StepWithVariants[]) {
    if (s.kind === 'explain' || s.kind === 'vocab') continue;
    const ex = s as Exercise;
    ok(!ids.has(ex.id), `${l.id}: id repetido ${ex.id}`);
    ids.add(ex.id);
    for (const v of [ex, ...(s.variants ?? [])]) {
      ok(v.id === ex.id, `${ex.id}: las variantes deben compartir id`);
      ok(TAGS[v.tag], `${v.id}: etiqueta desconocida «${v.tag}»`);
      validate(v);
    }
  }
}

function validate(ex: Exercise) {
  switch (ex.kind) {
    case 'choice':
      ok(ex.answer >= 0 && ex.answer < ex.options.length, `${ex.id}: answer fuera de rango`);
      ok(new Set(ex.options).size === ex.options.length, `${ex.id}: opciones repetidas`);
      if (ex.why) ok(ex.why.length === ex.options.length && ex.why[ex.answer] == null, `${ex.id}: «why» mal alineado`);
      if (ex.hideText) ok(ex.audio, `${ex.id}: hideText sin audio`);
      break;
    case 'write':
    case 'dictation':
      ok(ex.accept.length > 0, `${ex.id}: sin respuestas aceptadas`);
      for (const a of ex.accept) ok(checkAnswer(a, ex.accept, ex.hints).verdict === 'correct', `${ex.id}: «${a}» no se acepta a sí misma`);
      for (const h of ex.hints ?? []) {
        let valid = true;
        try {
          new RegExp(h.pattern);
        } catch {
          valid = false;
        }
        ok(valid, `${ex.id}: patrón inválido ${h.pattern}`);
        // Una pista nunca debe dispararse con una respuesta correcta.
        for (const a of ex.accept) ok(!new RegExp(h.pattern).test(normalize(a, false)), `${ex.id}: la pista «${h.pattern}» salta con la respuesta correcta «${a}»`);
      }
      break;
    case 'order': {
      const tiles = ex.tiles.map((t) => normalize(t, false));
      for (const a of ex.accept) {
        const words = normalize(a, false).split(' ');
        const pool = [...tiles];
        const possible = words.every((w) => {
          const i = pool.indexOf(w);
          if (i < 0) return false;
          pool.splice(i, 1);
          return true;
        });
        ok(possible, `${ex.id}: «${a}» no se puede formar con las fichas`);
      }
      break;
    }
    case 'match':
      ok(ex.pairs.length >= 3, `${ex.id}: pocas parejas`);
      ok(new Set(ex.pairs.map((p) => p[1])).size === ex.pairs.length, `${ex.id}: parejas derechas repetidas`);
      break;
    case 'speak':
      ok(ex.text.length > 0, `${ex.id}: sin texto`);
      break;
  }
}

// ---------- corrector de respuestas ----------
const A = (user: string, accept: string[]) => checkAnswer(user, accept).verdict;
ok(A("i'm tired", ["I'm tired."]) === 'correct', 'minúsculas y sin punto');
ok(A('I am tired', ["I'm tired."]) === 'correct', 'contracción expandida');
ok(A('I’m tired!', ["I'm tired."]) === 'correct', 'apóstrofo tipográfico');
ok(A("I'm tird", ["I'm tired."]) === 'typo', 'errata de una letra');
ok(A("You're tired", ["I'm tired."]) === 'wrong', 'sujeto distinto');
ok(A('Garcia', ['García']) === 'correct', 'tildes');
ok(A('I tired', ["I'm tired."]) === 'wrong', 'falta verbo no es errata');
ok(checkAnswer('i am tired', ["I'm tired."]).notes.some((n) => n.includes('mayúscula')), 'avisa de la i minúscula');

// ---------- corrector de escritura ----------
const W = (t: string) => checkWriting(t).map((i) => i.fix);
ok(W('I have 30 years.').includes('I am 30 years old'), 'edad con have');
ok(W("I'm developer.").includes("I'm a developer"), 'artículo con profesión');
ok(W('She is engineer.').includes('She is an engineer'), 'an con vocal');
ok(W('She work in Madrid.').includes('She works'), 'tercera persona');
ok(W('Does she work here?').length === 0, 'sin falso positivo en preguntas con does');
ok(W('I am agree.').includes('I agree'), 'I am agree');
ok(W('See you in Monday.').includes('on Monday'), 'in Monday');
ok(W('Yesterday i was tired.').includes('I'), 'i minúscula');
ok(W('Is very good.').includes('It is very good'), 'sujeto obligatorio');
ok(W('Is it good?').length === 0, 'pregunta correcta sin errores');
ok(W("Hello! My name is Víctor. I'm 30 years old. I'm a developer from Spain.").length === 0, 'texto correcto sin errores');
ok(W("I didn't went to work.").includes("didn't go"), 'did + forma base');
ok(W('and i have 30 years').includes('I am 30 years old'), 'edad con i minúscula mantiene I');

ok(W('I have a car red.').includes('a red car'), 'adjetivo detrás del nombre');
ok(W('It is a car old.').includes('an old car'), 'adjetivo detrás + an');
ok(W('two reds cars').includes('red cars'), 'adjetivo en plural');
ok(W('My childs are here.').includes('children'), 'plural irregular');
ok(W('The my house is big.').includes('My'), 'the + posesivo');
ok(W('It is an book.').includes('a book'), 'an + consonante');
ok(W('She has long hairs.').includes('long hair'), 'hair incontable');
ok(W('She has the eyes blue.').includes('has blue eyes'), 'has the eyes blue');
ok(W('I have a red car and two small dogs. My sister has long hair.').length === 0, 'descripción correcta sin errores');

// mes 2
ok(W('Do she work here?').includes('Does she'), 'Do she → Does she');
ok(W('I need to do it now.').length === 0, '«to do it» no es error');
ok(W("She doesn't works on Mondays.").includes("doesn't work"), "doesn't + -s");
ok(W('Does your sister lives in London?').includes('Does your sister live'), 'does + sujeto largo + -s');
ok(W('Are you work here?').includes('Do you work'), 'Are you work');
ok(W('I am work in Madrid.').includes('I work'), 'I am work');
ok(W('She is work in a bank.').includes('She works'), 'she is work');
ok(W('There is two banks.').includes('There are two'), 'there is + plural');
ok(W('There are a park.').includes('There is a'), 'there are + singular');
ok(W('There are a lot of shops.').length === 0, 'there are a lot of es correcto');
ok(W('She can to swim.').includes('can swim'), 'can to');
ok(W('He cans dance.').includes('He can'), 'cans');
ok(W('I study on the morning.').includes('in the morning'), 'on the morning');
ok(W("The meeting is in 9 o'clock.").includes("at 9 o'clock"), 'in + hora');
ok(W('I go always to the gym.').includes('I always go'), 'posición de always');
ok(W("I'm always tired.").length === 0, 'always tras to be es correcto');
ok(
  W("I usually get up at seven. She doesn't drive. Do you work from home? There are two parks near my house and there's a bank. I can swim. What does she do?").length === 0,
  'texto correcto del mes 2 sin errores',
);

// mes 3
ok(W('I working now.').includes('I am working'), 'falta to be en continuo');
ok(W('She talking on the phone.').includes('She is talking'), 'she + -ing sin is');
ok(W('Are you working today?').length === 0, 'Are you working es correcto');
ok(W("I'm knowing the answer.").includes('I know'), 'verbo de estado en -ing');
ok(W("She's liking her job.").includes('She likes'), 'she is liking');
ok(W('I am writeing an email.').includes('writing'), 'ortografía -ing');
ok(W('I need a bread.').includes('some bread'), 'a + incontable');
ok(W('I need informations.').includes('information'), 'incontable en plural');
ok(W('There are much people.').includes('many people'), 'much people');
ok(W("I don't have many time.").includes('much time'), 'many time');
ok(W("There isn't some milk.").includes("isn't any"), 'some en negativa');
ok(W('I like a coffee, please.').some((f) => f.startsWith("I'd like")), 'I like a coffee please');
ok(W('I were tired yesterday.').includes('I was'), 'I were');
ok(W('If I were you, I would go.').length === 0, 'if I were es correcto');
ok(W('They was at home.').includes('They were'), 'they was');
ok(W('Yesterday I am at home.').includes('Yesterday I was'), 'yesterday + presente');
ok(W('I born in 1990.').includes('I was born'), 'I born');
ok(W("I didn't was there.").includes("wasn't"), "didn't was");
ok(W('I goed to the beach.').includes('went'), 'goed');
ok(W('We buyed a car.').includes('bought'), 'buyed');
ok(W("She didn't came.").includes("didn't come"), "didn't came");
ok(W('I was in Paris ago two years.').includes('two years ago'), 'ago delante');
ok(W('We went to Rome in last summer.').includes('last summer'), 'in last summer');
ok(
  W("Last weekend was great. I went to the market and bought some fish. There wasn't any bread. We were very tired, so we didn't go out. Are you working today? I'd like a coffee, please.").length === 0,
  'texto correcto del mes 3 sin errores',
);

console.log(`\n${checks} comprobaciones · ${ALL_LESSONS.length} sesiones · ${ids.size} ejercicios`);
if (fails) {
  console.error(`${fails} fallos`);
  (globalThis as { process?: { exit: (c: number) => void } }).process?.exit(1);
}
console.log('Todo correcto ✓');
