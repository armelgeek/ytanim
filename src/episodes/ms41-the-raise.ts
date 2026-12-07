import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {fvMonthly} from '../lib/finance';
import {C} from '../theme';

// MÊME SALAIRE #41 — « The raise » (SAISON 2). FORMAT : AUGMENTATION (Jo), puis LEÇON (Max).
// Rappel de la règle de la saison 1 (ms05) : la moitié de chaque augmentation va à l'épargne.
// Ici, c'est un virement automatique le jour de la paie. Jo, lui, dépense tout dans sa tête.
// +100 $ par mois ; 50 $ épargnés chaque mois à 5 % par an pendant 60 mois : fvMonthly(50, 5 %, 60) ≈ 3 400 $.
// Aucun mouvement de compte : l'augmentation n'est pas encore versée dans cet épisode.
// Soldes : Jo -120, Sam 826, Max 4 867 (inchangés).
// Budget Battle = version anglaise : les textes FR/ES reprennent l'anglais (non produits pour ce compte).

const L = (en: string) => ({en, fr: en, es: en});
const us = (v: number) => v.toLocaleString('en-US');
const RAISE = 100; // $ de plus par mois
const HALF = RAISE / 2; // 50 $ épargnés
const RATE_PCT = 5;
const YEARS = 5;
const FIVE_YEARS = Math.round(fvMonthly(HALF, RATE_PCT / 100, YEARS * 12)); // 3 400
const JO_START = -120;
const SAM_START = 826;
const MAX_START = 4867;

export const spec: SeriesSpec = {
  id: 'ms41',
  n: 41,
  title: L('The raise'),
  start: {jo: JO_START, sam: SAM_START, max: MAX_START},
  expect: {jo: JO_START, sam: SAM_START, max: MAX_START},
  hook: {
    set: 'office',
    style: 'cold',
    cast: ['jo'],
    beats: 12,
    poses: {jo: 'thumbsUp'},
    faces: {jo: 'happy'},
    label: L('PAYSLIP · NEW NUMBER'),
    line: L(`+$${RAISE} A MONTH`),
    question: L('Your boss says: +$100 a month. What do you do? {Ask Jo.}'),
    rewind: L('PAYDAY'),
  },
  scenes: [
    // ---------------------------------------------------------------- the news (office)
    {
      beats: 24,
      set: 'office',
      cast: ['jo'],
      poses: {jo: 'thumbsUp'},
      faces: {jo: 'happy'},
      stamps: [{at: 1.5, until: 21.0, text: L(`+$${RAISE} A MONTH`), x: 520, y: 470, size: 52, color: C.gold}],
      events: [
        {at: 0.6, who: 'jo', pose: 'thumbsUp', face: 'happy', say: L(`A raise! $${RAISE} more a month!`)},
        {at: 6.0, who: 'jo', pose: 'shrug', face: 'smug', say: L('Time to celebrate.')},
        {at: 12.0, who: 'jo', pose: 'shrug', face: 'smug', say: L('I deserve it.')},
      ],
      captions: [{at: 17.0, len: 5.0, hl: C.gold, text: L(`Jo: {+$${RAISE} a month} from payday.`)}],
    },
    // ---------------------------------------------------------------- the shopping list in his head (shop)
    {
      beats: 22,
      set: 'shop',
      cast: ['jo'],
      poses: {jo: 'phone'},
      faces: {jo: 'neutral'},
      events: [
        {at: 0.6, who: 'jo', pose: 'thumbsUp', face: 'happy', say: L('A new coat. Next payday!')},
        {at: 6.0, who: 'jo', pose: 'shrug', face: 'smug', say: L('And the gym. And a bike.')},
        {at: 13.0, who: 'jo', pose: 'shrug', face: 'neutral', say: L('The whole raise, in my head.')},
      ],
      captions: [{at: 17.0, len: 5.0, hl: C.red, text: L('Jo: {spent it} in his head.')}],
    },
    // ---------------------------------------------------------------- the lesson (stage): automatic half
    {
      beats: 30,
      set: 'stage',
      cast: ['max'],
      pattern: 'rays',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE RAISE'),
      subtitle: L('HALF GOES TO SAVINGS'),
      cards: [
        {at: 1, who: 'jo', text: L('Spend it all'), result: L('$0 saved'), good: false},
        {at: 3.6, who: 'max', text: L(`Auto: $${HALF}/month`), result: L(`$${us(FIVE_YEARS)} saved`), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('AUTO-SAVED'), value: FIVE_YEARS, suffix: L(' IN 5 YEARS')},
      captions: [
        {at: 12.6, len: 6.0, text: L(`$${HALF} × 60 months at ${RATE_PCT}% = {$${us(FIVE_YEARS)}}.`)},
        {at: 22.4, len: 6.0, text: L('Half the raise, on payday.')},
      ],
    },
    // ---------------------------------------------------------------- the gag (street): the payslip
    {
      beats: 24,
      set: 'street',
      cast: ['jo'],
      poses: {jo: 'phone'},
      faces: {jo: 'neutral'},
      notif: {at: 1.6, len: 4.6, app: L('PAYSLIP'), title: L('Next payday'), body: L(`+$${RAISE} a month`)},
      events: [
        {at: 6.4, who: 'jo', pose: 'shock', face: 'shock', say: L('First payslip? Already spent.')},
        {at: 13.0, who: 'jo', pose: 'shrug', face: 'smug', say: L('In my head. Does not count.')},
      ],
      freeze: {at: 19.4, stamp: L('SEASON 2: THE SAVINGS')},
    },
  ],
  next: L('The savings account'),
  cta: {
    question: L('Raise day: spend it or save half?'),
    prompt: L('Type SAVE or SPEND in the comments!'),
  },
  disclaimer: L(`Made-up example: $${RAISE} raise, $${HALF} saved each month at ${RATE_PCT}% a year for ${YEARS} years, monthly deposits.\nNot financial advice.`),
  post: {
    title: L(`A $${RAISE} raise: $0 or $${us(FIVE_YEARS)} in 5 years?`),
    caption: L(
      `Jo gets a $${RAISE} raise. Same rule as season 1: half goes to savings, and this time it is an automatic transfer on payday. $${HALF} a month at ${RATE_PCT}% for ${YEARS} years is $${us(FIVE_YEARS)}. Spend the whole raise and it is $0. Jo spent it in his head first. What do you do with a raise? 👇`,
    ),
    hashtags: L('#raise #salary #money #savings #budgettips #animation #budgetbattle'),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms41 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
