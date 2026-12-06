import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #36 — « The fridge » (SAISON 2). FORMAT : COURSES → POUBELLE (Sam), puis LEÇON (Max).
// Sam achète 30 $ de nourriture par semaine (salade 8, lait 6, pain 5, plat préparé 4, yaourts 7) et tout finit à la poubelle.
// 30 × 52 = 1 560 $ par an. Max regarde le frigo avant de faire les courses : 15 $ par semaine, soit 780 $ par an.
// Écart : 780 $ par an. Leçon : vérifie ce que tu as déjà avant d'acheter.
// Soldes : Jo -120 (inchangé), Sam 856 → 826 (les courses de la semaine), Max 4 867 (inchangé).
// Budget Battle = version anglaise : les textes FR/ES reprennent l'anglais (non produits pour ce compte).

const L = (en: string) => ({en, fr: en, es: en});
const us = (v: number) => v.toLocaleString('en-US');
const WEEK_WASTE = 30; // $ de nourriture jetée par semaine (Sam)
const CHECKED = 15; // $ par semaine après un contrôle du frigo (Max)
const WEEKS = 52;
const YEAR_WASTE = WEEK_WASTE * WEEKS; // 1 560
const YEAR_CHECKED = CHECKED * WEEKS; // 780
const EXTRA = YEAR_WASTE - YEAR_CHECKED; // 780
const SAM_START = 856;

export const spec: SeriesSpec = {
  id: 'ms36',
  n: 36,
  title: L('The fridge'),
  start: {jo: -120, sam: SAM_START, max: 4867},
  expect: {jo: -120, sam: SAM_START - WEEK_WASTE, max: 4867},
  hook: {
    set: 'kitchen',
    style: 'cold',
    cast: ['sam'],
    beats: 12,
    poses: {sam: 'sad'},
    faces: {sam: 'sad'},
    label: L('FOOD · THIS WEEK'),
    line: L(`$${WEEK_WASTE} A WEEK`),
    question: L('Food bought, food binned. What does that cost? {Ask Sam.}'),
    rewind: L('SUNDAY'),
  },
  scenes: [
    // ---------------------------------------------------------------- Sam buys a week of food (supermarket)
    {
      beats: 24,
      set: 'supermarket',
      cast: ['sam'],
      poses: {sam: 'phone'},
      faces: {sam: 'happy'},
      itemStyle: 'spree',
      items: [
        {at: 2.0, icon: 'bag', label: L('Salad'), price: 8},
        {at: 5.0, icon: 'coffee', label: L('Milk'), price: 6},
        {at: 8.0, icon: 'bag', label: L('Bread'), price: 5},
        {at: 11.0, icon: 'pizza', label: L('Ready meal'), price: 4},
        {at: 14.0, icon: 'parcel', label: L('Yogurts'), price: 7},
      ],
      events: [
        {at: 0.6, who: 'sam', pose: 'thumbsUp', face: 'happy', say: L('Fresh food for the week!')},
        {at: 17.0, who: 'sam', pose: 'shrug', face: 'neutral', say: L('I will eat it all. Promise.')},
      ],
      captions: [{at: 19.0, len: 4.6, hl: C.red, text: L(`Sam: {$${WEEK_WASTE} of food} this week.`)}],
    },
    // ---------------------------------------------------------------- Sam opens the fridge (kitchen): into the bin
    {
      beats: 24,
      set: 'kitchen',
      cast: ['sam'],
      poses: {sam: 'sad'},
      faces: {sam: 'sad'},
      stamps: [{at: 1.5, until: 21.0, text: L(`$${WEEK_WASTE} IN THE BIN`), x: 520, y: 470, size: 52, color: C.red}],
      events: [
        {at: 0.6, who: 'sam', pose: 'shock', face: 'shock', say: L('Salad? Rotten.')},
        {at: 6.0, who: 'sam', pose: 'sad', face: 'sad', say: L('Bread? Hard as a rock.')},
        {at: 11.0, who: 'sam', pose: 'shrug', face: 'neutral', say: L('Ready meal? Expired.')},
        {at: 16.0, who: 'sam', pose: 'sad', face: 'sad', say: L('Every single week.')},
      ],
      captions: [{at: 18.0, len: 4.6, hl: C.red, text: L('Sam: {every item} goes in the bin.')}],
    },
    // ---------------------------------------------------------------- the lesson (stage): check before you shop
    {
      beats: 30,
      set: 'stage',
      cast: ['max'],
      pattern: 'rays',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE FRIDGE'),
      subtitle: L('CHECK BEFORE YOU SHOP'),
      cards: [
        {at: 1, who: 'sam', text: L(`Bin: $${WEEK_WASTE}/week`), result: L(`$${us(YEAR_WASTE)} a year`), good: false},
        {at: 3.6, who: 'max', text: L(`Check: $${CHECKED}/week`), result: L(`$${us(YEAR_CHECKED)} a year`), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('WASTE COSTS'), value: EXTRA, suffix: L(' EXTRA A YEAR')},
      captions: [
        {at: 12.6, len: 6.0, text: L(`${WEEKS} × $${WEEK_WASTE} = {$${us(YEAR_WASTE)}} a year.`)},
        {at: 22.4, len: 6.0, text: L('Look in the fridge first. Then shop.')},
      ],
    },
    // ---------------------------------------------------------------- the gag (kitchen): the yogurt notification
    {
      beats: 22,
      set: 'kitchen',
      cast: ['sam'],
      poses: {sam: 'sad'},
      faces: {sam: 'neutral'},
      notif: {at: 1.6, len: 4.6, app: L('FRIDGE'), title: L('Yogurt: expired'), body: L('3 months ago')},
      events: [
        {at: 6.4, who: 'sam', pose: 'shock', face: 'shock', act: 'tremble', actLen: 1.0, say: L('The yogurt is alive?!')},
        {at: 13.0, who: 'sam', pose: 'shrug', face: 'smug', say: L('I will eat it anyway.')},
      ],
      freeze: {at: 19.4, stamp: L('SEASON 2: THE SIDE GIG')},
    },
  ],
  next: L('Side gig'),
  cta: {
    question: L('How much food goes in your bin each week?'),
    prompt: L('Type your number in the comments!'),
  },
  disclaimer: L(`Made-up example: $${WEEK_WASTE} of food binned a week, $${CHECKED} with a fridge check first.\nNot financial advice.`),
  post: {
    title: L(`Food in the bin: $${us(YEAR_WASTE)} a year?`),
    caption: L(
      `Sam buys $${WEEK_WASTE} of food every week and it goes in the bin: $${us(YEAR_WASTE)} a year. Max checks the fridge before shopping: $${CHECKED} a week, $${us(YEAR_CHECKED)} a year. The gap is $${EXTRA}. How much food goes in your bin each week? 👇`,
    ),
    hashtags: L('#foodwaste #groceries #money #budgettips #personalfinance #animation #budgetbattle'),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms36 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
