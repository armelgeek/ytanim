import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #32 — « L'assurance auto » (SAISON 2). FORMAT : MAUVAIS CONSEIL PUIS BON CONSEIL (Jo, puis Max).
// Sam reçoit l'avis de renouvellement : 612 $ par an, reconduit sans y penser. Jo : « on ne compare jamais ».
// Max compare en 20 minutes : même couverture, 384 $. Leçon : comparer à chaque échéance, 228 $ de moins par an.
// Soldes : Jo 0 (inchangé), Sam 1 300 → 916 (assurance 384), Max 4 867 (inchangé).
// Budget Battle = version anglaise : les textes FR/ES reprennent l'anglais (non produits pour ce compte).

const L = (en: string) => ({en, fr: en, es: en});
const us = (v: number) => v.toLocaleString('en-US');
const RENEW = 612;
const BEST = 384;
const SAVED = RENEW - BEST; // 228
const SAVED_MONTH = Math.round(SAVED / 12); // 19
const SAM_START = 1300;
const SAM_END = SAM_START - BEST; // 916

export const spec: SeriesSpec = {
  id: 'ms32',
  n: 32,
  title: L('Car insurance'),
  start: {jo: 0, sam: SAM_START, max: 4867},
  expect: {jo: 0, sam: SAM_END, max: 4867},
  hook: {
    set: 'street',
    style: 'cold',
    cast: ['sam'],
    beats: 12,
    poses: {sam: 'sad'},
    faces: {sam: 'sad'},
    label: L('RENEWAL NOTICE'),
    line: L(`$${us(RENEW)} A YEAR`),
    question: L(`Same car, same cover: $${us(RENEW)} or $${us(BEST)}? {Compare or just renew?}`),
    rewind: L('NOVEMBER'),
  },
  scenes: [
    // ---------------------------------------------------------------- Jo's bad advice (garage)
    {
      beats: 20,
      set: 'garage',
      cast: ['sam', 'jo'],
      poses: {sam: 'sad', jo: 'thumbsUp'},
      faces: {sam: 'sad', jo: 'smug'},
      events: [
        {at: 0.4, who: 'sam', say: L(`Renewal: $${us(RENEW)}. Should I compare?`)},
        {at: 6.0, who: 'jo', pose: 'thumbsUp', face: 'smug', say: L('Never compare! It is a hassle. Just renew.')},
        {at: 13.0, who: 'sam', pose: 'shrug', face: 'neutral', say: L('Hmm. Okay… fine.')},
      ],
      captions: [{at: 13.2, len: 5.4, hl: C.red, text: L(`Jo: {never compare}. Renew, and pay $${us(RENEW)}.`)}],
    },
    // ---------------------------------------------------------------- Max's good advice (office): Sam switches, $384
    {
      beats: 24,
      set: 'office',
      cast: ['sam', 'max'],
      wallets: 0,
      itemStyle: 'quick',
      poses: {sam: 'phone', max: 'pointUp'},
      faces: {sam: 'neutral', max: 'smug'},
      items: [{at: 13.0, icon: 'car', label: L('Car insurance'), price: BEST, side: -1}],
      events: [
        {at: 0, who: 'sam', hold: 'phone'},
        {at: 0.4, who: 'max', pose: 'pointUp', face: 'smug', say: L('Compare first: same cover, 20 minutes.')},
        {at: 5.2, who: 'sam', hold: null, pose: 'shock', face: 'shock', say: L(`It’s $${us(BEST)}!`)},
        {at: 9.0, who: 'sam', pose: 'thumbsUp', face: 'happy', say: L('Same cover. I’m switching.')},
        {at: 15.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
      ],
      captions: [{at: 17.6, len: 5.6, hl: C.green, text: L(`Sam: {$${us(BEST)} instead of $${us(RENEW)}}.`)}],
    },
    // ---------------------------------------------------------------- the lesson (stage)
    {
      beats: 30,
      set: 'stage',
      cast: ['max'],
      pattern: 'rays',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('SAME CAR, SAME COVER'),
      subtitle: L('COMPARE EVERY RENEWAL'),
      cards: [
        {at: 1, who: 'jo', text: L('Auto-renewed'), result: L(`-$${us(RENEW)}`), good: false},
        {at: 3.6, who: 'max', text: L('Compared'), result: L(`-$${us(BEST)}`), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('SAVED BY COMPARING'), value: SAVED, suffix: L(' A YEAR')},
      captions: [
        {at: 12.6, len: 9.0, text: L(`That is {$${us(SAVED_MONTH)} a month}, for 20 minutes once a year.`)},
        {at: 22.4, len: 7.0, text: L('Put the renewal date in your calendar.')},
      ],
    },
    // ---------------------------------------------------------------- the gag (kitchen): Jo's next-year plan
    {
      beats: 24,
      set: 'kitchen',
      cast: ['jo'],
      poses: {jo: 'phone'},
      faces: {jo: 'neutral'},
      notif: {at: 1.6, len: 5.0, app: L('INSURANCE'), title: L('Time to compare!'), body: L('Your renewal is next year.')},
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 7.0, who: 'jo', hold: null, pose: 'shrug', face: 'smug', say: L('I’ll compare next year. Maybe 2031.')},
        {at: 13.4, who: 'jo', pose: 'shock', face: 'shock', act: 'tremble', actLen: 1.2, say: L('Wait… the gym renews too?!')},
      ],
      freeze: {at: 19.4, stamp: L('SEASON 2: THE GYM')},
    },
  ],
  next: L('The gym'),
  cta: {
    question: L('$612 or $384? Would you switch?'),
    prompt: L('Type SWITCH or RENEW in the comments!'),
  },
  disclaimer: L(`Made-up example: car insurance, same cover, one year.\nNot financial advice.`),
  post: {
    title: L(`Same car, same cover: $${us(RENEW)} or $${us(BEST)}?`),
    caption: L(
      `Sam's car insurance renewed at $${us(RENEW)} a year, by default. Compare in 20 minutes: $${us(BEST)} for the same cover. That's $${us(SAVED)} a year, $${SAVED_MONTH} a month. Would you switch? 👇`,
    ),
    hashtags: L('#carinsurance #money #budgettips #personalfinance #animation #budgetbattle'),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms32 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
