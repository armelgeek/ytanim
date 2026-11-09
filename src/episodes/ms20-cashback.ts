import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #20 — « Le cashback ». FORMAT : LE TICKET DE CAISSE (chaque achat se termine sur le ticket,
// remise comprise). Ouverture à froid au supermarché avec Jo seul, sans rembobinage. Times in BEATS (112 BPM).
//   Jo  : 60 € d'achats qu'il n'avait pas prévus pour 5 % de remise = 3 € -> perte nette 57 €. 300 - 60 + 3 = 243.
//   Sam : ses courses prévues (80 €) + l'option premium de l'appli (5 €/mois) pour 5 % au lieu de 2 % : 4 € de
//         remise -> l'option lui coûte 1 € de plus qu'elle ne rapporte. 300 - 80 - 5 + 4 = 219.
//   Max : ses courses de la liste (80 €), appli gratuite : 2 € de remise. 300 - 80 + 2 = 222.

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const JO_BUYS = [25, 20, 15];
const JO_SPENT = JO_BUYS.reduce((a, b) => a + b, 0); // 60
const JO_BACK = Math.round(JO_SPENT * 0.05); // 3
const GROCERIES = 80;
const PREMIUM = 5;
const SAM_BACK = Math.round(GROCERIES * 0.05); // 4
const MAX_BACK = 2; // free app on the planned list
const GAG_SPENT = 240;
const GAG_BACK = Math.round(GAG_SPENT * 0.05); // 12
const fr = (v: number) => v.toLocaleString('fr-FR').replace(/\s/g, ' ');
const sg = (v: number) => (v > 0 ? '+' : v < 0 ? '-' : '');
const amt = (v: number) => L(`${sg(v)}$${Math.abs(v)}`, `${sg(v)}${fr(Math.abs(v))} €`, `${sg(v)}${Math.abs(v)} €`);
const TICKET = L('RECEIPT', 'TICKET', 'TICKET');

