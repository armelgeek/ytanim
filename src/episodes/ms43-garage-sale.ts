import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #43 — « Garage sale » (SAISON 2). FORMAT : VIDE-GRENIER (Jo), puis LEÇON (Max).
// 8 objets que Jo n'utilise plus. Prix fictifs : 40 + 25 + 30 + 60 + 25 + 20 + 15 + 25 = 240 $ en un samedi.
// Garder les objets = 0 $ rapporté. Les vendre = 240 $. Le gag : Jo vend le vélo de Max sans demander.
// La vente n'est pas versée sur un compte dans cet épisode : aucun mouvement de solde.
// Soldes : Jo -120, Sam 826, Max 4 867 (inchangés).
// Budget Battle = version anglaise : les textes FR/ES reprennent l'anglais (non produits pour ce compte).

const L = (en: string) => ({en, fr: en, es: en});
const us = (v: number) => v.toLocaleString('en-US');
const ITEMS = [40, 25, 30, 60, 25, 20, 15, 25]; // prix fictifs des 8 objets, en $
const ITEM_COUNT = ITEMS.length; // 8
const TOTAL = ITEMS.reduce((a, b) => a + b, 0); // 240
const JO_START = -120;
const SAM_START = 826;
const MAX_START = 4867;

export const spec: SeriesSpec = {
  id: 'ms43',
  n: 43,
  title: L('Garage sale'),
  start: {jo: JO_START, sam: SAM_START, max: MAX_START},
  expect: {jo: JO_START, sam: SAM_START, max: MAX_START},
  hook: {
    set: 'street',
    style: 'cold',
    cast: ['jo'],
    beats: 12,
    poses: {jo: 'shrug'},
    faces: {jo: 'smug'},
    label: L(`SATURDAY · ${ITEM_COUNT} ITEMS`),
    line: L(`$${TOTAL} SATURDAY`),
    question: L(`${ITEM_COUNT} things you never use. Keep, sell or give? {Ask Jo.}`),
    rewind: L('CLEAN-UP DAY'),
  },
  scenes: [
    // ---------------------------------------------------------------- the idea (street)
    {
      beats: 24,
      set: 'street',
      cast: ['jo'],
      poses: {jo: 'thumbsUp'},
      faces: {jo: 'happy'},
      stamps: [{at: 1.5, until: 21.0, text: L(`${ITEM_COUNT} UNUSED ITEMS`), x: 520, y: 470, size: 52, color: C.gold}],
      events: [
        {at: 0.6, who: 'jo', pose: 'thumbsUp', face: 'happy', say: L('Garage sale! Easy money!')},
        {at: 6.0, who: 'jo', pose: 'shrug', face: 'smug', say: L(`${ITEM_COUNT} things I never use.`)},
        {at: 12.0, who: 'jo', pose: 'thumbsUp', face: 'happy', say: L('Saturday, I am rich!')},
      ],
      captions: [{at: 17.0, len: 5.0, hl: C.gold, text: L(`Jo: {${ITEM_COUNT} things} never used.`)}],
    },
    // ---------------------------------------------------------------- the price tags (garage)
    {
      beats: 22,
      set: 'garage',
      cast: ['jo'],
      poses: {jo: 'phone'},
      faces: {jo: 'neutral'},
      events: [
        {at: 0.6, who: 'jo', pose: 'shrug', face: 'smug', say: L(`Vacuum, $${ITEMS[0]}. Watch, $${ITEMS[2]}.`)},
        {at: 6.0, who: 'jo', pose: 'thumbsUp', face: 'happy', say: L(`Bike, $${ITEMS[3]}! Max will not notice.`)},
        {at: 13.0, who: 'jo', pose: 'shrug', face: 'neutral', say: L('Price tags. Done.')},
      ],
      captions: [{at: 17.0, len: 5.0, hl: C.gold, text: L(`Made-up prices: {$${TOTAL} in total}.`)}],
    },
    // ---------------------------------------------------------------- the lesson (stage): sell, don't hoard
    {
      beats: 30,
      set: 'stage',
      cast: ['max'],
      pattern: 'rays',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('GARAGE SALE'),
      subtitle: L("SELL, DON'T HOARD"),
      cards: [
        {at: 1, who: 'jo', text: L('Keep them'), result: L('$0 back'), good: false},
        {at: 3.6, who: 'max', text: L('Sell them'), result: L(`$${us(TOTAL)} back`), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('ONE SATURDAY'), value: TOTAL, suffix: L(' SOLD')},
      captions: [
        {at: 12.6, len: 6.0, text: L(`${ITEM_COUNT} items, one Saturday: {$${us(TOTAL)}}.`)},
        {at: 22.4, len: 6.0, text: L('Unused stuff is money on a shelf.')},
      ],
    },
    // ---------------------------------------------------------------- the gag (street): the bike
    {
      beats: 24,
      set: 'street',
      cast: ['jo'],
      poses: {jo: 'phone'},
      faces: {jo: 'neutral'},
      notif: {at: 1.6, len: 4.6, app: L('SALES'), title: L('Bike sold'), body: L(`$${ITEMS[3]} cash`)},
      events: [
        {at: 6.4, who: 'jo', pose: 'shock', face: 'shock', say: L("Max's bike? Oops.")},
        {at: 13.0, who: 'jo', pose: 'shrug', face: 'smug', say: L('He said yes. Probably.')},
      ],
      freeze: {at: 19.4, stamp: L('SEASON 2: THE FINALE')},
    },
  ],
  next: L('Season 2 finale'),
  cta: {
    question: L('What would you sell this Saturday?'),
    prompt: L('Type your top item in the comments!'),
  },
  disclaimer: L(`Made-up example: ${ITEM_COUNT} unused items, made-up prices, $${us(TOTAL)} in one day.\nNot financial advice.`),
  post: {
    title: L(`${ITEM_COUNT} unused things: $${us(TOTAL)} in one Saturday`),
    caption: L(
      `Jo has ${ITEM_COUNT} things he never uses. One Saturday at a garage sale turns them into $${us(TOTAL)}. Keep them and it is $0 back. Jo also sells Max's bike without asking, so ask first. What would you sell first? 👇`,
    ),
    hashtags: L('#garagesale #declutter #money #budgettips #personalfinance #animation #budgetbattle'),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms43 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
