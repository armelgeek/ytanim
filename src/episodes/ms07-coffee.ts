import {fvMonthly} from '../lib/finance';
import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #7 — « Le café à 4 € ». FORMAT : TRIO COMPARATIF (même habitude, trois choix), ouverture au café
// avec le coût annuel au-dessus de chacun. Pas de culpabilité : c'est un CHOIX. Times in BEATS (112 BPM).
//   Café 4 €, 22 jours ouvrés par mois.
//   Jo : 2 cafés/jour = 176 €/mois = 2 112 €/an.      300 - 176 = 124
//   Sam: 1 café/jour  =  88 €/mois = 1 056 €/an.      300 - 88  = 212
//   Max: 1 café le vendredi = 16 €/mois = 192 €/an.   300 - 16  = 284
//   88 €/mois placés 10 ans à 5 %/an = fvMonthly(88, 5 %, 120)

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const fr = (v: number) => v.toLocaleString('fr-FR').replace(/\s/g, ' ');
const amt = (v: number) => L(`$${v.toLocaleString('en-US')}`, `${fr(v)} €`, `${v.toLocaleString('es-ES')} €`);
const JO_YEAR = 2 * 4 * 22 * 12; // 2112
const SAM_YEAR = 4 * 22 * 12; // 1056
const MAX_YEAR = 4 * 4 * 12; // 192
const TEN_YEARS = Math.round(fvMonthly(88, 0.05, 120)); // 13665

