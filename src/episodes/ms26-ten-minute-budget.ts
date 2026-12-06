import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #26 — « Le budget en 10 min ». FORMAT : LE CHRONO (chaque solo commence par le temps passé sur le
// budget : Jo 0 min, Sam 3 h, Max 10 min). Ouverture dans la cuisine le 30, portefeuilles, rembobinage au dimanche
// soir. Times in BEATS (112 BPM). Même paie de 2 000 € le 1er.
//   Jo  : pas de budget. Fixes 1 000 + restos 400 + shopping 450 + sorties 300 = 2 150. 2 000 - 2 150 = -150.
//   Sam : 3 h de tableur à 47 catégories, abandonne le jour 6. Fixes 1 000 + 4 × 240 de petits trucs = 1 960. Reste 40.
//   Max : 3 chiffres. Fixes 1 000, épargne 300 le jour de paie (compte à part), le reste 700 = 175 €/semaine ;
//         il dépense 4 × 160 = 640. 2 000 - 1 000 - 300 - 640 = 60 sur le compte courant, 300 épargnés.

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const PAY = 2000;
const FIXED = 1000;
const SAVE = 300;
const LIFE = PAY - FIXED - SAVE; // 700
const WEEK = LIFE / 4; // 175
const JO_BUYS = [400, 450, 300];
const JO_END = PAY - FIXED - JO_BUYS.reduce((a, b) => a + b, 0); // -150
const SAM_LEAK = 240;
const SAM_END = PAY - FIXED - 4 * SAM_LEAK; // 40
const MAX_WEEK = 160;
const MAX_END = PAY - FIXED - SAVE - 4 * MAX_WEEK; // 60
const fr = (v: number) => v.toLocaleString('fr-FR').replace(/\s/g, ' ');
const us = (v: number) => v.toLocaleString('en-US');
const es = (v: number) => v.toLocaleString('es-ES');
const timer = (en: string, frx: string, esx: string) => L(`BUDGET TIME: ${en}`, `TEMPS DE BUDGET : ${frx}`, `TIEMPO DE PRESUPUESTO: ${esx}`);
const FIXED_LABEL = L('Rent + bills', 'Loyer + factures', 'Alquiler + facturas');

