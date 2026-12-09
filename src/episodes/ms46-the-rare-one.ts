import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #46 — « The rare one ». Remplace ms11 (retiré par TikTok). FORMAT : BOUTIQUE (Jo), puis LEÇON (Max).
// Une boîte mystère à 12 $ : la figurine rare sort 1 fois sur 12, à chaque boîte. En moyenne 12 boîtes, soit 12 × 12 = 144 $.
// Jo croit qu'elle est « due » après 11 doublons : chaque boîte est indépendante. Sam achète la figurine d'occasion : 15 $.
// Prix fictifs, calcul simple (une moyenne, pas une garantie). Aucune mise sur un résultat : on achète un objet, le hasard
// choisit lequel. Aucun mouvement de solde (les achats ne passent pas par les comptes des personnages).
// Soldes : Jo -120, Sam 826, Max 4 867 (inchangés). Version anglaise uniquement (textes FR/ES = anglais, comme ms45).

const L = (en: string) => ({en, fr: en, es: en});
const us = (v: number) => v.toLocaleString('en-US');
const BOX = 12; // prix d'une boîte, $
const ONE_IN = 12; // la figurine rare sort 1 fois sur 12 boîtes
const AVG = BOX * ONE_IN; // coût moyen de la rare : 144 $
const DUPES = 11; // doublons avant la douzième boîte
const DUPES_COST = DUPES * BOX; // 132 $
const FIGURE = 15; // la même figurine d'occasion, $
const JO_START = -120;
const SAM_START = 826;
const MAX_START = 4867;