export const spec: SeriesSpec = {
  id: 'ms20',
  n: 20,
  title: L('Cashback', 'Le cashback', 'El cashback'),
  start: {jo: 300, sam: 300, max: 300},
  expect: {jo: 300 - JO_SPENT + JO_BACK, sam: 300 - GROCERIES - PREMIUM + SAM_BACK, max: 300 - GROCERIES + MAX_BACK},
  hook: {
    set: 'supermarket',
    cast: ['jo'],
    style: 'cold',
    poses: {jo: 'phone'},
    faces: {jo: 'happy'},
    line: L(`“I EARNED $${JO_BACK}!”`, `« J’AI GAGNÉ ${JO_BACK} € ! »`, `«¡HE GANADO ${JO_BACK} €!»`),
    label: L('CASHBACK', 'CASHBACK', 'CASHBACK'),
    question: L('How much did Jo {really} earn?', 'Combien Jo a {vraiment} gagné ?', '¿Cuánto ganó Jo {de verdad}?'),
  },
  scenes: [
    // ---------------------------------------------------------------- the miracle app (flat, trio)
    {
      beats: 17,
      set: 'room',
      cast: ['jo', 'max', 'sam'],
      label: L('THE MIRACLE APP', 'L’APPLI MIRACLE', 'LA APP MILAGROSA'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'phone', max: 'crossArms', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'neutral', sam: 'happy'},
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 0.6, who: 'jo', say: L('This app pays back 5% of everything!', 'Cette appli rembourse 5 % de tout !', '¡Esta app devuelve el 5 % de todo!')},
        {at: 6.0, who: 'sam', pose: 'handUp', face: 'happy', say: L('Earn money by spending?!', 'Gagner en dépensant ?!', '¿¡Ganar gastando!?')},
        {at: 10.2, who: 'max', facing: -1, pose: 'handUp', face: 'smug', say: L('Depends on what you buy.', 'Ça dépend de ce que tu achètes.', 'Depende de lo que compres.')},
      ],
    },
    // ---------------------------------------------------------------- Jo: buying to earn (supermarket)
    {
      beats: 20,
      set: 'supermarket',
      cast: ['jo'],
      itemStyle: 'quick',
      poses: {jo: 'fist'},
      faces: {jo: 'happy'},
      items: [
        {at: 2.6, icon: 'headphones', label: L('Earbuds (on sale)', 'Écouteurs (en promo)', 'Auriculares (oferta)'), price: JO_BUYS[0], side: 1},
        {at: 4.0, icon: 'bag', label: L('Scented candle', 'Bougie parfumée', 'Vela aromática'), price: JO_BUYS[1], side: -1},
        {at: 5.4, icon: 'book', label: L('Recipe book', 'Livre de recettes', 'Libro de recetas'), price: JO_BUYS[2], side: 1},
      ],
      events: [
        {at: 0.2, who: 'jo', act: 'dance', actLen: 2, say: L('The more I buy, the more I earn!', 'Plus j’achète, plus je gagne !', '¡Cuanto más compro, más gano!')},
        {at: 7.6, who: 'jo', money: JO_BACK, pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
        {at: 12.6, who: 'jo', pose: 'shrug', face: 'neutral'},
      ],
      receipt: {at: 9.4, title: TICKET},
      stamps: [{at: 7.8, until: 12.4, text: L(`+$${JO_BACK} CASHBACK`, `+${JO_BACK} € DE CASHBACK`, `+${JO_BACK} € DE CASHBACK`), x: 760, y: 470, size: 48, rot: -10, color: C.green}],
      captions: [{at: 12.8, len: 7, hl: C.red, text: L(`He spent {$${JO_SPENT}} to “earn” {$${JO_BACK}}.`, `Il a dépensé {${JO_SPENT} €} pour « gagner » {${JO_BACK} €}.`, `Gastó {${JO_SPENT} €} para «ganar» {${JO_BACK} €}.`)}],
    },
    // ---------------------------------------------------------------- Sam: the premium option (kitchen, groceries ordered online)
    {
      beats: 17,
      set: 'kitchen',
      cast: ['sam'],
      itemStyle: 'quick',
      poses: {sam: 'phone'},
      faces: {sam: 'happy'},
      items: [
        {at: 2.6, icon: 'bag', label: L('Planned groceries', 'Courses prévues', 'Compra prevista'), price: GROCERIES, side: 1},
        {at: 4.2, icon: 'phone', label: L('Premium option', 'Option premium', 'Opción premium'), price: PREMIUM, side: -1},
      ],
      events: [
        {at: 0, who: 'sam', hold: 'phone'},
        {at: 0.2, who: 'sam', say: L('Premium: 5% instead of 2%!', 'Premium : 5 % au lieu de 2 % !', '¡Premium: 5 % en vez de 2 %!')},
        {at: 6.4, who: 'sam', money: SAM_BACK, hold: null, pose: 'thumbsUp', face: 'happy', act: 'nod'},
        {at: 13.4, who: 'sam', pose: 'shrug', face: 'neutral'},
      ],
      receipt: {at: 8.0, title: TICKET},
      captions: [{at: 9.4, len: 7, hl: C.red, text: L(`Premium {$${PREMIUM}/month} to earn {$${SAM_BACK}}.`, `Premium à {${PREMIUM} €/mois} pour gagner {${SAM_BACK} €}.`, `Premium a {${PREMIUM} €/mes} para ganar {${SAM_BACK} €}.`)}],
    },
    // ---------------------------------------------------------------- Max: the list first (shop)
    {
      beats: 16,
      set: 'shop',
      cast: ['max'],
      itemStyle: 'quick',
      poses: {max: 'relaxed'},
      faces: {max: 'happy'},
      items: [{at: 2.6, icon: 'bag', label: L('Groceries on the list', 'Courses de la liste', 'Compra de la lista'), price: GROCERIES, side: 1}],
      events: [
        {at: 0.2, who: 'max', say: L('My list. Nothing else.', 'Ma liste. Rien d’autre.', 'Mi lista. Nada más.')},
        {at: 5.0, who: 'max', money: MAX_BACK, pose: 'thumbsUp', face: 'smug', act: 'nod', say: L(`And $${MAX_BACK} as a bonus.`, `Et ${MAX_BACK} € en bonus.`, `Y ${MAX_BACK} € de regalo.`)},
      ],
      receipt: {at: 8.4, title: TICKET},
      captions: [{at: 8.8, len: 7, hl: C.green, text: L('Cashback only counts on {what was planned}.', 'Le cashback ne compte que sur {ce qui était prévu}.', 'El cashback solo cuenta en {lo previsto}.')}],
    },
    // ---------------------------------------------------------------- the lesson (stage)
    {
      beats: 28,
      set: 'stage',
      cast: ['max'],
      pattern: 'rays',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('CASHBACK', 'LE CASHBACK', 'EL CASHBACK'),
      subtitle: L('EARN BY SPENDING?', 'GAGNER EN DÉPENSANT ?', '¿GANAR GASTANDO?'),
      cards: [
        {at: 1, who: 'jo', text: L(`$${JO_SPENT} of unplanned buys, 5%`, `${JO_SPENT} € d’achats imprévus, 5 %`, `${JO_SPENT} € de compras imprevistas, 5 %`), result: amt(JO_BACK - JO_SPENT), good: false},
        {at: 3.6, who: 'sam', text: L(`Premium $${PREMIUM} for $${SAM_BACK} back`, `Premium ${PREMIUM} € pour ${SAM_BACK} € de remise`, `Premium ${PREMIUM} € por ${SAM_BACK} € de vuelta`), result: amt(SAM_BACK - PREMIUM), good: false},
        {at: 6.2, who: 'max', text: L('Planned groceries, free app', 'Courses prévues, appli gratuite', 'Compra prevista, app gratis'), result: amt(MAX_BACK), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('JO ACTUALLY LOST', 'JO A EN FAIT PERDU', 'JO EN REALIDAD PERDIÓ'), value: JO_SPENT - JO_BACK, suffix: L('', '', '')},
      captions: [
        {at: 12.6, len: 7.6, text: L('{5% off} a useless buy = {95% lost}.', '{5 % de remise} sur un achat inutile = {95 % perdus}.', '{5 % de descuento} en algo inútil = {95 % perdido}.')},
        {at: 20.6, len: 7, text: L('Rule: the list first, {cashback second}.', 'Règle : la liste d’abord, {le cashback ensuite}.', 'Regla: primero la lista, {después el cashback}.')},
      ],
    },
    // ---------------------------------------------------------------- the gag (flat, night)
    {
      beats: 17,
      set: 'roomNight',
      cast: ['jo', 'max', 'sam'],
      wallets: false,
      poses: {jo: 'phone', max: 'relaxed', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'neutral', sam: 'neutral'},
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 0.6, who: 'jo', say: L(`Good news: $${GAG_BACK} of cashback!`, `Bonne nouvelle : ${GAG_BACK} € de cashback !`, `¡Buenas noticias: ${GAG_BACK} € de cashback!`)},
        {at: 5.8, who: 'max', facing: -1, pose: 'shrug', face: 'neutral', say: L('Out of how much?', 'Sur combien ?', '¿De cuánto?')},
        {at: 8.8, who: 'jo', hold: null, pose: 'shrug', face: 'smug', say: L(`…$${GAG_SPENT}.`, `… ${GAG_SPENT} €.`, `… ${GAG_SPENT} €.`)},
        {at: 11.8, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 11.8, who: 'sam', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 14.0, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('Lending money', 'Prêter de l’argent', 'Prestar dinero'),
  cta: {
    question: L('Cashback: real gain or trap?', 'Le cashback : vrai gain ou piège ?', 'El cashback: ¿ganancia o trampa?'),
    prompt: L('GAIN or TRAP? Answer!', 'GAIN ou PIÈGE ? Réponds !', '¿GANANCIA o TRAMPA? ¡Responde!'),
  },
  disclaimer: L(
    'Made-up example: 5% cashback, $5 premium option.\nNot financial advice.',
    'Exemple fictif : 5 % de remise, option à 5 €.\nPas un conseil financier.',
    'Ejemplo ficticio: 5 % de reembolso, opción de 5 €.\nNo es consejo financiero.',
  ),
  post: {
    title: L(`He spent $${JO_SPENT} to “earn” $${JO_BACK}`, `Il a dépensé ${JO_SPENT} € pour « gagner » ${JO_BACK} €`, `Gastó ${JO_SPENT} € para «ganar» ${JO_BACK} €`),
    caption: L(
      `Jo: $${JO_SPENT} of things he didn’t need for $${JO_BACK} cashback. Sam: a $${PREMIUM} premium option to earn $${SAM_BACK}. Max: his list only, $${MAX_BACK} bonus. Cashback: real gain or trap? 👇`,
      `Jo : ${JO_SPENT} € de choses inutiles pour ${JO_BACK} € de cashback. Sam : une option premium à ${PREMIUM} € pour gagner ${SAM_BACK} €. Max : sa liste, rien d’autre, ${MAX_BACK} € de bonus. Le cashback : vrai gain ou piège ? 👇`,
      `Jo: ${JO_SPENT} € en cosas inútiles por ${JO_BACK} € de cashback. Sam: una opción premium de ${PREMIUM} € para ganar ${SAM_BACK} €. Max: solo su lista, ${MAX_BACK} € de regalo. El cashback: ¿ganancia o trampa? 👇`,
    ),
    hashtags: L(
      '#cashback #shopping #money #budget #personalfinance #animation #budgetbattle',
      '#cashback #shopping #argent #budget #financespersonnelles #animation #budgetbattle',
      '#cashback #compras #dinero #presupuesto #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms20 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
