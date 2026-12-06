import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #33 — « The gym » (SAISON 2). FORMAT : UN PERSONNAGE + CALENDRIER (Jo), puis LEÇON (Max).
// Jo signe un abonnement à 40 $ par mois en prélèvement automatique et y va 2 fois par mois : 20 $ la séance.
// Max y va 8 fois : 5 $ la séance. Même salle, même prix ; ce qui change, c'est l'usage. Leçon : prix ÷ séances.
// Soldes : Jo 0 → -120 (3 mois de 40 $), Sam 916 (inchangé), Max 4 867 (inchangé).
// Budget Battle = version anglaise : les textes FR/ES reprennent l'anglais (non produits pour ce compte).

const L = (en: string) => ({en, fr: en, es: en});
const us = (v: number) => v.toLocaleString('en-US');
const FEE = 40;
const MONTHS = 3;
const VISITS_JO = 2; // par mois
const VISITS_MAX = 8; // par mois
const PER_JO = FEE / VISITS_JO; // 20
const PER_MAX = FEE / VISITS_MAX; // 5
const GAP = PER_JO - PER_MAX; // 15
const JO_END = -FEE * MONTHS; // -120

export const spec: SeriesSpec = {
  id: 'ms33',
  n: 33,
  title: L('The gym'),
  start: {jo: 0, sam: 916, max: 4867},
  expect: {jo: JO_END, sam: 916, max: 4867},
  hook: {
    set: 'studio',
    style: 'cold',
    cast: ['jo'],
    beats: 12,
    poses: {jo: 'thumbsUp'},
    faces: {jo: 'smug'},
    label: L('MEMBERSHIP · SEASON 2'),
    line: L(`$${FEE} A MONTH`),
    question: L(`The gym: $${FEE} a month. What does each visit cost? {Count them.}`),
    rewind: L('SIGN-UP DAY'),
  },
  scenes: [
    // ---------------------------------------------------------------- Jo signs the direct debit (bank)
    {
      beats: 20,
      set: 'bank',
      cast: ['jo'],
      poses: {jo: 'thumbsUp'},
      faces: {jo: 'smug'},
      events: [
        {at: 0.6, who: 'jo', pose: 'thumbsUp', face: 'smug', say: L(`Gym! $${FEE} a month. I am ready.`)},
        {at: 6.0, who: 'jo', pose: 'shrug', face: 'neutral', say: L('Auto-renew? Sure, whatever.')},
        {at: 12.0, who: 'jo', pose: 'fist', face: 'happy', say: L('Starting Monday!')},
      ],
      captions: [{at: 14.6, len: 5.0, hl: C.red, text: L(`Jo: {$${FEE} a month}, automatic.`)}],
    },
    // ---------------------------------------------------------------- Jo's calendar: three monthly payments (bedroom)
    {
      beats: 28,
      set: 'bedroom',
      cast: ['jo'],
      day: 1,
      dayLabel: L('MONTH'),
      poses: {jo: 'phone'},
      faces: {jo: 'neutral'},
      stamps: [{at: 1.5, until: 25.0, text: L(`$${FEE} / MONTH`), x: 760, y: 470, size: 46, color: C.red}],
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 0.8, who: 'jo', hold: null, pose: 'fist', face: 'happy', say: L('Gym day one! Look at me go.')},
        {at: 3.0, who: 'jo', day: 1, money: -FEE, face: 'neutral'},
        {at: 9.0, who: 'jo', day: 2, money: -FEE, face: 'sad'},
        {at: 12.0, who: 'jo', pose: 'shrug', face: 'smug', say: L('Two visits this month. Still worth it!')},
        {at: 15.0, who: 'jo', day: 3, money: -FEE, face: 'sad'},
        {at: 21.0, who: 'jo', pose: 'shock', face: 'shock', say: L('Every month?! Since when?')},
      ],
      captions: [{at: 22.6, len: 4.6, hl: C.red, text: L(`Jo: {-$${FEE * MONTHS} for 6 visits}.`)}],
    },
    // ---------------------------------------------------------------- the lesson (stage): price ÷ visits
    {
      beats: 30,
      set: 'stage',
      cast: ['max'],
      pattern: 'rays',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('COST PER VISIT'),
      subtitle: L('SAME GYM · SAME PRICE'),
      cards: [
        {at: 1, who: 'jo', text: L(`${VISITS_JO} visits a month`), result: L(`$${us(PER_JO)} a visit`), good: false},
        {at: 3.6, who: 'max', text: L(`${VISITS_MAX} visits a month`), result: L(`$${us(PER_MAX)} a visit`), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L(`SAME $${FEE} GYM`), value: GAP, suffix: L(' PER VISIT')},
      captions: [
        {at: 12.6, len: 6.0, text: L(`Price ÷ visits: {$${FEE} ÷ ${VISITS_JO} = $${PER_JO}}. {$${FEE} ÷ ${VISITS_MAX} = $${PER_MAX}}.`)},
        {at: 22.4, len: 6.0, text: L('Count your visits. Divide the bill.')},
      ],
    },
    // ---------------------------------------------------------------- the gag (café): the membership card
    {
      beats: 22,
      set: 'cafe',
      cast: ['jo'],
      poses: {jo: 'phone'},
      faces: {jo: 'neutral'},
      notif: {at: 1.6, len: 4.6, app: L('GYM'), title: L('Membership renewed'), body: L(`Next payment: $${FEE}.00`)},
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 6.4, who: 'jo', hold: null, pose: 'shrug', face: 'smug', say: L('I will go next month. Maybe.')},
        {at: 13.0, who: 'jo', pose: 'relaxed', face: 'smug', say: L('My gym card is a great coaster.')},
      ],
      freeze: {at: 19.4, stamp: L('SEASON 2: FREE TRIAL')},
    },
  ],
  next: L('Free trial'),
  cta: {
    question: L('How many visits a month? Be honest.'),
    prompt: L('Type your number of visits in the comments!'),
  },
  disclaimer: L(`Made-up example: $${FEE} a month, same visits each month.\nNot financial advice.`),
  post: {
    title: L(`Gym: $${FEE} a month. $${PER_JO} a visit or $${PER_MAX}?`),
    caption: L(
      `Jo's gym costs $${FEE} a month, auto-renewed. Two visits a month: $${PER_JO} a visit. Eight visits: $${PER_MAX} a visit. Same gym, same price. What changes is how often you go. How many visits a month do you make? 👇`,
    ),
    hashtags: L('#gym #money #budgettips #personalfinance #animation #budgetbattle'),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms33 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
