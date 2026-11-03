import {fvMonthly} from '../lib/finance';
import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #5 — « L'augmentation ». FORMAT : DUEL Jo contre Max, scène par scène, ouverture à froid au
// bureau (pas de rembobinage), puis « 1 an plus tard » face à face. Times in BEATS (112 BPM).
// +200 €/mois pour les deux. Départ : 300 € chacun.
//   Jo : forfait 30 + salle 40 + leasing 250 = +320 €/mois -> 300 + 200 - 320 = 180 ; sur 1 an : -120 × 12 = -1 440 €
//   Max: 100 €/mois placés (auto) + 100 € de plaisir -> 300 + 200 - 100 = 400 ; 1 an à 5 % : fvMonthly(100, 5 %, 12)
//   5 ans : fvMonthly(100, 5 %, 60)

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const RAISE = 200;
const JO_NEW = [30, 40, 250];
const JO_EXTRA = JO_NEW.reduce((a, b) => a + b, 0); // 320
const JO_YEAR = (RAISE - JO_EXTRA) * 12; // -1440
const MAX_YEAR = Math.round(fvMonthly(100, 0.05, 12)); // 1228
const FIVE_YEARS = Math.round(fvMonthly(100, 0.05, 60)); // 6801
const fr = (v: number) => v.toLocaleString('fr-FR').replace(/\s/g, ' ');
const amt = (v: number, sign = '') => L(`${sign}$${Math.abs(v).toLocaleString('en-US')}`, `${sign}${fr(Math.abs(v))} €`, `${sign}${Math.abs(v).toLocaleString('es-ES')} €`);

