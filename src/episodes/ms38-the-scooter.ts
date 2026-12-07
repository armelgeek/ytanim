import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #38 — « The scooter » (SAISON 2). FORMAT : PANNE (Jo), puis LEÇON (Max).
// La trottinette de Jo tombe en panne : réparation de 400 $. Carte à 24 % par an : 400 × 24 % = 96 $ d'intérêts par an.
// Fonds « tiroir » de Max : 40 $ par mois pendant 10 mois = 400 $, sans intérêts.
// Dans l'histoire, Jo paie la réparation avec le fonds tiroir de la trottinette (compte séparé) : le solde ne bouge pas.
// Soldes : Jo -120, Sam 826, Max 4 867 (inchangés).
// Budget Battle = version anglaise : les textes FR/ES reprennent l'anglais (non produits pour ce compte).

const L = (en: string) => ({en, fr: en, es: en});
const us = (v: number) => v.toLocaleString('en-US');
const REPAIR = 400; // $ de réparation
const APR_PCT = 24; // taux annuel de la carte, en %
const INTEREST = (REPAIR * APR_PCT) / 100; // 96 $ par an (intérêts simples, non remboursé pendant un an)
const FUND_MONTHLY = 40; // $ mis de côté chaque mois
const FUND_MONTHS = REPAIR / FUND_MONTHLY; // 10
const JO_START = -120;
const SAM_START = 826;
const MAX_START = 4867;

export const spec: SeriesSpec = {
  id: 'ms38',
  n: 38,
  title: L('The scooter'),
  start: {jo: JO_START, sam: SAM_START, max: MAX_START},
  expect: {jo: JO_START, sam: SAM_START, max: MAX_START},
  hook: {
    set: 'garage',
    style: 'cold',
    cast: ['jo'],
    beats: 12,
    poses: {jo: 'sad'},
    faces: {jo: 'sad'},
    label: L('SCOOTER · BROKEN'),
    line: L(`$${REPAIR} REPAIR`),
    question: L(`The scooter dies. Card, savings or a friend? {Ask Jo.}`),
    rewind: L('2 WEEKS LATER'),
  },
  scenes: [
    // ---------------------------------------------------------------- the repair quote (garage): the card
    {
      beats: 24,
      set: 'garage',
      cast: ['jo'],
      poses: {jo: 'sad'},
      faces: {jo: 'sad'},
      props: [{icon: 'scooterDead', x: 790, scale: 3}],
      stamps: [{at: 1.5, until: 21.0, text: L(`$${REPAIR} REPAIR`), x: 520, y: 470, size: 52, color: C.red}],
      events: [
        {at: 0.6, who: 'jo', pose: 'shock', face: 'shock', say: L(`The repair is $${REPAIR}!`)},
        {at: 6.0, who: 'jo', pose: 'thumbsUp', face: 'smug', say: L('Card! I will pay later.')},
        {at: 12.0, who: 'jo', pose: 'shrug', face: 'smug', say: L('24% a year? Who cares!')},
      ],
      captions: [{at: 17.0, len: 5.0, hl: C.red, text: L(`Jo: {$${REPAIR} on the card}, pay later.`)}],
    },
    // ---------------------------------------------------------------- the drawer fund pays (bedroom)
    {
      beats: 24,
      set: 'bedroom',
      night: true,
      cast: ['jo'],
      poses: {jo: 'shrug'},
      faces: {jo: 'neutral'},
      jars: [{label: L('SCOOTER DRAWER'), budget: REPAIR, start: REPAIR, color: C.green, account: true}],
      itemStyle: 'quick',
      items: [{at: 9.0, jar: 0, icon: 'scooter', label: L('Scooter repair'), price: REPAIR}],
      events: [
        {at: 0.6, who: 'jo', pose: 'shock', face: 'shock', say: L('Wait. The scooter drawer!')},
        {at: 6.0, who: 'jo', pose: 'thumbsUp', face: 'happy', say: L(`$${REPAIR} in the drawer. Good.`)},
        {at: 13.0, who: 'jo', pose: 'shrug', face: 'smug', say: L('No interest. Nice.')},
      ],
      captions: [{at: 17.0, len: 5.0, hl: C.green, text: L('Jo: {the drawer} pays. No interest.')}],
    },
    // ---------------------------------------------------------------- the lesson (stage): card or fund
    {
      beats: 30,
      set: 'stage',
      cast: ['max'],
      pattern: 'rays',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE SCOOTER'),
      subtitle: L('KEEP A REPAIR FUND'),
      cards: [
        {at: 1, who: 'jo', text: L(`Card: $${REPAIR}/24%`), result: L(`$${INTEREST} a year`), good: false},
        {at: 3.6, who: 'max', text: L(`Fund: $${FUND_MONTHLY}/month`), result: L('$0 interest'), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('CARD INTEREST'), value: INTEREST, suffix: L(' A YEAR')},
      captions: [
        {at: 12.6, len: 6.0, text: L(`$${REPAIR} × ${APR_PCT}% = {$${us(INTEREST)} a year}.`)},
        {at: 22.4, len: 6.0, text: L(`$${FUND_MONTHLY} a month × ${FUND_MONTHS} = $${REPAIR}. No interest.`)},
      ],
    },
    // ---------------------------------------------------------------- the gag (street): the service reminder
    {
      beats: 22,
      set: 'street',
      cast: ['jo'],
      poses: {jo: 'thumbsUp'},
      faces: {jo: 'neutral'},
      notif: {at: 1.6, len: 4.6, app: L('SCOOTER'), title: L('Service due in 6 months'), body: L(`$${REPAIR}.00`)},
      events: [
        {at: 6.4, who: 'jo', pose: 'shrug', face: 'smug', say: L('Six months? Plenty of time.')},
        {at: 13.0, who: 'jo', pose: 'shock', face: 'shock', say: L('I will refill the drawer. Tomorrow.')},
      ],
      freeze: {at: 19.4, stamp: L('SEASON 2: THE TIP')},
    },
  ],
  next: L('The tip'),
  cta: {
    question: L(`What would you do with a $${REPAIR} repair?`),
    prompt: L('Tell me your choice in the comments!'),
  },
  disclaimer: L(`Made-up example: $${REPAIR} repair. Card at ${APR_PCT}% a year, simple interest for one year.\nNot financial advice.`),
  post: {
    title: L(`Scooter repair: $${us(INTEREST)} a year on a card?`),
    caption: L(
      `Jo's scooter breaks: a $${REPAIR} repair. On a card at ${APR_PCT}%, that is $${us(INTEREST)} of interest a year. A drawer fund of $${FUND_MONTHLY} a month pays it in ${FUND_MONTHS} months, with no interest. Do you have a repair fund? 👇`,
    ),
    hashtags: L('#emergencyfund #creditcard #money #budgettips #personalfinance #animation #budgetbattle'),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms38 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
