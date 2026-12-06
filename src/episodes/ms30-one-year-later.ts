import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';
import {fvMonthly} from '../lib/finance';

// MÊME SALAIRE #30 — « Un an plus tard » (FINAL DE SAISON). FORMAT : LE PLATEAU DU FINAL (le plateau télé de fin de
// saison, rembobinage au mois 7, la deuxième moitié de l'année de chacun, puis le score final sur le plateau et le
// teaser de la saison 2).
// Times in BEATS (112 BPM). Les portefeuilles = épargne nette, on repart des soldes de fin de l'épisode 29.
// 2 000 €/mois chacun, donc 24 000 € gagnés en 1 an.
//   Jo  : -1 200 ; mois 7 virement auto de 400 (+400), annulé au mois 8 ; concert 300, téléphone en 4x 800,
//         week-end sur la carte 500 → -2 400 (la dette a doublé).
//   Sam : 400 ; passe à 200 €/mois (6 × 200 = 1 200), dentiste 300 payé avec l'épargne → 1 300.
//   Max : 2 400 ; 400 €/mois (6 × 400 = 2 400) → 4 800 + intérêts de l'année à 3 % (versés le 1er de chaque mois,
//         intérêts mensuels) : fvMonthly(400, 3 %, 12) = 4 866,55 → +67 → 4 867.
//   Leçon : la même habitude 10 ans à 3 % = fvMonthly(400, 3 %, 120) = 55 897 (48 000 versés + 7 897 d'intérêts).
//   Gag : Jo lance « son » virement auto de 400 € pour la saison 2 → refusé, solde insuffisant.

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const PAY = 2000;
const EARNED = PAY * 12; // 24 000
const RATE = 0.03;
const JO_START = -1200;
const JO_TRY = 400;
const JO_BUYS = [300, 800, 500];
const JO_END = JO_START + JO_TRY - JO_BUYS.reduce((a, b) => a + b, 0); // -2 400
const SAM_START = 400;
const SAM_STEP = 200;
const DENTIST = 300;
const SAM_END = SAM_START + SAM_STEP * 6 - DENTIST; // 1 300
const MAX_STEP = 400;
const MAX_SAVED = MAX_STEP * 12; // 4 800
const INTEREST = Math.round(fvMonthly(MAX_STEP, RATE, 12) - MAX_SAVED); // 67
const MAX_END = MAX_SAVED + INTEREST; // 4 867
const TEN = Math.round(fvMonthly(MAX_STEP, RATE, 120)); // 55 897
const TEN_PAID = MAX_STEP * 120; // 48 000
const TEN_INTEREST = TEN - TEN_PAID; // 7 897
const fr = (v: number) => v.toLocaleString('fr-FR').replace(/\s/g, ' ');
const us = (v: number) => v.toLocaleString('en-US');
const es = (v: number) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const MONTH = L('MONTH', 'MOIS', 'MES');

