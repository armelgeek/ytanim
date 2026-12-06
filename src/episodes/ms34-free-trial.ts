import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #34 — « Free trial » (SAISON 2). FORMAT : CALENDRIER DE 8 JOURS (Sam), puis LEÇON (Max).
// Sam s'inscrit à un essai gratuit de 7 jours, puis 10 $ par mois. Il oublie d'annuler : le jour 8, 10 $ partent.
// Max met une alarme au jour 5 et annule : 0 $. Leçon : 10 × 12 = 120 $ par an, et tout se joue avant le jour 7.
// Soldes : Jo -120 (inchangé), Sam 916 → 906 (un prélèvement), Max 4 867 (inchangé).
// Budget Battle = version anglaise : les textes FR/ES reprennent l'anglais (non produits pour ce compte).

const L = (en: string) => ({en, fr: en, es: en});
const us = (v: number) => v.toLocaleString('en-US');
const TRIAL_DAYS = 7;
const PRICE = 10; // $ par mois après l'essai
const YEAR = PRICE * 12; // 120
const SAM_START = 916;

export const spec: SeriesSpec = {
  id: 'ms34',
  n: 34,
  title: L('Free trial'),
  start: {jo: -120, sam: SAM_START, max: 4867},
  expect: {jo: -120, sam: SAM_START - PRICE, max: 4867},
  hook: {
    set: 'shop',
    style: 'cold',
    cast: ['sam'],
    beats: 12,
    poses: {sam: 'shock'},
    faces: {sam: 'shock'},
    label: L(`FREE FOR ${TRIAL_DAYS} DAYS, THEN`),
    line: L(`$${PRICE} A MONTH`),
    question: L(`Free trial: $${PRICE} a month after 7 days. Cancel in time? {Most forget.}`),
    rewind: L('DAY 1'),
  },
  scenes: [
    // ---------------------------------------------------------------- Sam signs up (office)
    {
      beats: 20,
      set: 'office',
      cast: ['sam'],
      poses: {sam: 'phone'},
      faces: {sam: 'happy'},
      events: [
        {at: 0.6, who: 'sam', pose: 'thumbsUp', face: 'happy', say: L(`Free for ${TRIAL_DAYS} days? Yes please.`)},
        {at: 6.0, who: 'sam', pose: 'shrug', face: 'neutral', say: L('I will cancel before it ends.')},
        {at: 12.0, who: 'sam', pose: 'phone', face: 'smug', say: L('Reminder? Nah. I will remember.')},
      ],
      captions: [{at: 14.0, len: 5.6, hl: C.gold, text: L(`Sam: {${TRIAL_DAYS} days free}, then $${PRICE} a month.`)}],
    },
    // ---------------------------------------------------------------- Sam's 8-day calendar (bedroom)
    {
      beats: 28,
      set: 'bedroom',
      cast: ['sam'],
      day: 1,
      dayLabel: L('DAY'),
      poses: {sam: 'sad'},
      faces: {sam: 'neutral'},
      stamps: [{at: 1.5, until: 25.0, text: L(`$${PRICE} / MONTH`), x: 760, y: 470, size: 46, color: C.red}],
      events: [
        {at: 0, who: 'sam', hold: 'phone'},
        {at: 0.6, who: 'sam', hold: null, pose: 'thumbsUp', face: 'happy', say: L('Day 1. Free. Easy.')},
        {at: 3.0, who: 'sam', day: 3, face: 'neutral'},
        {at: 6.0, who: 'sam', day: 5, pose: 'shrug', face: 'neutral', say: L('Day 5. I should cancel.')},
        {at: 10.0, who: 'sam', day: 7, face: 'neutral', say: L('Day 7. Later.')},
        {at: 14.0, who: 'sam', day: 8, money: -PRICE, pose: 'shock', face: 'shock'},
        {at: 17.6, who: 'sam', pose: 'shock', face: 'shock', act: 'tremble', actLen: 1.0, say: L('Day 8? I was charged?!')},
      ],
      captions: [{at: 22.4, len: 4.6, hl: C.red, text: L(`Sam: {-$${PRICE} on day 8}.`)}],
    },
    // ---------------------------------------------------------------- the lesson (stage): cancel on day 5
    {
      beats: 30,
      set: 'stage',
      cast: ['max'],
      pattern: 'rays',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE FREE TRIAL'),
      subtitle: L(`CANCEL BEFORE DAY ${TRIAL_DAYS}`),
      cards: [
        {at: 1, who: 'sam', text: L('Forgot to cancel'), result: L(`-$${us(YEAR)} a year`), good: false},
        {at: 3.6, who: 'max', text: L('Cancelled on day 5'), result: L('$0'), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L(`${TRIAL_DAYS}-DAY TRIAL, THEN`), value: YEAR, suffix: L(' A YEAR')},
      captions: [
        {at: 12.6, len: 6.0, text: L(`$${PRICE} a month, forgotten: {$${us(YEAR)} a year}.`)},
        {at: 22.4, len: 6.0, text: L('Set the alarm for day 5. Cancel there.')},
      ],
    },
    // ---------------------------------------------------------------- the gag (café): the notification
    {
      beats: 22,
      set: 'cafe',
      cast: ['sam'],
      poses: {sam: 'phone'},
      faces: {sam: 'neutral'},
      notif: {at: 1.6, len: 4.6, app: L('APP'), title: L('Subscription started'), body: L(`$${PRICE}.00 per month`)},
      events: [
        {at: 0, who: 'sam', hold: 'phone'},
        {at: 6.4, who: 'sam', hold: null, pose: 'shrug', face: 'smug', say: L('I will cancel next month. Maybe.')},
        {at: 13.0, who: 'sam', pose: 'shock', face: 'shock', act: 'tremble', actLen: 1.0, say: L('Wait, my free week was last week?!')},
      ],
      freeze: {at: 19.4, stamp: L('SEASON 2: THE GIFT')},
    },
  ],
  next: L('The gift'),
  cta: {
    question: L('Ever paid for a free trial you forgot?'),
    prompt: L('Type YES or NO in the comments!'),
  },
  disclaimer: L(`Made-up example: $${PRICE} a month after a ${TRIAL_DAYS}-day free trial.\nNot financial advice.`),
  post: {
    title: L(`Free trial: $${PRICE} a month after ${TRIAL_DAYS} days`),
    caption: L(
      `Sam signed up for a ${TRIAL_DAYS}-day free trial. Day 8: $${PRICE} charged. Forget to cancel and it's $${us(YEAR)} a year. Set an alarm for day 5. Ever been caught? 👇`,
    ),
    hashtags: L('#freetrial #subscriptions #money #budgettips #personalfinance #animation #budgetbattle'),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms34 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
