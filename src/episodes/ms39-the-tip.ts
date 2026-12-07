import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #39 — « The tip » (SAISON 2). FORMAT : ADDITION (Jo), puis LEÇON (Max).
// Addition de 60 $. Pourboire à 25 % = 15 $ ; à 15 % = 9 $ : 6 $ de plus par repas.
// 4 repas par mois : 6 × 4 × 12 = 288 $ par an.
// Jo paie le pourboire en pièces de 1 centime (1 500 pièces) depuis une tirelire séparée : le solde ne bouge pas.
// Soldes : Jo -120, Sam 826, Max 4 867 (inchangés).
// Budget Battle = version anglaise : les textes FR/ES reprennent l'anglais (non produits pour ce compte).

const L = (en: string) => ({en, fr: en, es: en});
const us = (v: number) => v.toLocaleString('en-US');
const BILL = 60; // $ de l'addition
const TIP_HIGH_PCT = 25;
const TIP_LOW_PCT = 15;
const TIP_HIGH = (BILL * TIP_HIGH_PCT) / 100; // 15
const TIP_LOW = (BILL * TIP_LOW_PCT) / 100; // 9
const PER_MEAL = TIP_HIGH - TIP_LOW; // 6
const MEALS_PER_MONTH = 4;
const YEAR = PER_MEAL * MEALS_PER_MONTH * 12; // 288
const JO_START = -120;
const SAM_START = 826;
const MAX_START = 4867;

export const spec: SeriesSpec = {
  id: 'ms39',
  n: 39,
  title: L('The tip'),
  start: {jo: JO_START, sam: SAM_START, max: MAX_START},
  expect: {jo: JO_START, sam: SAM_START, max: MAX_START},
  hook: {
    set: 'cafe',
    style: 'cold',
    cast: ['jo'],
    beats: 12,
    poses: {jo: 'thumbsUp'},
    faces: {jo: 'happy'},
    label: L('TIP · THE BILL'),
    line: L(`$${BILL} BILL`),
    question: L(`Dinner: $${BILL}. How much tip? {Ask Jo.}`),
    rewind: L('FRIDAY NIGHT'),
  },
  scenes: [
    // ---------------------------------------------------------------- the bill arrives (restaurant)
    {
      beats: 24,
      set: 'restaurant',
      cast: ['jo'],
      poses: {jo: 'thumbsUp'},
      faces: {jo: 'happy'},
      stamps: [{at: 1.5, until: 21.0, text: L(`BILL: $${BILL}`), x: 520, y: 470, size: 52, color: C.gold}],
      events: [
        {at: 0.6, who: 'jo', pose: 'thumbsUp', face: 'happy', say: L(`Tip ${TIP_HIGH_PCT}%. Always.`)},
        {at: 6.0, who: 'jo', pose: 'shrug', face: 'smug', say: L('Why not? It is only money.')},
        {at: 12.0, who: 'jo', pose: 'shrug', face: 'neutral', say: L('I decide when I see the bill.')},
      ],
      captions: [{at: 17.0, len: 5.0, hl: C.gold, text: L(`Jo: {${TIP_HIGH_PCT}% of $${BILL}} = $${TIP_HIGH}.`)}],
    },
    // ---------------------------------------------------------------- Jo pays in coins (shop)
    {
      beats: 24,
      set: 'shop',
      cast: ['jo'],
      poses: {jo: 'phone'},
      faces: {jo: 'neutral'},
      jars: [{label: L('COIN JAR'), budget: TIP_HIGH, start: TIP_HIGH, color: C.gold, account: true}],
      itemStyle: 'quick',
      items: [{at: 9.0, jar: 0, icon: 'bill', label: L(`Tip ${TIP_HIGH_PCT}%`), price: TIP_HIGH}],
      events: [
        {at: 0.6, who: 'jo', pose: 'thumbsUp', face: 'happy', say: L('Tip time! I pay in coins.')},
        {at: 6.0, who: 'jo', pose: 'shrug', face: 'smug', say: L('One-cent coins. All of them.')},
        {at: 13.0, who: 'jo', pose: 'shrug', face: 'smug', say: L(`That is ${us(TIP_HIGH * 100)} coins. Worth it.`)},
      ],
      captions: [{at: 17.0, len: 5.0, hl: C.gold, text: L(`Jo: {${us(TIP_HIGH * 100)} one-cent coins}.`)}],
    },
    // ---------------------------------------------------------------- the lesson (stage): decide the tip first
    {
      beats: 30,
      set: 'stage',
      cast: ['max'],
      pattern: 'rays',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE TIP'),
      subtitle: L('DECIDE THE TIP FIRST'),
      cards: [
        {at: 1, who: 'jo', text: L(`Tip ${TIP_HIGH_PCT}%: $${TIP_HIGH}`), result: L(`$${TIP_HIGH} a meal`), good: false},
        {at: 3.6, who: 'max', text: L(`Tip ${TIP_LOW_PCT}%: $${TIP_LOW}`), result: L(`$${TIP_LOW} a meal`), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('EXTRA TIP'), value: YEAR, suffix: L(' A YEAR')},
      captions: [
        {at: 12.6, len: 6.0, text: L(`$${TIP_HIGH} − $${TIP_LOW} = {$${PER_MEAL} a meal}.`)},
        {at: 22.4, len: 6.0, text: L(`${MEALS_PER_MONTH} meals × $${PER_MEAL} × 12 = {$${us(YEAR)} a year}.`)},
      ],
    },
    // ---------------------------------------------------------------- the gag (office): the coins are rejected
    {
      beats: 22,
      set: 'office',
      cast: ['jo'],
      poses: {jo: 'phone'},
      faces: {jo: 'neutral'},
      notif: {at: 1.6, len: 4.6, app: L('BANK'), title: L('Coin deposit rejected'), body: L('1,500 coins: too many')},
      events: [
        {at: 6.4, who: 'jo', pose: 'shock', face: 'shock', say: L('Rejected?! It is my tip!')},
        {at: 13.0, who: 'jo', pose: 'shrug', face: 'smug', say: L('Next time, I tip in notes.')},
      ],
      freeze: {at: 19.4, stamp: L('SEASON 2: THE SHARED POT')},
    },
  ],
  next: L('The shared pot'),
  cta: {
    question: L('What tip do you leave: 15%, 20% or 25%?'),
    prompt: L('Type your number in the comments!'),
  },
  disclaimer: L(`Made-up example: $${BILL} bill, ${TIP_HIGH_PCT}% vs ${TIP_LOW_PCT}% tip, ${MEALS_PER_MONTH} meals a month.\nNot financial advice.`),
  post: {
    title: L(`Tip ${TIP_HIGH_PCT}% or ${TIP_LOW_PCT}%: $${us(YEAR)} a year`),
    caption: L(
      `Jo tips ${TIP_HIGH_PCT}% on a $${BILL} bill: $${TIP_HIGH}. At ${TIP_LOW_PCT}%, it is $${TIP_LOW}. The gap is $${PER_MEAL} a meal. ${MEALS_PER_MONTH} restaurant meals a month: $${us(YEAR)} a year. Decide your tip before you sit down. What tip do you leave? 👇`,
    ),
    hashtags: L('#tipping #restaurant #money #budgettips #personalfinance #animation #budgetbattle'),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms39 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