export const spec: SeriesSpec = {
  id: 'ms30',
  n: 30,
  title: L('One year later', 'Un an plus tard', 'Un año después'),
  start: {jo: JO_START, sam: SAM_START, max: 2400},
  expect: {jo: JO_END, sam: SAM_END, max: MAX_END},
  hook: {
    set: 'studio',
    style: 'cold',
    beats: 10,
    poses: {jo: 'fist', sam: 'handUp', max: 'crossArms'},
    faces: {jo: 'smug', sam: 'neutral', max: 'happy'},
    line: L('SEASON FINALE', 'FINAL DE SAISON', 'FINAL DE TEMPORADA'),
    label: L('1 YEAR, SAME PAY', '1 AN, MÊME SALAIRE', '1 AÑO, MISMO SUELDO'),
    question: L(`$${us(EARNED)} each in a year. {Who} kept the most?`, `${fr(EARNED)} € chacun en 1 an. {Qui} en a gardé le plus ?`, `${es(EARNED)} € cada uno en 1 año. ¿{Quién} guardó más?`),
    rewind: L('MONTH 7', 'MOIS 7', 'MES 7'),
  },
  scenes: [
    // ---------------------------------------------------------------- Jo, months 7-12: tries the auto transfer, cancels it (bedroom, night)
    {
      beats: 27,
      set: 'bedroom',
      night: true,
      cast: ['jo'],
      itemStyle: 'quick',
      day: 7,
      dayLabel: MONTH,
      poses: {jo: 'phone'},
      faces: {jo: 'happy'},
      items: [
        {at: 12.2, icon: 'ticket', label: L('Concert tickets', 'Places de concert', 'Entradas de concierto'), price: JO_BUYS[0], day: 8, side: 1},
        {at: 13.9, icon: 'phone', label: L('Phone, pay-in-4', 'Téléphone en 4x', 'Móvil a plazos'), price: JO_BUYS[1], day: 10, side: -1},
        {at: 15.6, icon: 'plane', label: L('Weekend on the card', 'Week-end sur la carte', 'Finde con la tarjeta'), price: JO_BUYS[2], day: 12, side: 1},
      ],
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 0.2, who: 'jo', say: L('Me too: auto transfer!', 'Moi aussi : virement auto !', '¡Yo también: transferencia auto!')},
        {at: 5.2, who: 'jo', hold: null, pose: 'fist', face: 'happy', money: JO_TRY},
        {at: 6.6, who: 'jo', day: 8, hold: 'phone', pose: 'phone', face: 'smug', say: L('A concert? Transfer canceled!', 'Un concert ? Virement annulé !', '¿Concierto? ¡Cancelo la transferencia!')},
        {at: 17.2, who: 'jo', hold: null, pose: 'shock', face: 'shock', act: 'tremble', actLen: 1.4, say: L(`-$${us(-JO_END)}?! It doubled?!`, `-${fr(-JO_END)} € ?! Ça a doublé ?!`, `¿¡-${es(-JO_END)} €!? ¿¡Se duplicó!?`)},
        {at: 21.6, who: 'jo', pose: 'sad', face: 'sad'},
      ],
      captions: [{at: 21.6, len: 5.4, hl: C.red, text: L(`Jo: {-$${us(-JO_START)} → -$${us(-JO_END)}} in 6 months.`, `Jo : {-${fr(-JO_START)} € → -${fr(-JO_END)} €} en 6 mois.`, `Jo: {-${es(-JO_START)} € → -${es(-JO_END)} €} en 6 meses.`)}],
    },
    // ---------------------------------------------------------------- Sam, months 7-12: $200 a month, the dentist paid from savings (clinic)
    {
      beats: 25,
      set: 'clinic',
      cast: ['sam'],
      itemStyle: 'quick',
      day: 7,
      dayLabel: MONTH,
      poses: {sam: 'phone'},
      faces: {sam: 'happy'},
      items: [{at: 8.4, icon: 'tooth', label: L('Dentist', 'Dentiste', 'Dentista'), price: DENTIST, day: 10, side: 1}],
      events: [
        {at: 0, who: 'sam', hold: 'phone'},
        {at: 0.2, who: 'sam', say: L(`Lesson learned: $${SAM_STEP} a month now!`, `Leçon retenue : ${SAM_STEP} € par mois !`, `Aprendí: ¡ahora ${SAM_STEP} € al mes!`)},
        ...[7, 8, 9].map((m, k) => ({at: 5.2 + k * 1.0, who: 'sam' as const, day: m, money: SAM_STEP})),
        {at: 8.2, who: 'sam', hold: null, pose: 'shock', face: 'shock'},
        {at: 9.6, who: 'sam', pose: 'thumbsUp', face: 'happy', say: L('Paid from my savings. No credit!', 'Payé avec mon épargne. Zéro crédit !', 'Pagado con mis ahorros. ¡Sin crédito!')},
        ...[10, 11, 12].map((m, k) => ({at: 15.4 + k * 1.0, who: 'sam' as const, day: m, money: SAM_STEP})),
        {at: 18.4, who: 'sam', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      captions: [{at: 18.6, len: 6.2, hl: C.green, text: L(`Sam: {$${us(SAM_END)}}, dentist paid {without debt}.`, `Sam : {${fr(SAM_END)} €}, dentiste payé {sans dette}.`, `Sam: {${es(SAM_END)} €}, dentista pagado {sin deuda}.`)}],
    },
    // ---------------------------------------------------------------- Max, months 7-12: same transfer, and the interest arrives (cafe)
    {
      beats: 26,
      set: 'cafe',
      cast: ['max'],
      day: 7,
      dayLabel: MONTH,
      poses: {max: 'phone'},
      faces: {max: 'happy'},
      notif: {at: 10.4, len: 5.0, app: L('SAVINGS ACCOUNT', 'LIVRET D’ÉPARGNE', 'CUENTA DE AHORRO'), title: L('Interest for the year', 'Intérêts de l’année', 'Intereses del año'), body: L(`+$${INTEREST} (${RATE * 100}%/year)`, `+${INTEREST} € (${RATE * 100} %/an)`, `+${INTEREST} € (${RATE * 100} %/año)`)},
      events: [
        {at: 0, who: 'max', hold: 'phone'},
        {at: 0.2, who: 'max', say: L(`As always: $${MAX_STEP} on the 1st.`, `Comme toujours : ${MAX_STEP} € le 1er.`, `Como siempre: ${MAX_STEP} € el día 1.`)},
        ...[7, 8, 9, 10, 11, 12].map((m, k) => ({at: 5.2 + k * 0.8, who: 'max' as const, day: m, money: MAX_STEP})),
        {at: 11.0, who: 'max', money: INTEREST, face: 'happy'},
        {at: 15.6, who: 'max', hold: null, pose: 'thumbsUp', face: 'smug', act: 'nod', say: L('My money works too.', 'Mon argent bosse aussi.', 'Mi dinero también trabaja.')},
      ],
      captions: [{at: 20.0, len: 5.8, hl: C.green, text: L(`{$${us(MAX_SAVED)}} saved + {$${INTEREST}} of interest.`, `{${fr(MAX_SAVED)} €} épargnés + {${INTEREST} €} d’intérêts.`, `{${es(MAX_SAVED)} €} ahorrados + {${INTEREST} €} de intereses.`)}],
    },
    // ---------------------------------------------------------------- the lesson (stage)
    {
      beats: 28,
      set: 'stage',
      cast: ['max'],
      pattern: 'rays',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('ONE YEAR, SAME PAY', '1 AN, MÊME SALAIRE', '1 AÑO, MISMO SUELDO'),
      subtitle: L(`$${us(EARNED)} EACH`, `${fr(EARNED)} € CHACUN`, `${es(EARNED)} € CADA UNO`),
      cards: [
        {at: 1, who: 'jo', text: L('Transfer canceled in month 8', 'Virement annulé au mois 8', 'Transferencia cancelada en el mes 8'), result: L(`-$${us(-JO_END)}`, `-${fr(-JO_END)} €`, `-${es(-JO_END)} €`), good: false},
        {at: 3.6, who: 'sam', text: L(`$${SAM_STEP}/month, dentist paid`, `${SAM_STEP} €/mois, dentiste payé`, `${SAM_STEP} €/mes, dentista pagado`), result: L(`+$${us(SAM_END)}`, `+${fr(SAM_END)} €`, `+${es(SAM_END)} €`), good: true},
        {at: 6.2, who: 'max', text: L(`$${MAX_STEP} on payday + ${RATE * 100}% interest`, `${MAX_STEP} € le jour de paie + ${RATE * 100} %`, `${MAX_STEP} € el día de cobro + ${RATE * 100} %`), result: L(`+$${us(MAX_END)}`, `+${fr(MAX_END)} €`, `+${es(MAX_END)} €`), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('THE SAME HABIT FOR 10 YEARS', 'LA MÊME HABITUDE, 10 ANS', 'EL MISMO HÁBITO, 10 AÑOS'), value: TEN, suffix: L(` at ${RATE * 100}%`, ` à ${RATE * 100} %`, ` al ${RATE * 100} %`)},
      captions: [
        {at: 12.6, len: 7.2, text: L(`{$${us(TEN_PAID)}} saved + {$${us(TEN_INTEREST)}} of interest.`, `{${fr(TEN_PAID)} €} épargnés + {${fr(TEN_INTEREST)} €} d’intérêts.`, `{${es(TEN_PAID)} €} ahorrados + {${es(TEN_INTEREST)} €} de intereses.`)},
        {at: 20.2, len: 7.6, text: L('The secret: {a transfer you never cancel}.', 'Le secret : {un virement qu’on n’annule jamais}.', 'El secreto: {una transferencia que nunca cancelas}.')},
      ],
    },
    // ---------------------------------------------------------------- the final score + the gag (studio, trio)
    {
      beats: 21,
      set: 'studio',
      cast: ['jo', 'max', 'sam'],
      label: L('THE FINAL SCORE', 'LE SCORE FINAL', 'EL MARCADOR FINAL'),
      labelColor: C.gold,
      labelUntil: 6.0,
      poses: {jo: 'phone', max: 'crossArms', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'happy', sam: 'happy'},
      notif: {at: 6.2, len: 5.4, app: L('BANK', 'BANQUE', 'BANCO'), title: L(`$${JO_TRY} transfer refused`, `Virement de ${JO_TRY} € refusé`, `Transferencia de ${JO_TRY} € rechazada`), body: L('Insufficient funds', 'Solde insuffisant', 'Saldo insuficiente')},
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 0.6, who: 'jo', face: 'smug', say: L(`Season 2: $${JO_TRY} auto transfer!`, `Saison 2 : virement auto de ${JO_TRY} € !`, `Temporada 2: ¡${JO_TRY} € automáticos!`)},
        {at: 6.4, who: 'jo', face: 'shock'},
        {at: 6.4, who: 'max', face: 'neutral'},
        {at: 6.4, who: 'sam', face: 'shock'},
        {at: 12.0, who: 'jo', hold: null, pose: 'shrug', face: 'tired', say: L('Season 2… is going to be long.', 'La saison 2… va être longue.', 'La temporada 2… va a ser larga.')},
        {at: 17.0, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 17.0, who: 'sam', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 19.0, stamp: L('SEASON 2 SOON', 'SAISON 2 BIENTÔT', 'TEMPORADA 2 PRONTO')},
    },
  ],
  next: L('Jo’s comeback', 'La remontée de Jo', 'La remontada de Jo'),
  cta: {
    question: L('Season 2: give Jo ONE tip!', 'Saison 2 : donne UN conseil à Jo !', 'Temporada 2: ¡dale UN consejo a Jo!'),
    prompt: L('Your tip in the comments!', 'Ton conseil en commentaire !', '¡Tu consejo en los comentarios!'),
  },
  disclaimer: L(
    `Made-up example, $${us(PAY)}/month pay, savings at ${RATE * 100}%/year.\nNot financial advice.`,
    `Exemple fictif, salaire de ${fr(PAY)} €/mois, épargne à ${RATE * 100} %/an.\nPas un conseil financier.`,
    `Ejemplo ficticio, sueldo de ${es(PAY)} €/mes, ahorro al ${RATE * 100} %/año.\nNo es consejo financiero.`,
  ),
  post: {
    title: L(`1 year, same pay: -$${us(-JO_END)}, +$${us(SAM_END)}, +$${us(MAX_END)}`, `1 an, même salaire : -${fr(-JO_END)} €, +${fr(SAM_END)} €, +${fr(MAX_END)} €`, `1 año, mismo sueldo: -${es(-JO_END)} €, +${es(SAM_END)} €, +${es(MAX_END)} €`),
    caption: L(
      `Season finale. Same $${us(PAY)} pay for a year: $${us(EARNED)} each. Jo canceled his auto transfer in month 8: -$${us(-JO_END)}. Sam went up to $${SAM_STEP}/month and paid the dentist without credit: +$${us(SAM_END)}. Max: $${MAX_STEP} on payday + ${RATE * 100}% interest: +$${us(MAX_END)}. Give Jo ONE tip for season 2 👇`,
      `Final de saison. Même salaire de ${fr(PAY)} € pendant 1 an, soit ${fr(EARNED)} € chacun. Jo a annulé son virement auto au mois 8 : -${fr(-JO_END)} €. Sam est passé à ${SAM_STEP} €/mois et a payé le dentiste sans crédit : +${fr(SAM_END)} €. Max : ${MAX_STEP} € le jour de paie + ${RATE * 100} % d’intérêts : +${fr(MAX_END)} €. Donne UN conseil à Jo pour la saison 2 👇`,
      `Final de temporada. Mismo sueldo de ${es(PAY)} € durante 1 año: ${es(EARNED)} € cada uno. Jo canceló su transferencia auto en el mes 8: -${es(-JO_END)} €. Sam subió a ${SAM_STEP} €/mes y pagó el dentista sin crédito: +${es(SAM_END)} €. Max: ${MAX_STEP} € el día de cobro + ${RATE * 100} % de intereses: +${es(MAX_END)} €. ¡Dale UN consejo a Jo para la temporada 2! 👇`,
    ),
    hashtags: L(
      '#savings #autosave #moneytips #money #personalfinance #animation #budgetbattle',
      '#épargne #virementauto #astucesargent #argent #financespersonnelles #animation #budgetbattle',
      '#ahorro #ahorroautomatico #consejosdinero #dinero #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms30 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