export const spec: SeriesSpec = {
  id: 'ms07',
  n: 7,
  title: L('The $4 coffee', 'Le café à 4 €', 'El café de 4 €'),
  start: {jo: 300, sam: 300, max: 300},
  expect: {jo: 300 - 176, sam: 300 - 88, max: 300 - 16},
  hook: {
    set: 'cafe',
    poses: {jo: 'fist', sam: 'relaxed', max: 'crossArms'},
    faces: {jo: 'happy', sam: 'happy', max: 'smug'},
    line: L('A $4 COFFEE', 'UN CAFÉ À 4 €', 'UN CAFÉ DE 4 €'),
    label: L('PER YEAR:', 'PAR AN :', 'AL AÑO:'),
    question: L('How much does it {really} cost?', 'Ça coûte combien, {vraiment} ?', '¿Cuánto cuesta {de verdad}?'),
    tags: {
      jo: {label: L('2 a day', '2 par jour', '2 al día'), amount: JO_YEAR},
      sam: {label: L('1 a day', '1 par jour', '1 al día'), amount: SAM_YEAR},
      max: {label: L('Fridays', 'Le vendredi', 'Los viernes'), amount: MAX_YEAR},
    },
  },
  scenes: [
    // ---------------------------------------------------------------- the morning queue (cafe, trio + barista)
    {
      beats: 20,
      set: 'cafe',
      cast: ['jo', 'max', 'sam'],
      label: L('MONDAY, 8 AM', 'LUNDI, 8 H', 'LUNES, 8:00'),
      wallets: false,
      poses: {jo: 'relaxed', max: 'crossArms', sam: 'relaxed'},
      faces: {jo: 'tired', max: 'smug', sam: 'tired'},
      guest: {in: 0.2},
      events: [
        {at: 0.2, who: 'sam', x: 730},
        {at: 0, who: 'max', facing: -1},
        {at: 1.6, who: 'jo', pose: 'handUp', face: 'happy', say: L('Two large lattes!', 'Deux grands lattes !', '¡Dos lattes grandes!')},
        {at: 5.2, who: 'sam', pose: 'handUp', face: 'happy', say: L('Just one. It’s nothing.', 'Moi, un seul. C’est rien.', 'Yo, solo uno. No es nada.')},
        {at: 9.4, who: 'guest', pose: 'shrug', face: 'neutral', say: L('And you, Max?', 'Et vous, Max ?', '¿Y usted, Max?')},
        {at: 12.8, who: 'max', pose: 'phone', hold: 'phone', say: L('Thermos. Coffee is on Friday.', 'Thermos. Le café, c’est le vendredi.', 'Termo. El café es el viernes.')},
        {at: 17.0, who: 'jo', pose: 'shrug', face: 'shock'},
        {at: 17.0, who: 'sam', pose: 'shrug', face: 'shock'},
      ],
    },
    // ---------------------------------------------------------------- Jo: 2 a day (cafe)
    {
      beats: 18,
      set: 'cafe',
      cast: ['jo'],
      itemStyle: 'spree',
      day: 1,
      poses: {jo: 'fist'},
      faces: {jo: 'happy'},
      items: [
        {at: 2.4, icon: 'coffee', label: L('Morning coffee ×22', 'Café du matin ×22', 'Café mañana ×22'), price: 88, side: 1, day: 22},
        {at: 5.4, icon: 'coffee', label: L('Afternoon coffee ×22', 'Café de l’aprèm ×22', 'Café tarde ×22'), price: 88, side: -1, day: 22},
      ],
      events: [
        {at: 0.2, who: 'jo', act: 'dance', actLen: 2, say: L('Coffee is life!', 'Le café, c’est la vie !', '¡El café es vida!')},
        {at: 8.4, who: 'jo', pose: 'thumbsUp', face: 'smug', say: L('It’s only $4…', 'C’est que 4 €…', 'Son solo 4 €…')},
        {at: 12.0, who: 'jo', pose: 'shock', face: 'shock', act: 'pop'},
      ],
      stamps: [{at: 12.0, text: L('$176/MONTH', '176 €/MOIS', '176 €/MES'), size: 96, shake: true}],
      captions: [{at: 12.2, len: 5.8, hl: C.red, text: L(`2 coffees a day = {$${JO_YEAR.toLocaleString('en-US')} a year}.`, `2 cafés par jour = {${fr(JO_YEAR)} € par an}.`, `2 cafés al día = {${JO_YEAR.toLocaleString('es-ES')} € al año}.`)}],
    },
    // ---------------------------------------------------------------- Sam: "it's nothing" (office)
    {
      beats: 19,
      set: 'office',
      cast: ['sam'],
      itemStyle: 'leak',
      day: 1,
      poses: {sam: 'relaxed'},
      faces: {sam: 'happy'},
      items: [
        {at: 2.6, icon: 'coffee', label: L('Week 1', 'Semaine 1', 'Semana 1'), price: 20, day: 5},
        {at: 4.2, icon: 'coffee', label: L('Week 2', 'Semaine 2', 'Semana 2'), price: 24, day: 12},
        {at: 5.8, icon: 'coffee', label: L('Week 3', 'Semaine 3', 'Semana 3'), price: 20, day: 19},
        {at: 7.4, icon: 'coffee', label: L('Week 4', 'Semaine 4', 'Semana 4'), price: 24, day: 26},
      ],
      events: [
        {at: 0.2, who: 'sam', act: 'nod', say: L('One coffee? That’s nothing.', 'Un café ? C’est rien.', '¿Un café? No es nada.')},
        {at: 9.4, who: 'sam', pose: 'think', face: 'neutral', say: L('$88 a month… that’s nothing?', '88 € par mois… c’est rien ?', '88 € al mes… ¿no es nada?')},
        {at: 13.4, who: 'sam', pose: 'handsOnHead', face: 'shock', act: 'tremble'},
      ],
      captions: [{at: 13.4, len: 3.6, hl: C.red, text: L(`1 coffee a day = {$${SAM_YEAR.toLocaleString('en-US')} a year}.`, `1 café par jour = {${fr(SAM_YEAR)} € par an}.`, `1 café al día = {${SAM_YEAR.toLocaleString('es-ES')} € al año}.`)}],
    },
    // ---------------------------------------------------------------- Max: thermos + Friday coffee (kitchen)
    {
      beats: 18,
      set: 'kitchen',
      cast: ['max'],
      itemStyle: 'quick',
      day: 1,
      poses: {max: 'relaxed'},
      faces: {max: 'happy'},
      items: [
        {at: 5.0, icon: 'coffee', label: L('Friday coffee', 'Café du vendredi', 'Café del viernes'), price: 4, side: 1, day: 5},
        {at: 6.4, icon: 'coffee', label: L('Friday coffee', 'Café du vendredi', 'Café del viernes'), price: 4, side: -1, day: 12},
        {at: 7.8, icon: 'coffee', label: L('Friday coffee', 'Café du vendredi', 'Café del viernes'), price: 4, side: 1, day: 19},
        {at: 9.2, icon: 'coffee', label: L('Friday coffee', 'Café du vendredi', 'Café del viernes'), price: 4, side: -1, day: 26},
      ],
      events: [
        {at: 0.2, who: 'max', pose: 'handUp', say: L('Coffee from home, in a thermos.', 'Café maison, dans un thermos.', 'Café de casa, en un termo.')},
        {at: 10.8, who: 'max', pose: 'fist', act: 'dance', actLen: 1.6, say: L('And Friday: my treat!', 'Et le vendredi : mon plaisir !', 'Y el viernes: ¡mi capricho!')},
        {at: 15.0, who: 'max', pose: 'crossArms', face: 'smug', act: 'nod'},
      ],
      stamps: [{at: 11.0, until: 15.0, text: L('$16/MONTH', '16 €/MOIS', '16 €/MES'), x: 780, y: 1265, size: 52, rot: -8, color: C.gold}],
    },
    // ---------------------------------------------------------------- the lesson
    {
      beats: 24,
      set: 'stage',
      cast: ['max'],
      pattern: 'rings',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE $4 COFFEE', 'LE CAFÉ À 4 €', 'EL CAFÉ DE 4 €'),
      subtitle: L('PER YEAR', 'PAR AN', 'AL AÑO'),
      cards: [
        {at: 1, who: 'jo', text: L('2 coffees, every work day', '2 cafés, chaque jour ouvré', '2 cafés, cada día laborable'), result: amt(JO_YEAR), good: false},
        {at: 3.6, who: 'sam', text: L('1 coffee, every work day', '1 café, chaque jour ouvré', '1 café, cada día laborable'), result: amt(SAM_YEAR), good: false},
        {at: 6.2, who: 'max', text: L('1 coffee, every Friday', '1 café, chaque vendredi', '1 café, cada viernes'), result: amt(MAX_YEAR), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 15.0, who: 'max', pose: 'fist', act: 'jump', amount: 0.5},
      ],
      captions: [{at: 9.0, len: 6, text: L('No guilt: coffee is fine. {Just choose it.}', 'Pas de culpabilité : le café, c’est OK. {Choisis-le.}', 'Sin culpa: el café está bien. {Elígelo.}')}],
      reveal: {at: 15.0, label: L('$88/MONTH, 10 YEARS AT 5%', '88 €/MOIS, 10 ANS À 5 %', '88 €/MES, 10 AÑOS AL 5 %'), value: TEN_YEARS, suffix: L('', '', '')},
    },
    // ---------------------------------------------------------------- punchline (cafe, Friday)
    {
      beats: 17,
      set: 'cafe',
      cast: ['jo', 'max', 'sam'],
      label: L('FRIDAY', 'VENDREDI', 'VIERNES'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'relaxed', max: 'relaxed', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'happy', sam: 'neutral'},
      guest: {in: 0.2},
      events: [
        {at: 0.2, who: 'sam', x: 730},
        {at: 0, who: 'max', facing: -1},
        {at: 1.6, who: 'max', pose: 'handUp', say: L('One coffee, please!', 'Un café, s’il vous plaît !', '¡Un café, por favor!')},
        {at: 5.2, who: 'jo', pose: 'thumbsUp', face: 'smug', say: L('And 5 for me: for next week.', 'Et 5 pour moi : pour la semaine.', 'Y 5 para mí: para la semana.')},
        {at: 9.6, who: 'guest', pose: 'shrug', face: 'tired', say: L('…They’ll be cold.', '… Ils seront froids.', '… Estarán fríos.')},
        {at: 11.0, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 11.0, who: 'sam', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 13.8, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('“I deserve it”', '« Je le mérite »', '«Me lo merezco»'),
  cta: {
    question: L('Thermos or coffee shop?', 'Team thermos ou team café ?', '¿Termo o cafetería?'),
    prompt: L('Write THERMOS or COFFEE!', 'Écris THERMOS ou CAFÉ !', '¡Escribe TERMO o CAFÉ!'),
  },
  disclaimer: L(
    'Example: $4 coffee, 22 work days/month, 5%/yr not guaranteed.\nNot financial advice.',
    'Exemple : café à 4 €, 22 jours/mois, 5 %/an non garanti.\nPas un conseil financier.',
    'Ejemplo: café de 4 €, 22 días/mes, 5 %/año no garantizado.\nNo es consejo financiero.',
  ),
  post: {
    title: L(`The $4 coffee: $${JO_YEAR.toLocaleString('en-US')} a year`, `Le café à 4 € : ${fr(JO_YEAR)} € par an`, `El café de 4 €: ${JO_YEAR.toLocaleString('es-ES')} € al año`),
    caption: L(
      `2 coffees a day = $${JO_YEAR.toLocaleString('en-US')}/year. 1 a day = $${SAM_YEAR.toLocaleString('en-US')}. Max: a thermos + Friday coffee = $${MAX_YEAR}. No guilt, just choose. Thermos or coffee shop? 👇`,
      `2 cafés par jour = ${fr(JO_YEAR)} €/an. 1 par jour = ${fr(SAM_YEAR)} €. Max : thermos + café du vendredi = ${MAX_YEAR} €. Pas de culpabilité, juste un choix. Team thermos ou team café ? 👇`,
      `2 cafés al día = ${JO_YEAR.toLocaleString('es-ES')} €/año. 1 al día = ${SAM_YEAR.toLocaleString('es-ES')} €. Max: termo + café del viernes = ${MAX_YEAR} €. Sin culpa, solo elegir. ¿Termo o cafetería? 👇`,
    ),
    hashtags: L(
      '#coffee #money #budget #savings #personalfinance #animation #budgetbattle',
      '#café #argent #budget #épargne #financespersonnelles #animation #budgetbattle',
      '#café #dinero #presupuesto #ahorro #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms07 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