export const spec: SeriesSpec = {
  id: 'ms46',
  n: 46,
  title: L('The rare one'),
  start: {jo: JO_START, sam: SAM_START, max: MAX_START},
  expect: {jo: JO_START, sam: SAM_START, max: MAX_START},
  hook: {
    set: 'street',
    style: 'cold',
    cast: ['jo'],
    beats: 12,
    poses: {jo: 'spend'},
    faces: {jo: 'happy'},
    label: L('BLIND BOX'),
    line: L('THE RARE ONE?'),
    question: L(`$${BOX} a box. Rare one: 1 in ${ONE_IN}. Total cost? {Guess.}`),
  },
  scenes: [
    // ---------------------------------------------------------------- the box (shop, Jo)
    {
      beats: 20,
      set: 'shop',
      cast: ['jo'],
      poses: {jo: 'spend'},
      faces: {jo: 'happy'},
      stamps: [{at: 1.0, until: 19.0, text: L(`$${BOX} PER BOX`), x: 520, y: 470, size: 52, color: C.gold}],
      events: [
        {at: 0.6, who: 'jo', pose: 'spend', face: 'happy', say: L(`One blind box: $${BOX}!`)},
        {at: 5.6, who: 'jo', pose: 'shrug', face: 'neutral', say: L('Not the rare one.')},
        {at: 10.6, who: 'jo', pose: 'spendLow', face: 'happy', say: L('OK, one more!')},
      ],
      captions: [{at: 13.0, len: 6.0, hl: C.gold, text: L(`Each box: $${BOX}, {1 chance in ${ONE_IN}} of the rare one.`)}],
    },
    // ---------------------------------------------------------------- the chase (bedroom, night, Jo)
    {
      beats: 22,
      set: 'bedroom',
      night: true,
      cast: ['jo'],
      poses: {jo: 'shock'},
      faces: {jo: 'tired'},
      props: [
        {icon: 'bag', x: 170, scale: 1.8, from: 0.5},
        {icon: 'bag', x: 300, scale: 1.8, from: 2.0},
        {icon: 'bag', x: 800, scale: 1.8, from: 4.0},
      ],
      events: [
        {at: 0.6, who: 'jo', pose: 'shock', face: 'tired', say: L(`${DUPES} boxes. Not rare.`)},
        {at: 5.6, who: 'jo', pose: 'proud', face: 'happy', say: L('So the rare one is DUE!')},
        {at: 11.0, who: 'jo', pose: 'spend', face: 'happy', say: L('Twelfth box. It is due!')},
      ],
      captions: [{at: 14.6, len: 6.0, hl: C.red, text: L(`${DUPES} boxes = {$${us(DUPES_COST)}}. Rare: 0.`)}],
    },
    // ---------------------------------------------------------------- the other way (cafe, Sam)
    {
      beats: 18,
      set: 'cafe',
      cast: ['sam'],
      poses: {sam: 'phone'},
      faces: {sam: 'neutral'},
      events: [
        {at: 0.6, who: 'sam', pose: 'phone', face: 'neutral', len: 3.2, say: L('I want the figure. Not the box.')},
        {at: 6.0, who: 'sam', pose: 'thumbsUp', face: 'happy', say: L(`Same figure, second-hand: $${FIGURE}.`)},
        {at: 11.4, who: 'sam', pose: 'shrug', face: 'smug', say: L(`Done. No ${ONE_IN} boxes.`)},
      ],
      captions: [{at: 11.0, len: 7.0, hl: C.green, text: L(`Buy the figure you want: {$${FIGURE}}.`)}],
    },
    // ---------------------------------------------------------------- the lesson (stage, Max): the average, and the fallacy
    {
      beats: 30,
      set: 'stage',
      cast: ['max'],
      pattern: 'rays',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE RARE ONE'),
      subtitle: L(`EVERY BOX: 1 IN ${ONE_IN}, EVERY TIME`),
      cards: [
        {at: 1, who: 'jo', text: L(`About ${ONE_IN} boxes`), result: L(`$${us(AVG)}`), good: false},
        {at: 3.6, who: 'sam', text: L('Buy the figure'), result: L(`$${FIGURE}`), good: true},
        {at: 6.2, who: 'jo', text: L('It is due!'), result: L(`still 1 in ${ONE_IN}`), good: false},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('THE RARE ONE COSTS'), value: AVG, suffix: L(' ON AVERAGE')},
      captions: [
        {at: 12.6, len: 6.0, text: L(`${ONE_IN} boxes × $${BOX} = {$${us(AVG)}}.`)},
        {at: 22.4, len: 6.4, text: L(`A box does not remember the last ${DUPES}.`)},
      ],
    },
    // ---------------------------------------------------------------- the gag (street, Jo): the next drop
    {
      beats: 22,
      set: 'street',
      cast: ['jo'],
      poses: {jo: 'phone'},
      faces: {jo: 'neutral'},
      notif: {at: 1.6, len: 4.6, app: L('BOXES'), title: L(`New series: 1 rare in ${ONE_IN}`), body: L('Drops tomorrow!')},
      events: [
        {at: 6.4, who: 'jo', pose: 'shock', face: 'shock', len: 3.2, say: L('Tomorrow! I have to buy it!')},
        {at: 13.0, who: 'jo', pose: 'shrug', face: 'smug', len: 3.0, say: L('Just one box. It is due!')},
      ],
      freeze: {at: 19.4, stamp: L('SEASON 3: THE CHASE')},
    },
  ],
  next: L('More money traps'),
  cta: {
    question: L('How many boxes before the rare one?'),
    prompt: L('Type your number in the comments!'),
  },
  disclaimer: L(`Made-up example: a $${BOX} blind box, 1 rare figure in ${ONE_IN} boxes (average). Simple arithmetic.\nNot financial advice.`),
  post: {
    title: L(`The rare figure: $${FIGURE} or $${us(AVG)}?`),
    caption: L(
      `Jo buys blind boxes at $${BOX} each. The rare figure is 1 in ${ONE_IN} boxes, so on average it costs $${us(AVG)}. After ${DUPES} duplicates, Jo says the rare one is "due". It is not: each box is 1 in ${ONE_IN}, every time. Sam buys the same figure directly for $${FIGURE}. How many boxes before the rare one? 👇`,
    ),
    hashtags: L('#blindbox #shopping #moneytips #money #personalfinance #animation #budgetbattle'),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms46 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
