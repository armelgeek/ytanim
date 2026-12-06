import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';
import {simulateDebt, minimumPayment} from '../lib/finance';

// MÊME SALAIRE #31 — « La remontée de Jo » (SAISON 2, épisode 1). FORMAT : HISTOIRE D'UN SEUL PERSONNAGE
// (Jo sur sept mois, ouverture dans la rue : « 2 400 $ de dette à 18 % »). Leçon : le paiement minimum ne rembourse
// presque rien (12 ans, et plus d'intérêts que la dette) ; 400 $ par mois règlent la même dette en 7 mois.
// Soldes de départ = fin de la saison 1 : Jo -2 400, Sam 1 300, Max 4 867. Seul Jo bouge.
// Budget Battle = version anglaise : les textes FR/ES reprennent l'anglais (non produits pour ce compte).

const L = (en: string) => ({en, fr: en, es: en});
const us = (v: number) => v.toLocaleString('en-US');
const DEBT = 2400;
const RATE = 0.18;
const BUDGET = 400;
const MIN = simulateDebt(DEBT, RATE, minimumPayment(25));
const FAST = simulateDebt(DEBT, RATE, () => BUDGET);
const MIN_FIRST = Math.round(DEBT * (RATE / 12) + DEBT * 0.01); // 60 : le premier paiement minimum
const MIN_YEARS = Math.round((MIN.length - 1) / 12); // 12
const MIN_INTEREST = Math.round(MIN[MIN.length - 1].interest); // 2 639
const FAST_MONTHS = FAST.length - 1; // 7
const FAST_INTEREST = Math.round(FAST[FAST.length - 1].interest); // 134
// Solde de Jo arrondi au dollar à la fin de chaque mois : les variations s'additionnent exactement.
const wallet = (m: number) => 0 - Math.round(FAST[Math.min(m, FAST_MONTHS)].balance);
const PAYS = Array.from({length: FAST_MONTHS}, (_, k) => ({m: k + 1, money: wallet(k + 1) - wallet(k)}));

export const spec: SeriesSpec = {
  id: 'ms31',
  n: 31,
  title: L('The comeback'),
  start: {jo: -DEBT, sam: 1300, max: 4867},
  expect: {jo: wallet(FAST_MONTHS), sam: 1300, max: 4867},
  hook: {
    set: 'street',
    style: 'cold',
    cast: ['jo'],
    beats: 12,
    poses: {jo: 'sad'},
    faces: {jo: 'sad'},
    label: L('JANUARY · SEASON 2'),
    line: L(`$${us(DEBT)} DEBT`),
    question: L(`$${us(DEBT)} of debt at 18%. How long to pay it back? {Minimum or $${BUDGET}?}`),
    rewind: L('MONTH 1'),
  },
  scenes: [
    // ---------------------------------------------------------------- Jo at the bank: he picks the minimum
    {
      beats: 16,
      set: 'bank',
      cast: ['jo'],
      poses: {jo: 'sad'},
      faces: {jo: 'sad'},
      events: [
        {at: 0.6, who: 'jo', pose: 'shrug', face: 'neutral', say: L(`Minimum: $${MIN_FIRST} a month?`)},
        {at: 3.2, who: 'jo', pose: 'thumbsUp', face: 'smug', say: L('Easy! I will be done in no time.')},
      ],
      captions: [{at: 9.6, len: 5.0, hl: C.red, text: L(`Jo: the minimum, {$${MIN_FIRST} a month}.`)}],
    },
    // ---------------------------------------------------------------- Jo, months 1-7: $400 a month (bedroom, night)
    {
      beats: 28,
      set: 'bedroom',
      night: true,
      cast: ['jo'],
      day: 1,
      dayLabel: L('MONTH'),
      poses: {jo: 'phone'},
      faces: {jo: 'neutral'},
      stamps: [{at: 2.0, until: 21.0, text: L(`$${BUDGET} / MONTH`), x: 760, y: 470, size: 46, color: C.gold}],
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 0.4, who: 'jo', hold: null, pose: 'fist', face: 'happy', say: L(`OK. $${BUDGET} a month. Let's go.`)},
        ...PAYS.map((p, k) => ({at: 3 + k * 2.2, who: 'jo' as const, day: p.m, money: p.money, face: 'happy' as const})),
        {at: 18.4, who: 'jo', pose: 'shock', face: 'shock', say: L('Seven months? That’s it?!')},
      ],
      captions: [{at: 20.0, len: 5.0, hl: C.green, text: L(`Jo: {-$${us(DEBT)} → $0} in ${FAST_MONTHS} months.`)}],
    },
    // ---------------------------------------------------------------- the lesson (stage): minimum vs $400
    {
      beats: 32,
      set: 'stage',
      cast: ['max'],
      pattern: 'rays',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE SAME $2,400 AT 18%'),
      subtitle: L('TWO WAYS TO PAY IT BACK'),
      cards: [
        {at: 1, who: 'jo', text: L('Minimum only'), result: L(`-$${us(MIN_INTEREST)} interest`), good: false},
        {at: 3.6, who: 'max', text: L(`$${BUDGET} a month`), result: L(`-$${us(FAST_INTEREST)} interest`), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('THE MINIMUM COSTS'), value: MIN_INTEREST, suffix: L(' IN INTEREST')},
      captions: [
        {at: 12.6, len: 9.0, text: L(`Minimum: {${MIN_YEARS} years} to pay $${us(DEBT)}. More interest than the debt!`)},
        {at: 22.4, len: 7.0, text: L(`$${BUDGET} a month: {${FAST_MONTHS} months}, $${FAST_INTEREST} of interest.`)},
      ],
    },
    // ---------------------------------------------------------------- the gag (café): debt-free, next project
    {
      beats: 22,
      set: 'cafe',
      cast: ['jo'],
      poses: {jo: 'phone'},
      faces: {jo: 'neutral'},
      notif: {at: 1.6, len: 4.6, app: L('BANK'), title: L('Balance: $0.00'), body: L('Congratulations, debt-free!')},
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 6.4, who: 'jo', hold: null, pose: 'fist', face: 'happy', act: 'jump', amount: 0.3, say: L('Debt-free! Time for the investing course!')},
        {at: 12.2, who: 'jo', pose: 'shrug', face: 'smug', say: L('Obviously.')},
      ],
      freeze: {at: 15.4, stamp: L('SEASON 2: THE COURSE')},
    },
  ],
  next: L('Car insurance'),
  cta: {
    question: L('Minimum or $400? Pick one!'),
    prompt: L('Type MIN or 400 in the comments!'),
  },
  disclaimer: L(`Made-up example: $${us(DEBT)} debt at 18%/year, interest charged monthly.\nNot financial advice.`),
  post: {
    title: L(`Minimum payment: ${MIN_YEARS} years. $${BUDGET} a month: ${FAST_MONTHS} months.`),
    caption: L(
      `Jo owed $${us(DEBT)} at 18%. Paying only the minimum: ${MIN_YEARS} years and $${us(MIN_INTEREST)} of interest, more than the debt itself. Paying $${BUDGET} a month: ${FAST_MONTHS} months and $${FAST_INTEREST}. Same debt, same Jo. Min or ${BUDGET}? 👇`,
    ),
    hashtags: L('#debt #creditcard #personalfinance #money #budget #animation #budgetbattle'),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms31 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
