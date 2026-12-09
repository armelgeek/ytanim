import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #11 — « The hidden fees ». Remplace l'épisode retiré par TikTok. Sans jeu, sans pari, sans hasard.
// FORMAT : TRIO (même pizza, qui paie les frais ?), puis LEÇON (Max).
// Pizza au menu : 18 $. Livraison 5 $, frais de service 3 $, pourboire 4 $ : 12 $ de frais, 30 $ au total.
// 8 commandes par mois : 8 × 12 = 96 $ par mois, soit 1 152 $ par an. Retrait : 0 $ de frais, 12 minutes à pied.
// Prix fictifs, calcul simple. Aucun mouvement de solde (les achats ne passent pas par les comptes des personnages).
// Soldes : Jo -120, Sam 826, Max 4 867 (inchangés). Version anglaise uniquement (textes FR/ES = anglais, comme ms45).

const L = (en: string) => ({en, fr: en, es: en});
const us = (v: number) => v.toLocaleString('en-US');
const PIZZA = 18; // prix au menu, $
const DELIVERY = 5; // frais de livraison, $
const SERVICE = 3; // frais de service, $
const TIP = 4; // pourboire, $
const FEES = DELIVERY + SERVICE + TIP; // 12 $ par commande
const TOTAL = PIZZA + FEES; // 30 $ au moment de payer
const ORDERS = 8; // commandes par mois
const MONTH = ORDERS * FEES; // 96 $ par mois
const YEAR = MONTH * 12; // 1 152 $ par an
const JO_START = -120;
const SAM_START = 826;
const MAX_START = 4867;

