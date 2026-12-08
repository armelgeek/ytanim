import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #45 — « The 50% off trap » (SAISON 3, premier épisode). FORMAT : BOUTIQUE (Jo), puis LEÇON (Max).
// Une veste à 120 $ en solde à 50 % : 60 $ « économisés » sur le papier. Jo en achète 3 par mois :
// 3 × 60 = 180 $ « économisés » sur le papier, et 180 $ réellement dépensés. Par an : 180 × 12 = 2 160 $ dépensés.
// Prix fictifs, calcul simple (pas de taux). Aucun mouvement de solde : les achats ne passent pas par les comptes des personnages.
// Soldes : Jo -120, Sam 826, Max 4 867 (inchangés).
// Budget Battle = version anglaise : les textes FR/ES reprennent l'anglais (non produits pour ce compte).

const L = (en: string) => ({en, fr: en, es: en});
const us = (v: number) => v.toLocaleString('en-US');
const FULL = 120; // prix plein, $
const SALE = 60; // prix soldé (50 %), $
const DEALS = 3; // soldes achetés par mois
const PAPER = FULL - SALE; // 60 $ « économisés » par solde
const MONTH = DEALS * SALE; // 180 $ dépensés par mois
const PAPER_MONTH = DEALS * PAPER; // 180 $ « économisés » par mois
const YEAR = MONTH * 12; // 2 160 $ dépensés par an
const JO_START = -120;
const SAM_START = 826;
const MAX_START = 4867;

export const spec: SeriesSpec = {
  id: 'ms45',
  n: 45,
  title: L('The 50% off trap'),
  start: {jo: JO_START, sam: SAM_START, max: MAX_START},
  expect: {jo: JO_START, sam: SAM_START, max: MAX_START},
  hook: {
    set: 'shop',
    style: 'cold',
    cast: ['jo'],
    beats: 12,
    poses: {jo: 'shrug'},
    faces: {jo: 'smug'},
    label: L('SALE · 50% OFF'),
    line: L(`SAVED $${PAPER}?`),
    question: L('Half price. Did you really save? {Ask Jo.}'),
    rewind: L('SALE DAY'),
  },
  scenes: [
    // ---------------------------------------------------------------- the sale (shop)
    {
      beats: 24,
      set: 'shop',
      cast: ['jo'],
      poses: {jo: 'thumbsUp'},
      faces: {jo: 'happy'},
      stamps: [{at: 1.5, until: 21.0, text: L('50% OFF'), x: 520, y: 470, size: 52, color: C.gold}],
      events: [
        {at: 0.6, who: 'jo', pose: 'thumbsUp', face: 'happy', say: L(`Jacket: $${us(FULL)}. Half price!`)},
        {at: 6.0, who: 'jo', pose: 'shrug', face: 'smug', say: L(`Now $${SALE}. Wow.`)},
        {at: 12.0, who: 'jo', pose: 'thumbsUp', face: 'happy', say: L(`I saved $${PAPER}!`)},
      ],
      captions: [{at: 17.0, len: 5.0, hl: C.gold, text: L(`Full price: $${us(FULL)}. Sale: {$${SALE}}.`)}],
    },
    // ---------------------------------------------------------------- three a month (bedroom, night)
    {
      beats: 22,
      set: 'bedroom',
      night: true,
      cast: ['jo'],
      poses: {jo: 'phone'},
      faces: {jo: 'smug'},
      events: [
        {at: 0.6, who: 'jo', pose: 'shrug', face: 'smug', say: L('Three sales this month.')},
        {at: 6.0, who: 'jo', pose: 'thumbsUp', face: 'happy', say: L(`Each one: $${PAPER} saved!`)},
        {at: 12.0, who: 'jo', pose: 'thumbsUp', face: 'happy', say: L(`So that is $${us(PAPER_MONTH)} saved.`)},
      ],
      captions: [{at: 17.0, len: 5.0, hl: C.gold, text: L(`Saved on paper: {$${us(PAPER_MONTH)} a month}.`)}],
    },
    // ---------------------------------------------------------------- the lesson (stage): saved on paper = spent
    {
      beats: 30,
      set: 'stage',
      cast: ['max'],
      pattern: 'rays',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE 50% TRAP'),
      subtitle: L('ONLY BUY WHAT YOU PLANNED'),
      cards: [
        {at: 1, who: 'jo', text: L(`Sale: $${PAPER} saved`), result: L(`$${SALE} spent`), good: false},
        {at: 3.6, who: 'max', text: L('No sale: $0'), result: L('$0 spent'), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('UNPLANNED SPENDING'), value: YEAR, suffix: L(' A YEAR')},
      captions: [
        {at: 12.6, len: 6.0, text: L(`${DEALS} deals × $${SALE} = {$${us(MONTH)} a month}.`)},
        {at: 22.4, len: 6.0, text: L('A sale only saves on what you planned.')},
      ],
    },
    // ---------------------------------------------------------------- the gag (shop): the bill
    {
      beats: 24,
      set: 'shop',
      cast: ['jo'],
      poses: {jo: 'phone'},
      faces: {jo: 'neutral'},
      notif: {at: 1.6, len: 4.6, app: L('BANK'), title: L('Card payments'), body: L(`$${us(MONTH)} this month`)},
      events: [
        {at: 6.4, who: 'jo', pose: 'shock', face: 'shock', say: L(`Wait. $${us(MONTH)} this month?`)},
        {at: 13.0, who: 'jo', pose: 'shrug', face: 'smug', say: L('But every one was on sale!')},
      ],
      freeze: {at: 19.4, stamp: L('SEASON 3: THE SALE')},
    },
  ],
  next: L('More money traps'),
  cta: {
    question: L('What was the last thing you bought on sale?'),
    prompt: L('Type it in the comments!'),
  },
  disclaimer: L(`Made-up example: a $${us(FULL)} jacket at 50% off, ${DEALS} sales a month, simple arithmetic.\nNot financial advice.`),
  post: {
    title: L(`Saved $${PAPER} or spent $${SALE}?`),
    caption: L(
      `Jo bought a jacket on sale: 50% off, so the sale "saved" $${PAPER} on paper. Three sales like that a month: $${us(MONTH)} spent every month, $${us(YEAR)} spent a year. A discount only saves money on what you were going to buy anyway. Would you have bought it at full price? 👇`,
    ),
    hashtags: L('#sales #discount #money #budgettips #personalfinance #animation #budgetbattle'),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms45 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