export const spec: SeriesSpec = {
  id: 'ms05',
  n: 5,
  title: L('The raise', 'L’augmentation', 'El aumento'),
  start: {jo: 300, sam: 300, max: 300},
  expect: {jo: 300 + RAISE - JO_EXTRA, sam: 300, max: 300 + RAISE - 100},
  hook: {
    set: 'office',
    cast: ['jo', 'max'],
    style: 'cold',
    poses: {jo: 'fist', max: 'thumbsUp'},
    faces: {jo: 'happy', max: 'smug'},
    line: L('+$200 A MONTH!', '+200 € PAR MOIS !', '¡+200 € AL MES!'),
    label: L('SAME RAISE', 'MÊME AUGMENTATION', 'MISMO AUMENTO'),
    question: L('Who will {really} benefit?', 'Qui va {vraiment} en profiter ?', '¿Quién lo va a {aprovechar} de verdad?'),
  },
  scenes: [
    // ---------------------------------------------------------------- the announcement (office, duo + boss)
    {
      beats: 24,
      set: 'office',
      cast: ['jo', 'max'],
      wallets: 2.2,
      poses: {jo: 'relaxed', max: 'relaxed'},
      faces: {jo: 'happy', max: 'neutral'},
      guest: {in: 0.2, out: 12.0},
      events: [
        {at: 0.2, who: 'max', facing: 1},
        {at: 1.6, who: 'guest', pose: 'handUp', face: 'happy', say: L('+$200 a month for you two!', '+200 € par mois pour vous deux !', '¡+200 € al mes para los dos!')},
        {at: 2.6, who: 'jo', money: RAISE, pose: 'fist', face: 'happy', act: 'jump'},
        {at: 3.0, who: 'max', money: RAISE, pose: 'thumbsUp', face: 'smug', act: 'nod'},
        {at: 7.2, who: 'jo', act: 'dance', actLen: 2.4, say: L('New car!', 'Nouvelle voiture !', '¡Coche nuevo!')},
        {at: 10.8, who: 'max', facing: -1, say: L('I’m investing half.', 'Moi, j’en place la moitié.', 'Yo invierto la mitad.')},
        {at: 15.4, who: 'jo', pose: 'shrug', face: 'shock', say: L('HALF?! Are you kidding?', 'La moitié ?! Tu rigoles ?', '¿¡La mitad!? ¿Es broma?')},
        {at: 19.0, who: 'max', pose: 'crossArms', face: 'smug', act: 'nod'},
      ],
      captions: [{at: 19.0, len: 5, text: L('Same raise. {Two choices.}', 'Même augmentation. {Deux choix.}', 'Mismo aumento. {Dos decisiones.}')}],
    },
    // ---------------------------------------------------------------- Jo: lifestyle upgrade (street)
    {
      beats: 18,
      set: 'street',
      cast: ['jo'],
      itemStyle: 'spree',
      day: 1,
      dayLabel: L('MONTH', 'MOIS', 'MES'),
      poses: {jo: 'fist'},
      faces: {jo: 'happy'},
      items: [
        {at: 2.4, icon: 'phone', label: L('Premium plan', 'Forfait premium', 'Tarifa premium'), price: JO_NEW[0], side: 1},
        {at: 4.4, icon: 'shoe', label: L('Fancy gym', 'Salle de sport', 'Gimnasio top'), price: JO_NEW[1], side: -1},
        {at: 6.6, icon: 'car', label: L('Car lease', 'Leasing voiture', 'Renting coche'), price: JO_NEW[2], side: 1},
      ],
      events: [
        {at: 0, who: 'jo', act: 'dance', actLen: 2, say: L('+$200? Treat yourself!', '+200 € ? Je me fais plaisir !', '¿+200 €? ¡Me doy un capricho!')},
        {at: 8.4, who: 'jo', pose: 'proud', face: 'smug', say: L('I deserve it!', 'Je le mérite !', '¡Me lo merezco!')},
        {at: 11.4, who: 'jo', pose: 'shock', face: 'shock', act: 'tremble', actLen: 1.4, facing: 1},
        {at: 14.2, who: 'jo', pose: 'kneel', face: 'sad', act: 'pop', sfx: 'trombone'},
      ],
      stamps: [{at: 11.4, text: L('-$120/MONTH', '-120 €/MOIS', '-120 €/MES'), size: 96, shake: true, stop: true}],
      captions: [{at: 11.6, len: 6.4, hl: C.red, text: L(`Salary {+$${RAISE}}. Spending {+$${JO_EXTRA}}.`, `Salaire {+${RAISE} €}. Dépenses {+${JO_EXTRA} €}.`, `Sueldo {+${RAISE} €}. Gastos {+${JO_EXTRA} €}.`)}],
    },
    // ---------------------------------------------------------------- Max: half invested, automatically (bank)
    {
      beats: 16,
      set: 'bank',
      cast: ['max'],
      day: 1,
      dayLabel: L('MONTH', 'MOIS', 'MES'),
      poses: {max: 'relaxed'},
      jars: [{label: L('INVESTED', 'PLACEMENT', 'INVERSIÓN'), budget: 100, start: 0, color: C.green, account: true}],
      transfers: [{at: 2.4, jar: 0, amount: 100}],
      events: [
        {at: 0.2, who: 'max', pose: 'handUp', face: 'happy', say: L('+$200? I split it.', '+200 € ? Je coupe en deux.', '¿+200 €? Lo parto en dos.')},
        {at: 2.4, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 4.8, who: 'max', pose: 'thumbsUp', face: 'happy', say: L('$100 invested every month.', '100 € placés chaque mois.', '100 € invertidos cada mes.')},
        {at: 9.2, who: 'max', pose: 'fist', face: 'happy', act: 'dance', actLen: 1.8, say: L('And $100 to enjoy.', 'Et 100 € pour me faire plaisir.', 'Y 100 € para disfrutar.')},
        {at: 14.2, who: 'max', pose: 'crossArms', face: 'smug', act: 'nod'},
      ],
      stamps: [{at: 3.0, until: 7.4, text: L('AUTOMATIC', 'AUTOMATIQUE', 'AUTOMÁTICO'), x: 770, y: 470, size: 46, rot: -12, color: C.gold}],
    },
    // ---------------------------------------------------------------- face to face, one year later (split stage)
    {
      beats: 22,
      set: 'stage',
      cast: ['jo', 'max'],
      color: 'max',
      split: 'jo',
      pattern: 'grid',
      wallets: false,
      poses: {jo: 'sad', max: 'crossArms'},
      faces: {jo: 'sad', max: 'smug'},
      title: L('ONE YEAR LATER', '1 AN PLUS TARD', '1 AÑO DESPUÉS'),
      subtitle: L('SAME RAISE', 'MÊME AUGMENTATION', 'MISMO AUMENTO'),
      cards: [
        {at: 1, who: 'jo', text: L(`+$${JO_EXTRA} of spending, every month`, `+${JO_EXTRA} € de dépenses, chaque mois`, `+${JO_EXTRA} € de gastos, cada mes`), result: amt(JO_YEAR, '-'), good: false},
        {at: 4.4, who: 'max', text: L('$100 invested, every month (5%)', '100 € placés, chaque mois (5 %)', '100 € invertidos, cada mes (5 %)'), result: amt(MAX_YEAR, '+'), good: true},
      ],
      events: [
        {at: 1, who: 'jo', act: 'tremble', actLen: 1.6},
        {at: 4.4, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 10.6, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.6},
        {at: 10.6, who: 'jo', pose: 'handsOnHead', face: 'shock', act: 'pop'},
      ],
      reveal: {at: 10.6, label: L('AND IN 5 YEARS?', 'ET DANS 5 ANS ?', '¿Y EN 5 AÑOS?'), value: FIVE_YEARS, suffix: L(' at 5%', ' à 5 %', ' al 5 %')},
      captions: [{at: 14.0, len: 8, text: L('Rule: {half of every raise} goes to savings.', 'Règle : {la moitié de chaque augmentation} va à l’épargne.', 'Regla: {la mitad de cada aumento} va al ahorro.')}],
    },
    // ---------------------------------------------------------------- punchline (office, with Sam)
    {
      beats: 19,
      set: 'office',
      cast: ['jo', 'max', 'sam'],
      label: L('ANNUAL REVIEW', 'ENTRETIEN ANNUEL', 'EVALUACIÓN ANUAL'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'relaxed', max: 'crossArms', sam: 'relaxed'},
      faces: {jo: 'smug', max: 'smug', sam: 'neutral'},
      guest: {in: 0.4},
      events: [
        {at: 0.4, who: 'sam', x: 740},
        {at: 1.8, who: 'jo', pose: 'handUp', face: 'happy', say: L('Boss… another raise?', 'Patron… une autre augmentation ?', 'Jefe… ¿otro aumento?')},
        {at: 7.0, who: 'guest', pose: 'shrug', face: 'neutral', say: L('You just got one!', 'Tu viens d’en avoir une !', '¡Acabas de tener uno!')},
        {at: 11.4, who: 'jo', pose: 'shrug', face: 'sad', say: L('It’s already spent.', 'Elle est déjà dépensée.', 'Ya está gastado.')},
        {at: 12.6, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 12.6, who: 'sam', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 15.6, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('Forgotten subscriptions', 'Les abonnements oubliés', 'Las suscripciones olvidadas'),
  cta: {
    question: L('What would you do with +$200?', 'Et toi, tu ferais quoi des +200 € ?', '¿Y tú qué harías con +200 €?'),
    prompt: L('Jo or Max? Comment!', 'Jo ou Max ? Commente !', '¿Jo o Max? ¡Comenta!'),
  },
  disclaimer: L(
    'Example: 5%/yr compounded monthly, not guaranteed.\nNot financial advice.',
    'Exemple : 5 %/an composés mensuellement, non garanti.\nPas un conseil financier.',
    'Ejemplo: 5 %/año compuesto mensual, no garantizado.\nNo es consejo financiero.',
  ),
  post: {
    title: L('Same $200 raise: -$1,440 or +$6,801', 'Même augmentation de 200 € : -1 440 € ou +6 801 €', 'Mismo aumento de 200 €: -1.440 € o +6.801 €'),
    caption: L(
      `Jo turned +$200 into -$120 a month (-$1,440 a year). Max invested half: $${MAX_YEAR.toLocaleString('en-US')} after 1 year, $${FIVE_YEARS.toLocaleString('en-US')} after 5 (5%/yr hypothesis). Jo or Max? 👇`,
      `Jo a transformé +200 € en -120 € par mois (-1 440 € par an). Max en a placé la moitié : ${fr(MAX_YEAR)} € au bout d’un an, ${fr(FIVE_YEARS)} € au bout de 5 (hypothèse 5 %/an). Tu ferais comme Jo ou comme Max ? 👇`,
      `Jo convirtió +200 € en -120 € al mes (-1.440 € al año). Max invirtió la mitad: ${MAX_YEAR.toLocaleString('es-ES')} € en 1 año, ${FIVE_YEARS.toLocaleString('es-ES')} € en 5 (hipótesis 5 %/año). ¿Jo o Max? 👇`,
    ),
    hashtags: L(
      '#raise #lifestyleinflation #money #investing #personalfinance #animation #budgetbattle',
      '#augmentation #argent #épargne #investir #financespersonnelles #animation #budgetbattle',
      '#aumento #dinero #ahorro #invertir #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms05 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