export const spec: SeriesSpec = {
  id: 'ms11',
  n: 11,
  title: L('The hidden fees'),
  start: {jo: JO_START, sam: SAM_START, max: MAX_START},
  expect: {jo: JO_START, sam: SAM_START, max: MAX_START},
  hook: {
    set: 'kitchen',
    style: 'cold',
    cast: ['jo'],
    beats: 12,
    poses: {jo: 'phone'},
    faces: {jo: 'happy'},
    label: L('PIZZA NIGHT'),
    line: L(`$${PIZZA} PIZZA?`),
    question: L(`Menu price: $${PIZZA}. Checkout total? {Watch.}`),
  },
  scenes: [
    // ---------------------------------------------------------------- the trio (room): same pizza, who pays the fees?
    {
      beats: 19,
      set: 'room',
      cast: ['jo', 'sam', 'max'],
      label: L('FRIDAY, 8 PM'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'relaxed', sam: 'relaxed', max: 'relaxed'},
      faces: {jo: 'happy', sam: 'neutral', max: 'smug'},
      events: [
        {at: 0.6, who: 'jo', len: 3.7, say: L('Pizza night! Delivery!')},
        {at: 5.6, who: 'sam', len: 4.3, say: L('Delivery? Only a few bucks.')},
        {at: 10.6, who: 'max', len: 3.0, say: L('Pick-up is free.')},
      ],
      captions: [{at: 13.6, len: 4.7, hl: C.gold, text: L('Same pizza. {Who pays the fees?}')}],
    },
    // ---------------------------------------------------------------- Jo: the app (bedroom, night)
    {
      beats: 20,
      set: 'bedroom',
      night: true,
      cast: ['jo'],
      poses: {jo: 'phone'},
      faces: {jo: 'happy'},
      events: [
        {at: 0.6, who: 'jo', pose: 'phone', face: 'happy', len: 3.4, say: L('Delivery in 30 min!')},
        {at: 4.6, who: 'jo', pose: 'thumbsUp', face: 'happy', len: 3.2, say: L(`Pizza: $${PIZZA}. Done!`)},
        {at: 14.0, who: 'jo', pose: 'shock', face: 'shock', len: 3.0, say: L(`Wait. $${TOTAL}?!`)},
      ],
      notif: {at: 8.6, len: 4.6, app: L('PIZZA APP'), title: L(`Total: $${TOTAL}.00`), body: L(`Fees and tip: $${FEES}`)},
      captions: [{at: 14.6, len: 5.0, hl: C.red, text: L(`$${PIZZA} on the menu. {$${TOTAL} at checkout.}`)}],
    },
    // ---------------------------------------------------------------- Sam: "only $12" (office)
    {
      beats: 18,
      set: 'office',
      cast: ['sam'],
      poses: {sam: 'phone'},
      faces: {sam: 'neutral'},
      events: [
        {at: 0.6, who: 'sam', pose: 'phone', face: 'neutral', len: 3.5, say: L(`Fees? It's only $${FEES}.`)},
        {at: 5.6, who: 'sam', pose: 'shrug', face: 'smug', len: 3.6, say: L(`Only $${FEES}. Every time.`)},
      ],
      captions: [{at: 11.0, len: 6.4, hl: C.green, text: L(`"Only $${FEES}" × ${ORDERS} orders = {$${us(MONTH)} a month}.`)}],
    },
    // ---------------------------------------------------------------- Max: the pick-up (street)
    {
      beats: 18,
      set: 'street',
      cast: ['max'],
      poses: {max: 'relaxed'},
      faces: {max: 'happy'},
      events: [
        {at: 0.6, who: 'max', pose: 'relaxed', face: 'happy', len: 4.5, say: L('Pick-up: 12 minutes on foot.')},
        {at: 6.0, who: 'max', pose: 'thumbsUp', face: 'happy', len: 3.4, say: L('Hot pizza, no fees.')},
      ],
      captions: [{at: 11.0, len: 6.4, hl: C.green, text: L(`Pick-up: $${PIZZA} total. Fees: {$0}.`)}],
    },
    // ---------------------------------------------------------------- the lesson (stage, Max)
    {
      beats: 28,
      set: 'stage',
      cast: ['max'],
      pattern: 'rays',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE HIDDEN FEES'),
      subtitle: L('THE MENU IS NOT THE TOTAL'),
      cards: [
        {at: 1, who: 'jo', text: L('Delivery & fees'), result: L(`+$${FEES}`), good: false},
        {at: 3.6, who: 'sam', text: L(`"Only $${FEES}"`), result: L(`×${ORDERS} = $${us(MONTH)}`), good: false},
        {at: 6.2, who: 'max', text: L('Pick-up'), result: L('$0 fees'), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('FEES AND TIPS'), value: YEAR, suffix: L(' A YEAR')},
      captions: [
        {at: 12.6, len: 6.0, text: L(`${ORDERS} orders × $${FEES} = {$${us(MONTH)} a month}.`)},
        {at: 22.4, len: 5.0, text: L('Check the total, not the menu.')},
      ],
    },
    // ---------------------------------------------------------------- the gag (street, Jo and Max): the promo
    {
      beats: 26,
      set: 'street',
      cast: ['jo', 'max'],
      poses: {jo: 'phone', max: 'crossArms'},
      faces: {jo: 'neutral', max: 'smug'},
      notif: {at: 1.6, len: 4.6, app: L('PIZZA APP'), title: L('Order again: 20% off!'), body: L('Your next pizza')},
      events: [
        {at: 6.4, who: 'jo', pose: 'shock', face: 'shock', len: 4.0, say: L('20% off! Ordering again!')},
        {at: 11.6, who: 'max', pose: 'crossArms', face: 'smug', len: 4.5, say: L(`20% off saves $6. Fees: $${FEES}.`)},
        {at: 16.6, who: 'jo', pose: 'shrug', face: 'smug', len: 3.6, say: L('Cheaper than cooking!')},
      ],
      freeze: {at: 21.0, stamp: L('TO BE CONTINUED…')},
    },
  ],
  next: L('The new car'),
  cta: {
    question: L('What fees did you pay on your last order?'),
    prompt: L('Type the total in the comments!'),
  },
  disclaimer: L(
    `Made-up example: an $${PIZZA} pizza, $${DELIVERY} delivery, $${SERVICE} service fee, $${TIP} tip, ${ORDERS} orders a month.\nSimple arithmetic. Not financial advice.`,
  ),
  post: {
    title: L(`The $${PIZZA} pizza costs $${TOTAL}`),
    caption: L(
      `Jo orders an $${PIZZA} pizza. The app adds $${DELIVERY} delivery, $${SERVICE} service and a $${TIP} tip: $${TOTAL} at checkout. Sam: "Only $${FEES}, every time." Eight orders a month: $${us(MONTH)}, or $${us(YEAR)} a year. Max picks it up: $0 in fees. The menu price is not the total. How much did you pay in fees last month? 👇`,
    ),
    hashtags: L('#food #delivery #moneytips #money #personalfinance #animation #budgetbattle'),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms11 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
