import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #37 — « Side gig » (SAISON 2). FORMAT : LIVRAISON (Jo), puis LEÇON (Max).
// Jo prend un petit boulot de livreur : 600 $ brut pour 40 heures, 60 $ de frais (essence, sac, forfait).
// Net : 600 − 60 = 540 $. Taux horaire net : 540 ÷ 40 = 13,50 $/h. Jo compte les heures en jours.
// Le virement de 600 $ arrive dans 14 jours : il n'est pas encore sur le compte, donc aucun solde ne bouge.
// Soldes : Jo -120, Sam 826, Max 4 867 (inchangés).
// Budget Battle = version anglaise : les textes FR/ES reprennent l'anglais (non produits pour ce compte).

const L = (en: string) => ({en, fr: en, es: en});
const GROSS = 600; // $ brut pour la semaine
const COSTS = 60; // $ de frais (essence, sac, forfait)
const HOURS = 40;
const NET = GROSS - COSTS; // 540
const PER_HOUR = NET / HOURS; // 13,50
const JO_START = -120;
const SAM_START = 826;
const MAX_START = 4867;

export const spec: SeriesSpec = {
  id: 'ms37',
  n: 37,
  title: L('Side gig'),
  start: {jo: JO_START, sam: SAM_START, max: MAX_START},
  expect: {jo: JO_START, sam: SAM_START, max: MAX_START},
  hook: {
    set: 'street',
    style: 'cold',
    cast: ['jo'],
    beats: 12,
    poses: {jo: 'thumbsUp'},
    faces: {jo: 'happy'},
    label: L(`SIDE GIG · ${HOURS} HOURS`),
    line: L(`$${GROSS} A WEEK`),
    question: L(`Delivery job: $${GROSS} for ${HOURS} hours. Good money? {Ask Jo.}`),
    rewind: L('MONDAY'),
  },
  scenes: [
    // ---------------------------------------------------------------- Jo takes the job (street)
    {
      beats: 24,
      set: 'street',
      cast: ['jo'],
      poses: {jo: 'thumbsUp'},
      faces: {jo: 'happy'},
      stamps: [{at: 1.5, until: 21.0, text: L(`$${GROSS} A WEEK`), x: 520, y: 470, size: 52, color: C.gold}],
      events: [
        {at: 0.6, who: 'jo', pose: 'thumbsUp', face: 'happy', say: L('Delivery job! Easy money!')},
        {at: 6.0, who: 'jo', pose: 'shrug', face: 'smug', say: L('Five days. Not bad.')},
        {at: 12.0, who: 'jo', pose: 'shrug', face: 'happy', say: L('Done. I will be rich!')},
      ],
      captions: [{at: 16.0, len: 5.6, hl: C.gold, text: L(`Jo: {$${GROSS} for the week}, before costs.`)}],
    },
    // ---------------------------------------------------------------- the costs (restaurant)
    {
      beats: 24,
      set: 'restaurant',
      cast: ['jo'],
      poses: {jo: 'phone'},
      faces: {jo: 'neutral'},
      events: [
        {at: 0.6, who: 'jo', pose: 'thumbsUp', face: 'happy', say: L('Fuel, bag, phone plan.')},
        {at: 6.0, who: 'jo', pose: 'shrug', face: 'neutral', say: L(`About $${COSTS} a week.`)},
        {at: 12.0, who: 'jo', pose: 'shock', face: 'shock', say: L('Wait. I forgot those!')},
      ],
      stamps: [{at: 1.5, until: 21.0, text: L(`COSTS: $${COSTS}`), x: 520, y: 470, size: 52, color: C.red}],
      captions: [{at: 17.0, len: 5.0, hl: C.red, text: L(`Jo: {forgot the $${COSTS} of costs}.`)}],
    },
    // ---------------------------------------------------------------- the lesson (stage): divide by the hours
    {
      beats: 30,
      set: 'stage',
      cast: ['max'],
      pattern: 'rays',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE SIDE GIG'),
      subtitle: L('DIVIDE BY THE HOURS'),
      cards: [
        {at: 1, who: 'jo', text: L(`Pay: $${GROSS}/week`), result: L('5 days!'), good: false},
        {at: 3.6, who: 'max', text: L(`Net: $${NET}/week`), result: L(`$${PER_HOUR.toFixed(2)}/hour`), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('AFTER COSTS'), value: NET, suffix: L(' A WEEK')},
      captions: [
        {at: 12.6, len: 6.0, text: L(`$${GROSS} − $${COSTS} costs = {$${NET} net}.`)},
        {at: 22.4, len: 6.0, text: L(`$${NET} ÷ ${HOURS} hours = {$${PER_HOUR.toFixed(2)} an hour}.`)},
      ],
    },
    // ---------------------------------------------------------------- the gag (bank): days vs hours
    {
      beats: 22,
      set: 'bank',
      cast: ['jo'],
      poses: {jo: 'phone'},
      faces: {jo: 'neutral'},
      notif: {at: 1.6, len: 4.6, app: L('BANK'), title: L('Pay in 14 days'), body: L(`$${GROSS}.00 gross`)},
      events: [
        {at: 6.4, who: 'jo', pose: 'shock', face: 'shock', say: L('Per hour?! I thought per day!')},
        {at: 13.0, who: 'jo', pose: 'shrug', face: 'smug', say: L('Five days, though. Still good.')},
      ],
      freeze: {at: 19.4, stamp: L('SEASON 2: THE SCOOTER')},
    },
  ],
  next: L('The scooter'),
  cta: {
    question: L('What does your side gig pay per hour?'),
    prompt: L('Type your hourly rate in the comments!'),
  },
  disclaimer: L(`Made-up example: $${GROSS} gross for ${HOURS} hours, $${COSTS} of costs.\nNot financial advice.`),
  post: {
    title: L(`Side gig: $${PER_HOUR.toFixed(2)} an hour after costs`),
    caption: L(
      `Jo takes a delivery side gig: $${GROSS} for ${HOURS} hours. After $${COSTS} of costs, that is $${NET}, or $${PER_HOUR.toFixed(2)} an hour. Jo counts hours in days. What does your side gig pay per hour, after costs? 👇`,
    ),
    hashtags: L('#sidehustle #gigwork #money #budgettips #personalfinance #animation #budgetbattle'),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms37 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
