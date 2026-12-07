import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #44 — « Season 2 finale » (SAISON 2, LE BILAN). FORMAT : TRIO (Jo, Sam, Max), puis LEÇON (Max).
// Un an après : les soldes n'ont pas bougé (Jo -120, Sam 826, Max 4 867). Le bilan porte sur les habitudes.
// Leçon de la saison : une dépense qui se répète. 30 $ par semaine × 52 = 1 560 $ par an (le gaspillage de ms36).
// Teaser saison 3 : générique (le backlog ne fixe pas encore son contenu).
// Soldes : Jo -120, Sam 826, Max 4 867 (inchangés).
// Budget Battle = version anglaise : les textes FR/ES reprennent l'anglais (non produits pour ce compte).

const L = (en: string) => ({en, fr: en, es: en});
const us = (v: number) => v.toLocaleString('en-US');
const WEEK = 30; // $ par semaine (ms36)
const YEAR = WEEK * 52; // 1 560
const JO_START = -120;
const SAM_START = 826;
const MAX_START = 4867;

export const spec: SeriesSpec = {
  id: 'ms44',
  n: 44,
  title: L('Season 2 finale'),
  start: {jo: JO_START, sam: SAM_START, max: MAX_START},
  expect: {jo: JO_START, sam: SAM_START, max: MAX_START},
  hook: {
    set: 'room',
    style: 'cold',
    cast: ['jo', 'sam', 'max'],
    beats: 12,
    poses: {jo: 'shrug', sam: 'thumbsUp', max: 'handUp'},
    faces: {jo: 'smug', sam: 'happy', max: 'happy'},
    label: L('SEASON 2 · FINALE'),
    line: L('SAME WALLETS'),
    question: L('Fourteen episodes of decisions. The wallets? {Ask Max.}'),
    rewind: L('ONE YEAR LATER'),
  },
  scenes: [
    // ---------------------------------------------------------------- the trio, one year later (room)
    {
      beats: 24,
      set: 'room',
      cast: ['jo', 'sam', 'max'],
      poses: {jo: 'shrug', sam: 'thumbsUp', max: 'handUp'},
      faces: {jo: 'smug', sam: 'happy', max: 'happy'},
      events: [
        {at: 0.6, who: 'jo', pose: 'shrug', face: 'smug', say: L('Still in the red. I am fine.')},
        {at: 6.0, who: 'sam', pose: 'thumbsUp', face: 'happy', say: L(`Still $${us(SAM_START)}. I checked.`)},
        {at: 12.0, who: 'max', pose: 'handUp', face: 'happy', say: L(`Still $${us(MAX_START)}. Still saving.`)},
      ],
      captions: [{at: 17.0, len: 5.0, hl: C.gold, text: L('Same wallets. {Different habits.}')}],
    },
    // ---------------------------------------------------------------- the lesson (stage): find the repeat
    {
      beats: 30,
      set: 'stage',
      cast: ['max'],
      pattern: 'rays',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('SEASON 2'),
      subtitle: L('FIND THE REPEAT'),
      cards: [
        {at: 1, who: 'jo', text: L(`One trip: $${WEEK}`), result: L(`$${WEEK}, once`), good: false},
        {at: 3.6, who: 'max', text: L(`Every week: $${WEEK}`), result: L(`$${us(YEAR)} a year`), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('ONE REPEAT'), value: YEAR, suffix: L(' A YEAR')},
      captions: [
        {at: 12.6, len: 6.0, text: L(`$${WEEK} a week × 52 = {$${us(YEAR)} a year}.`)},
        {at: 22.4, len: 6.0, text: L('Find the repeat. Then cut it.')},
      ],
    },
    // ---------------------------------------------------------------- the teaser (room, night)
    {
      beats: 22,
      set: 'roomNight',
      cast: ['jo', 'sam', 'max'],
      poses: {jo: 'thumbsUp', sam: 'shrug', max: 'handUp'},
      faces: {jo: 'happy', sam: 'neutral', max: 'smug'},
      events: [
        {at: 0.6, who: 'jo', pose: 'thumbsUp', face: 'happy', say: L('Season 3? Same roommates.')},
        {at: 6.0, who: 'sam', pose: 'shrug', face: 'neutral', say: L('Same numbers. Same chat.')},
        {at: 13.0, who: 'max', pose: 'handUp', face: 'smug', say: L('Same goal: save first.')},
      ],
      captions: [{at: 17.0, len: 5.0, hl: C.gold, text: L('Season 3: {same roommates}.')}],
    },
    // ---------------------------------------------------------------- the last gag (bank)
    {
      beats: 24,
      set: 'bank',
      cast: ['jo'],
      poses: {jo: 'phone'},
      faces: {jo: 'neutral'},
      notif: {at: 1.6, len: 4.6, app: L('BANK'), title: L('Overdraft'), body: L('Same as March')},
      events: [
        {at: 6.4, who: 'jo', pose: 'shrug', face: 'smug', say: L('Same as March. Stable!')},
        {at: 13.0, who: 'jo', pose: 'thumbsUp', face: 'happy', say: L('Stable is a kind of progress.')},
      ],
      freeze: {at: 19.4, stamp: L('SEASON 3: SOON')},
    },
  ],
  next: L('Season 3, soon'),
  cta: {
    question: L('Which season 2 episode changed you?'),
    prompt: L('Type its number in the comments!'),
  },
  disclaimer: L(`Made-up example: $${WEEK} a week for 52 weeks, one repeated purchase.\nNot financial advice.`),
  post: {
    title: L(`Season 2 in one number: $${us(YEAR)} a year`),
    caption: L(
      `Season 2: 14 episodes of small decisions. One repeat we found: $${WEEK} a week on food that goes in the bin, or $${us(YEAR)} a year. Same roommates, same wallets, different habits. Season 3 is coming. Which episode changed you most? 👇`,
    ),
    hashtags: L('#season2 #money #budgettips #personalfinance #animation #budgetbattle'),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms44 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
