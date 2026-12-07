import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #42 — « The savings account » (SAISON 2). FORMAT : BANQUE (Jo, Sam), puis LEÇON (Max).
// Même somme, deux taux : 10 000 $ sur un compte courant à 0,01 % = 1 $ par an ; sur un compte épargne à 4 % = 400 $ par an.
// Intérêts simples sur un an : 10 000 × 0,01 % = 1 $ ; 10 000 × 4 % = 400 $ ; écart = 399 $.
// Scène imaginaire : les 10 000 $ ne sont pas sur les comptes des personnages (aucun mouvement de solde).
// Soldes : Jo -120, Sam 826, Max 4 867 (inchangés).
// Budget Battle = version anglaise : les textes FR/ES reprennent l'anglais (non produits pour ce compte).

const L = (en: string) => ({en, fr: en, es: en});
const us = (v: number) => v.toLocaleString('en-US');
const SUM = 10000; // $ épargnés (exemple)
const CURRENT_PCT = 0.01; // compte courant
const SAVINGS_PCT = 4; // compte épargne
const CURRENT_YEAR = Math.round((SUM * CURRENT_PCT) / 100); // 1
const SAVINGS_YEAR = Math.round((SUM * SAVINGS_PCT) / 100); // 400
const EXTRA = SAVINGS_YEAR - CURRENT_YEAR; // 399
const JO_START = -120;
const SAM_START = 826;
const MAX_START = 4867;

export const spec: SeriesSpec = {
  id: 'ms42',
  n: 42,
  title: L('The savings account'),
  start: {jo: JO_START, sam: SAM_START, max: MAX_START},
  expect: {jo: JO_START, sam: SAM_START, max: MAX_START},
  hook: {
    set: 'bank',
    style: 'cold',
    cast: ['jo'],
    beats: 12,
    poses: {jo: 'shrug'},
    faces: {jo: 'neutral'},
    label: L('SAVINGS · $10,000'),
    line: L(`$${us(SUM)} SAVED`),
    question: L('Same $10,000. Current or savings account? {Ask Jo.}'),
    rewind: L('STATEMENT DAY'),
  },
  scenes: [
    // ---------------------------------------------------------------- the current account (bank)
    {
      beats: 24,
      set: 'bank',
      cast: ['jo'],
      poses: {jo: 'shrug'},
      faces: {jo: 'neutral'},
      stamps: [{at: 7.0, until: 21.0, text: L(`IMAGINE $${us(SUM)}`), x: 520, y: 470, size: 52, color: C.gold}],
      notif: {at: 1.6, len: 4.6, app: L('BANK'), title: L('Current account'), body: L(`Interest: ${CURRENT_PCT}% a year`)},
      events: [
        {at: 6.0, who: 'jo', pose: 'shock', face: 'shock', say: L(`${CURRENT_PCT}%?! Are you serious?`)},
        {at: 12.0, who: 'jo', pose: 'shrug', face: 'neutral', say: L('So that is $1 a year.')},
      ],
      captions: [{at: 17.0, len: 5.0, hl: C.red, text: L(`$${us(SUM)} at ${CURRENT_PCT}%: {$${CURRENT_YEAR} a year}.`)}],
    },
    // ---------------------------------------------------------------- the savings account (bedroom, night)
    {
      beats: 22,
      set: 'bedroom',
      night: true,
      cast: ['sam'],
      poses: {sam: 'thumbsUp'},
      faces: {sam: 'smug'},
      notif: {at: 1.6, len: 4.6, app: L('BANK'), title: L('Savings account'), body: L(`Interest: ${SAVINGS_PCT}% a year`)},
      events: [
        {at: 6.4, who: 'sam', pose: 'thumbsUp', face: 'happy', say: L('Same money. Four percent.')},
        {at: 13.0, who: 'sam', pose: 'shrug', face: 'smug', say: L('I checked twice.')},
      ],
      captions: [{at: 17.0, len: 5.0, hl: C.green, text: L(`Savings: {$${SAVINGS_YEAR} a year}.`)}],
    },
    // ---------------------------------------------------------------- the lesson (stage): same money, two rates
    {
      beats: 30,
      set: 'stage',
      cast: ['max'],
      pattern: 'rays',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('SAVINGS ACCOUNT'),
      subtitle: L(`SAME $${us(SUM)}`),
      cards: [
        {at: 1, who: 'jo', text: L(`Current: ${CURRENT_PCT}%`), result: L(`$${CURRENT_YEAR} a year`), good: false},
        {at: 3.6, who: 'max', text: L(`Savings: ${SAVINGS_PCT}%`), result: L(`$${us(SAVINGS_YEAR)} a year`), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('EXTRA INTEREST'), value: EXTRA, suffix: L(' A YEAR')},
      captions: [
        {at: 12.6, len: 6.0, text: L(`$${us(SUM)} × ${SAVINGS_PCT}% = {$${us(SAVINGS_YEAR)} a year}.`)},
        {at: 22.4, len: 6.0, text: L('Same bank. Check the rate.')},
      ],
    },
    // ---------------------------------------------------------------- the gag (bank): the pen
    {
      beats: 24,
      set: 'bank',
      cast: ['jo'],
      poses: {jo: 'phone'},
      faces: {jo: 'neutral'},
      notif: {at: 1.6, len: 4.6, app: L('BANK'), title: L('Interest paid'), body: L(`$${CURRENT_YEAR}.00 this year`)},
      events: [
        {at: 6.4, who: 'jo', pose: 'shrug', face: 'neutral', say: L('One dollar. Thanks, bank.')},
        {at: 13.0, who: 'jo', pose: 'thumbsUp', face: 'happy', say: L('They gave me a pen. Nice.')},
      ],
      freeze: {at: 19.4, stamp: L('SEASON 2: GARAGE SALE')},
    },
  ],
  next: L('Garage sale'),
  cta: {
    question: L('Current or savings: where is your money?'),
    prompt: L('Type CURRENT or SAVINGS in the comments!'),
  },
  disclaimer: L(`Made-up example: $${us(SUM)} for one year, example rates: ${CURRENT_PCT}% (current) and ${SAVINGS_PCT}% (savings), simple interest.\nNot financial advice.`),
  post: {
    title: L(`Same $${us(SUM)}: $${CURRENT_YEAR} or $${us(SAVINGS_YEAR)} a year?`),
    caption: L(
      `Same $${us(SUM)}, one year. A current account at ${CURRENT_PCT}% pays $${CURRENT_YEAR}. A savings account at ${SAVINGS_PCT}% pays $${us(SAVINGS_YEAR)}. Same bank, same money, a different rate. Check the rate on your account. What rate does yours pay? 👇`,
    ),
    hashtags: L('#savingsaccount #interest #money #savings #budgettips #animation #budgetbattle'),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms42 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
