import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #40 — « The shared pot » (SAISON 2). FORMAT : COLOCS (Jo, Sam), puis LEÇON (Max).
// Trois colocataires : 3 × 200 $ = 600 $ par mois dans une cagnotte fixe (courses + factures).
// Sans cagnotte : des IOU dans le chat. Jo doit 120 $ à Sam depuis mars : c'est le solde de Jo (-120), inchangé.
// Aucun mouvement de compte dans cet épisode : la cagnotte et les dettes sont racontées, pas débitées.
// Soldes : Jo -120, Sam 826, Max 4 867 (inchangés).
// Budget Battle = version anglaise : les textes FR/ES reprennent l'anglais (non produits pour ce compte).

const L = (en: string) => ({en, fr: en, es: en});
const us = (v: number) => v.toLocaleString('en-US');
const EACH = 200; // $ par personne et par mois
const PEOPLE = 3;
const POT = EACH * PEOPLE; // 600 $ par mois
const JO_OWES = 120; // $ dus à Sam depuis mars
const JO_START = -120;
const SAM_START = 826;
const MAX_START = 4867;

export const spec: SeriesSpec = {
  id: 'ms40',
  n: 40,
  title: L('The shared pot'),
  start: {jo: JO_START, sam: SAM_START, max: MAX_START},
  expect: {jo: JO_START, sam: SAM_START, max: MAX_START},
  hook: {
    set: 'kitchen',
    style: 'cold',
    cast: ['jo'],
    beats: 12,
    poses: {jo: 'shrug'},
    faces: {jo: 'smug'},
    label: L('BILLS · 3 ROOMMATES'),
    line: L(`$${POT} A MONTH`),
    question: L('Jo pays groceries. "I will pay you back." Ever? {Ask Sam.}'),
    rewind: L('MONTH END'),
  },
  scenes: [
    // ---------------------------------------------------------------- Jo buys the groceries (kitchen)
    {
      beats: 24,
      set: 'kitchen',
      cast: ['jo'],
      poses: {jo: 'thumbsUp'},
      faces: {jo: 'happy'},
      stamps: [{at: 1.5, until: 21.0, text: L('IOU IN THE CHAT'), x: 520, y: 470, size: 52, color: C.gold}],
      events: [
        {at: 0.6, who: 'jo', pose: 'thumbsUp', face: 'happy', say: L('Groceries? I will pay you back.')},
        {at: 6.0, who: 'jo', pose: 'shrug', face: 'smug', say: L('Put it in the chat.')},
        {at: 12.0, who: 'jo', pose: 'shrug', face: 'neutral', say: L('I always pay back. Almost.')},
      ],
      captions: [{at: 17.0, len: 5.0, hl: C.gold, text: L('Jo: {pays later}, in the chat.')}],
    },
    // ---------------------------------------------------------------- Sam reads the chat (bedroom, night)
    {
      beats: 22,
      set: 'bedroom',
      night: true,
      cast: ['sam'],
      poses: {sam: 'shrug'},
      faces: {sam: 'neutral'},
      notif: {at: 1.6, len: 4.6, app: L('CHAT'), title: L('Sam'), body: L('Jo, you still owe me $120.')},
      events: [
        {at: 6.4, who: 'sam', pose: 'shock', face: 'shock', say: L('Since March. I counted.')},
        {at: 13.0, who: 'sam', pose: 'shrug', face: 'neutral', say: L('The chat knows. Jo does not.')},
      ],
      captions: [{at: 17.0, len: 5.0, hl: C.red, text: L(`Sam: {$${JO_OWES} owed} since March.`)}],
    },
    // ---------------------------------------------------------------- the lesson (stage): a fixed pot
    {
      beats: 30,
      set: 'stage',
      cast: ['max'],
      pattern: 'rays',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE SHARED POT'),
      subtitle: L('PUT IT IN A POT'),
      cards: [
        {at: 1, who: 'jo', text: L('Chat: IOUs'), result: L('Who owes what?'), good: false},
        {at: 3.6, who: 'max', text: L(`$${EACH} each`), result: L(`$${us(POT)} a month`), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('THE POT'), value: POT, suffix: L(' A MONTH')},
      captions: [
        {at: 12.6, len: 6.0, text: L(`${PEOPLE} people × $${EACH} = {$${us(POT)} a month}.`)},
        {at: 22.4, len: 6.0, text: L('Pot: nobody owes anybody.')},
      ],
    },
    // ---------------------------------------------------------------- the gag (bank): the transfer is declined
    {
      beats: 24,
      set: 'bank',
      cast: ['jo'],
      poses: {jo: 'phone'},
      faces: {jo: 'neutral'},
      notif: {at: 1.6, len: 4.6, app: L('BANK'), title: L('Transfer declined'), body: L(`$${EACH} to the pot`)},
      events: [
        {at: 6.4, who: 'jo', pose: 'shock', face: 'shock', say: L('Declined?! I thought I was rich.')},
        {at: 13.0, who: 'jo', pose: 'shrug', face: 'smug', say: L('I will pay the pot. Next month.')},
      ],
      freeze: {at: 19.4, stamp: L('SEASON 2: THE RAISE')},
    },
  ],
  next: L('The raise'),
  cta: {
    question: L('Pot or chat: how do you split bills?'),
    prompt: L('Type POT or CHAT in the comments!'),
  },
  disclaimer: L(`Made-up example: ${PEOPLE} roommates, $${EACH} each a month, shared groceries and bills.\nNot financial advice.`),
  post: {
    title: L(`Roommate IOUs: $${JO_OWES} owed since March`),
    caption: L(
      `Three roommates, groceries and bills. Jo says "I will pay you back", and Sam keeps the count: $${JO_OWES} since March. A fixed pot fixes it: $${EACH} each, $${us(POT)} a month, and nobody keeps score. Do you split bills with a pot or in the chat? 👇`,
    ),
    hashtags: L('#roommates #sharedbills #money #budgettips #personalfinance #animation #budgetbattle'),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms40 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