export const spec: SeriesSpec = {
  id: 'ms26',
  n: 26,
  title: L('The 10-minute budget', 'Le budget en 10 min', 'El presupuesto en 10 min'),
  start: {jo: PAY, sam: PAY, max: PAY},
  expect: {jo: JO_END, sam: SAM_END, max: MAX_END},
  hook: {
    set: 'kitchen',
    poses: {jo: 'handsOnHead', max: 'thumbsUp', sam: 'shrug'},
    faces: {jo: 'shock', max: 'happy', sam: 'tired'},
    line: L('SAME PAY, SAME MONTH', 'MÊME PAIE, MÊME MOIS', 'MISMO SUELDO, MISMO MES'),
    label: L('THE 30TH', 'LE 30', 'EL DÍA 30'),
    question: L(`Who saved {$${SAVE}} this month?`, `Qui a épargné {${SAVE} €} ce mois-ci ?`, `¿Quién ahorró {${SAVE} €} este mes?`),
    rewind: L('SUNDAY 8 PM', 'DIMANCHE 20 H', 'DOMINGO 20:00'),
  },
  scenes: [
    // ---------------------------------------------------------------- Sunday 8 pm (flat, trio)
    {
      beats: 17,
      set: 'roomNight',
      cast: ['jo', 'max', 'sam'],
      label: L('SUNDAY 8 PM', 'DIMANCHE 20 H', 'DOMINGO 20:00'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'relaxed', max: 'calc', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'neutral', sam: 'happy'},
      events: [
        {at: 0, who: 'max', hold: 'calc', calc: '10 min'},
        {at: 0.6, who: 'max', say: L('Budget time: 10 minutes.', 'Budget du mois : 10 minutes.', 'Presupuesto: 10 minutos.')},
        {at: 5.4, who: 'jo', pose: 'fist', face: 'happy', say: L('No time, I’m going out!', 'Pas le temps, je sors !', '¡No tengo tiempo, salgo!')},
        {at: 9.8, who: 'sam', pose: 'handUp', face: 'happy', say: L('Me? 3 hours. All in!', 'Moi, 3 heures. À fond !', 'Yo, 3 horas. ¡A tope!')},
        {at: 14.4, who: 'max', hold: null, pose: 'crossArms', face: 'smug', act: 'nod'},
      ],
    },
    // ---------------------------------------------------------------- Jo: 0 minutes (shop)
    {
      beats: 20,
      set: 'shop',
      cast: ['jo'],
      itemStyle: 'spree',
      day: 1,
      poses: {jo: 'fist'},
      faces: {jo: 'happy'},
      items: [
        {at: 2.4, icon: 'house', label: FIXED_LABEL, price: FIXED, day: 1, side: 1},
        {at: 3.8, icon: 'pizza', label: L('Restaurants', 'Restos', 'Restaurantes'), price: JO_BUYS[0], day: 9, side: -1},
        {at: 5.2, icon: 'bag', label: L('Shopping', 'Shopping', 'Compras'), price: JO_BUYS[1], day: 16, side: 1},
        {at: 6.6, icon: 'beer', label: L('Nights out', 'Sorties', 'Salidas'), price: JO_BUYS[2], day: 23, side: -1},
      ],
      endDay: {at: 8.4, n: 30},
      events: [
        {at: 0.2, who: 'jo', act: 'dance', actLen: 2, say: L('A budget? No time!', 'Un budget ? Pas le temps !', '¿Presupuesto? ¡No hay tiempo!')},
        {at: 8.8, who: 'jo', pose: 'shock', face: 'shock', act: 'tremble', actLen: 1.4, say: L(`Already at -$${-JO_END}?!`, `Déjà à -${-JO_END} € ?!`, `¿¡Ya en -${-JO_END} €!?`)},
        {at: 16.8, who: 'jo', pose: 'sad', face: 'sad', act: 'nod'},
      ],
      stamps: [{at: 0.4, until: 8.4, text: timer('0 MIN', '0 MIN', '0 MIN'), x: 740, y: 470, size: 40, rot: -6, color: C.red}],
      captions: [{at: 13.0, len: 6.6, hl: C.red, text: L(`No budget: {-$${-JO_END}} on the 30th.`, `Sans budget : {-${-JO_END} €} le 30.`, `Sin presupuesto: {-${-JO_END} €} el día 30.`)}],
    },
    // ---------------------------------------------------------------- Sam: 3 hours of spreadsheet (bedroom, night)
    {
      beats: 21,
      set: 'bedroom',
      night: true,
      cast: ['sam'],
      itemStyle: 'leak',
      day: 1,
      poses: {sam: 'calc'},
      faces: {sam: 'happy'},
      items: [
        {at: 8.6, icon: 'house', label: FIXED_LABEL, price: FIXED, day: 1, side: 1},
        ...[0, 1, 2, 3].map((k) => ({at: 9.8 + k * 1.1, icon: (['coffee', 'burger', 'bag', 'ticket'] as const)[k], label: L('Little things', 'Petits trucs', 'Cositas'), price: SAM_LEAK, day: 8 + k * 7, side: (k % 2 ? 1 : -1) as 1 | -1})),
      ],
      endDay: {at: 14.4, n: 30},
      events: [
        {at: 0, who: 'sam', hold: 'calc', calc: '47 cat.'},
        {at: 0.2, who: 'sam', say: L('47 categories, color-coded!', '47 catégories, en couleurs !', '¡47 categorías, con colores!')},
        {at: 5.2, who: 'sam', hold: null, pose: 'tired', face: 'tired', say: L('Day 6: too complicated…', 'Jour 6 : trop compliqué…', 'Día 6: demasiado lío…')},
        {at: 14.8, who: 'sam', pose: 'shrug', face: 'neutral'},
      ],
      stamps: [{at: 0.4, until: 5.0, text: timer('3 H', '3 H', '3 H'), x: 740, y: 470, size: 40, rot: -6, color: C.blue}],
      captions: [{at: 14.8, len: 6, hl: C.red, text: L('3 hours of spreadsheet, {$0} saved.', '3 h de tableur, {0 €} épargné.', '3 h de hoja de cálculo, {0 €} ahorrados.')}],
    },
    // ---------------------------------------------------------------- Max: 10 minutes, 3 numbers (café)
    {
      beats: 21,
      set: 'cafe',
      cast: ['max'],
      itemStyle: 'quick',
      day: 1,
      poses: {max: 'calc'},
      faces: {max: 'happy'},
      jars: [
        {label: L('FIXED', 'FIXES', 'FIJOS'), budget: FIXED, start: 0, color: C.blue},
        {label: L('SAVINGS', 'ÉPARGNE', 'AHORRO'), budget: SAVE, start: 0, color: C.green, account: true},
      ],
      transfers: [
        {at: 5.6, jar: 0, amount: FIXED, day: 1},
        {at: 7.2, jar: 1, amount: SAVE, day: 1},
      ],
      items: [0, 1].map((k) => ({at: 9.4 + k * 2.3, icon: (['bag', 'pizza'] as const)[k], label: L(`Weeks ${2 * k + 1}-${2 * k + 2}`, `Semaines ${2 * k + 1}-${2 * k + 2}`, `Semanas ${2 * k + 1}-${2 * k + 2}`), price: 2 * MAX_WEEK, day: 14 + k * 14, side: 1 as const})),
      endDay: {at: 14.0, n: 30},
      events: [
        {at: 0, who: 'max', hold: 'calc', calc: `${PAY}`},
        {at: 0.2, who: 'max', say: L('Fixed, savings, the rest. Done.', 'Fixes, épargne, le reste. Fini.', 'Fijos, ahorro, el resto. Listo.')},
        {at: 5.4, who: 'max', hold: null, pose: 'pointUp', face: 'smug'},
        {at: 14.6, who: 'max', pose: 'thumbsUp', face: 'happy', act: 'nod'},
      ],
      stamps: [{at: 0.4, until: 5.2, text: timer('10 MIN', '10 MIN', '10 MIN'), x: 740, y: 470, size: 40, rot: -6, color: C.green}],
      captions: [{at: 14.8, len: 6, hl: C.green, text: L(`{$${SAVE}} saved, $${MAX_END} left over.`, `{${SAVE} €} épargnés, ${MAX_END} € de reste.`, `{${SAVE} €} ahorrados, sobran ${MAX_END} €.`)}],
    },
    // ---------------------------------------------------------------- the lesson: 3 numbers (stage)
    {
      beats: 28,
      set: 'stage',
      cast: ['max'],
      pattern: 'grid',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE 10-MINUTE BUDGET', 'LE BUDGET EN 10 MIN', 'EL PRESUPUESTO EN 10 MIN'),
      subtitle: L(`3 NUMBERS · PAY $${us(PAY)}`, `3 CHIFFRES · PAIE ${fr(PAY)} €`, `3 CIFRAS · SUELDO ${es(PAY)} €`),
      // Array order = position on the ring (clockwise from the left), `at` = order of appearance. LIFE goes first so
      // its 3-line label sits top-left: at the bottom it ran into the caption (fixed costs → right, savings → left).
      ring: {
        total: PAY,
        segments: [
          {at: 8.2, pct: (LIFE / PAY) * 100, label: L(`LIFE: $${WEEK}/WEEK`, `VIE : ${WEEK} €/SEM.`, `VIDA: ${WEEK} €/SEM.`), amount: LIFE, color: C.pink, caption: L('', '', '')},
          {at: 1, pct: (FIXED / PAY) * 100, label: L('FIXED COSTS', 'CHARGES FIXES', 'GASTOS FIJOS'), amount: FIXED, color: C.blue, caption: L('', '', '')},
          {at: 4.6, pct: (SAVE / PAY) * 100, label: L('SAVINGS FIRST', 'ÉPARGNE D’ABORD', 'AHORRO PRIMERO'), amount: SAVE, color: C.green, caption: L('', '', '')},
        ],
      },
      events: [
        {at: 1, who: 'max', pose: 'pointLow', facing: 1, face: 'smug'},
        {at: 4.6, who: 'max', pose: 'pointLow', facing: -1},
        {at: 8.2, who: 'max', pose: 'pointUp', facing: -1, face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', facing: 1, act: 'jump', amount: 0.5},
      ],
      captions: [
        {at: 12.6, len: 7.4, text: L('Savings leave {on payday}, automatically.', 'L’épargne part {le jour de paie}, en automatique.', 'El ahorro sale {el día de cobro}, automático.')},
        {at: 20.4, len: 7.4, text: L(`The rest ÷ 4 = {$${WEEK} a week}.`, `Le reste ÷ 4 = {${WEEK} € par semaine}.`, `El resto ÷ 4 = {${WEEK} € por semana}.`)},
      ],
    },
    // ---------------------------------------------------------------- the gag (flat, a month later)
    {
      beats: 18,
      set: 'room',
      cast: ['jo', 'max', 'sam'],
      label: L('ONE MONTH LATER', 'UN MOIS PLUS TARD', 'UN MES DESPUÉS'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'relaxed', max: 'relaxed', sam: 'proud'},
      faces: {jo: 'neutral', max: 'neutral', sam: 'happy'},
      events: [
        {at: 0.6, who: 'sam', say: L('New: a spreadsheet of my spreadsheets!', 'Nouveau : un tableur de mes tableurs !', '¡Nuevo: una hoja de mis hojas!')},
        {at: 6.6, who: 'jo', pose: 'shrug', face: 'neutral', say: L('How many tabs?', 'Combien d’onglets ?', '¿Cuántas pestañas?')},
        {at: 10.0, who: 'sam', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4, say: L('52!', '52 !', '¡52!')},
        {at: 13.2, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 13.2, who: 'jo', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 15.4, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('The goal', 'L’objectif', 'El objetivo'),
  cta: {
    question: L('How long does your budget take?', 'Ton budget te prend combien de temps ?', '¿Cuánto tiempo te lleva tu presupuesto?'),
    prompt: L('0 min, 10 min or 3 hours?', '0 min, 10 min ou 3 h ?', '¿0 min, 10 min o 3 h?'),
  },
  disclaimer: L(
    'Made-up example, $2,000 pay.\nNot financial advice.',
    'Exemple fictif, paie de 2 000 €.\nPas un conseil financier.',
    'Ejemplo ficticio, sueldo de 2 000 €.\nNo es consejo financiero.',
  ),
  post: {
    title: L('A budget in 10 minutes, 3 numbers', 'Un budget en 10 minutes, 3 chiffres', 'Un presupuesto en 10 minutos, 3 cifras'),
    caption: L(
      `Jo: no time for a budget, -$${-JO_END} on the 30th. Sam: 3 hours, 47 categories, gave up on day 6. Max: 10 minutes, 3 numbers: fixed $${us(FIXED)}, savings $${SAVE} on payday, $${WEEK} a week. How long does your budget take? 👇`,
      `Jo : pas le temps, -${-JO_END} € le 30. Sam : 3 heures, 47 catégories, abandon au jour 6. Max : 10 minutes, 3 chiffres : fixes ${fr(FIXED)} €, épargne ${SAVE} € le jour de paie, ${WEEK} € par semaine. Ton budget te prend combien de temps ? 👇`,
      `Jo: sin tiempo, -${-JO_END} € el día 30. Sam: 3 horas, 47 categorías, lo deja el día 6. Max: 10 minutos, 3 cifras: fijos ${es(FIXED)} €, ahorro ${SAVE} € el día de cobro, ${WEEK} € por semana. ¿Cuánto te lleva tu presupuesto? 👇`,
    ),
    hashtags: L(
      '#budgeting #moneytips #money #budget #personalfinance #animation #budgetbattle',
      '#budget #astucesargent #argent #épargne #financespersonnelles #animation #budgetbattle',
      '#presupuesto #consejosdinero #dinero #ahorro #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms26 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
