import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #17 — « Noël ». FORMAT : CALENDRIER DE L'AVENT (le calendrier compte les jours de décembre ;
// chacun achète ses cadeaux à un moment différent). Ouverture : les trois avec le prix final de leur Noël
// au-dessus de la tête, rembobinage au 1er décembre. Times in BEATS (112 BPM).
//   Max : 25 €/mois mis de côté depuis janvier = 300 € (compte à part) -> 4 cadeaux, 300 €. Compte : 500.
//   Sam : tout le 24 : 350 € de cadeaux + 45 € de livraison express = 395 €. Compte : 500 - 395 = 105.
//   Jo  : le 23, 600 € à la carte de crédit (21 %/an), remboursés en 12 mois -> mensualité 55,87 €,
//         total 670 € (70 € d'intérêts). Compte : 500 - 600 = -100.

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const MAX_GIFTS = [80, 40, 100, 80];
const SAM_GIFTS = [150, 200];
const EXPRESS = 45;
const JO_GIFTS = [250, 150, 120, 80];
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const MAX_TOTAL = sum(MAX_GIFTS); // 300
const SAM_TOTAL = sum(SAM_GIFTS) + EXPRESS; // 395
const JO_CARD = sum(JO_GIFTS); // 600
const r = 0.21 / 12;
const JO_PAY = (JO_CARD * r) / (1 - Math.pow(1 + r, -12)); // 55.87
const JO_TOTAL = Math.round(JO_PAY * 12); // 670
const SAVE = MAX_TOTAL / 12; // 25
const fr = (v: number) => v.toLocaleString('fr-FR').replace(/\s/g, ' ');
const amt = (v: number) => L(`$${v.toLocaleString('en-US')}`, `${fr(v)} €`, `${v.toLocaleString('es-ES')} €`);
const DEC = L('DEC', 'DÉC.', 'DIC.');
const GIFT = L('Gift', 'Cadeau', 'Regalo');

export const spec: SeriesSpec = {
  id: 'ms17',
  n: 17,
  title: L('Christmas', 'Noël', 'Navidad'),
  start: {jo: 500, sam: 500, max: 500},
  expect: {jo: 500 - JO_CARD, sam: 500 - SAM_TOTAL, max: 500},
  hook: {
    set: 'shop',
    poses: {jo: 'armsWide', max: 'crossArms', sam: 'shock'},
    faces: {jo: 'happy', max: 'smug', sam: 'shock'},
    line: L('SAME CHRISTMAS', 'MÊME NOËL', 'MISMA NAVIDAD'),
    label: L('FINAL PRICE:', 'PRIX FINAL :', 'PRECIO FINAL:'),
    question: L('Who paid {the most} for Christmas?', 'Qui a payé Noël {le plus cher} ?', '¿Quién pagó la Navidad {más cara}?'),
    rewind: L('DECEMBER 1ST', '1ER DÉCEMBRE', '1 DE DICIEMBRE'),
    tags: {
      jo: {label: L('Credit card', 'Carte de crédit', 'Tarjeta de crédito'), amount: JO_TOTAL},
      sam: {label: L('Last minute', 'Dernière minute', 'Último minuto'), amount: SAM_TOTAL},
      max: {label: L('Planned', 'Prévu', 'Previsto'), amount: MAX_TOTAL},
    },
  },
  scenes: [
    // ---------------------------------------------------------------- December 1st (flat, trio)
    {
      beats: 17,
      set: 'room',
      cast: ['jo', 'max', 'sam'],
      label: L('DECEMBER 1ST', '1ER DÉCEMBRE', '1 DE DICIEMBRE'),
      labelColor: C.gold,
      poses: {jo: 'relaxed', max: 'handUp', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'happy', sam: 'neutral'},
      events: [
        {at: 0.6, who: 'max', say: L('Gift budget: $300, already saved.', 'Budget cadeaux : 300 €, déjà de côté.', 'Presupuesto: 300 €, ya ahorrados.')},
        {at: 6.0, who: 'jo', pose: 'fist', face: 'happy', say: L('Me? I’ll see on the 23rd!', 'Moi ? Je verrai le 23 !', '¿Yo? ¡Ya veré el 23!')},
        {at: 10.4, who: 'sam', pose: 'shrug', face: 'neutral', say: L('I’m careful… on the 24th.', 'Moi, je fais attention… le 24.', 'Yo tengo cuidado… el 24.')},
        {at: 15.0, who: 'max', pose: 'crossArms', face: 'smug', act: 'nod'},
      ],
    },
    // ---------------------------------------------------------------- Max: early December, from the Christmas fund (shop)
    {
      beats: 18,
      set: 'shop',
      cast: ['max'],
      itemStyle: 'quick',
      day: 1,
      dayLabel: DEC,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      jars: [{label: L('CHRISTMAS', 'NOËL', 'NAVIDAD'), budget: MAX_TOTAL, start: MAX_TOTAL, color: C.green, account: true}],
      items: [
        {at: 2.4, icon: 'bag', label: GIFT, price: MAX_GIFTS[0], day: 5, side: 1, jar: 0},
        {at: 4.0, icon: 'book', label: GIFT, price: MAX_GIFTS[1], day: 8, side: -1, jar: 0},
        {at: 5.6, icon: 'headphones', label: GIFT, price: MAX_GIFTS[2], day: 12, side: 1, jar: 0},
        {at: 7.2, icon: 'watch', label: GIFT, price: MAX_GIFTS[3], day: 15, side: -1, jar: 0},
      ],
      events: [
        {at: 0.2, who: 'max', say: L('List done. On budget.', 'Liste faite. Budget tenu.', 'Lista hecha. Presupuesto cumplido.')},
        {at: 8.6, who: 'max', pose: 'thumbsUp', face: 'smug', act: 'nod'},
      ],
      captions: [{at: 9.0, len: 7.4, hl: C.green, text: L(`{$${SAVE} a month} since January = {$${MAX_TOTAL}}.`, `{${SAVE} €/mois} depuis janvier = {${MAX_TOTAL} €}.`, `{${SAVE} €/mes} desde enero = {${MAX_TOTAL} €}.`)}],
    },
    // ---------------------------------------------------------------- Sam: December 24th (street)
    {
      beats: 17,
      set: 'street',
      cast: ['sam'],
      itemStyle: 'quick',
      day: 24,
      dayLabel: DEC,
      poses: {sam: 'shock'},
      faces: {sam: 'shock'},
      items: [
        {at: 2.0, icon: 'bag', label: GIFT, price: SAM_GIFTS[0], side: 1},
        {at: 3.6, icon: 'watch', label: GIFT, price: SAM_GIFTS[1], side: -1},
        {at: 5.4, icon: 'parcel', label: L('Express delivery', 'Livraison express', 'Envío exprés'), price: EXPRESS, side: 1},
      ],
      events: [
        {at: 0.2, who: 'sam', act: 'tremble', actLen: 1.4},
        {at: 5.4, who: 'sam', pose: 'spendLow', face: 'neutral'},
        {at: 7.4, who: 'sam', pose: 'handsOnHead', face: 'shock', say: L('$45 for delivery?!', '45 € la livraison ?!', '¿¡45 € el envío!?')},
        {at: 14.4, who: 'sam', pose: 'sad', face: 'sad', act: 'nod'},
      ],
      captions: [{at: 9.4, len: 7.4, hl: C.red, text: L(`Last minute: {+$${EXPRESS}}, and the bad gifts.`, `La dernière minute : {+${EXPRESS} €}, et les mauvais cadeaux.`, `Último minuto: {+${EXPRESS} €}, y los peores regalos.`)}],
    },
    // ---------------------------------------------------------------- Jo: December 23rd, on the credit card (supermarket)
    {
      beats: 19,
      set: 'supermarket',
      cast: ['jo'],
      itemStyle: 'spree',
      day: 23,
      dayLabel: DEC,
      poses: {jo: 'fist'},
      faces: {jo: 'happy'},
      items: [
        {at: 2.2, icon: 'gamepad', label: GIFT, price: JO_GIFTS[0], side: 1},
        {at: 3.8, icon: 'headphones', label: GIFT, price: JO_GIFTS[1], side: -1},
        {at: 5.4, icon: 'coat', label: GIFT, price: JO_GIFTS[2], side: 1},
        {at: 7.0, icon: 'bag', label: GIFT, price: JO_GIFTS[3], side: -1},
      ],
      events: [
        {at: 0.2, who: 'jo', act: 'dance', actLen: 2, say: L('Credit card! I’ll see in January!', 'Carte de crédit ! On verra en janvier !', '¡Tarjeta de crédito! ¡Ya veré en enero!')},
        {at: 8.6, who: 'jo', pose: 'proud', face: 'smug', act: 'nod'},
        {at: 15.6, who: 'jo', pose: 'sad', face: 'sad', act: 'nod'},
      ],
      stamps: [{at: 9.0, until: 15.4, text: L('CARD AT 21%', 'CARTE À 21 %', 'TARJETA AL 21 %'), size: 84, shake: true}],
      captions: [{at: 9.2, len: 7.2, hl: C.red, text: L(`$${JO_CARD} paid back over 12 months: {$${JO_TOTAL}}.`, `${JO_CARD} € remboursés en 12 mois : {${JO_TOTAL} €}.`, `${JO_CARD} € devueltos en 12 meses: {${JO_TOTAL} €}.`)}],
    },
    // ---------------------------------------------------------------- the lesson (stage)
    {
      beats: 27,
      set: 'stage',
      cast: ['max'],
      pattern: 'rays',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE CHRISTMAS BUDGET', 'LE BUDGET DE NOËL', 'EL PRESUPUESTO DE NAVIDAD'),
      subtitle: L('SAME CHRISTMAS, 3 WAYS', 'MÊME NOËL, 3 FAÇONS', 'MISMA NAVIDAD, 3 MANERAS'),
      cards: [
        {at: 1, who: 'jo', text: L(`$${JO_CARD} on credit (21%), 12 months`, `${JO_CARD} € à crédit (21 %), 12 mois`, `${JO_CARD} € a crédito (21 %), 12 meses`), result: amt(JO_TOTAL), good: false},
        {at: 3.6, who: 'sam', text: L('Last minute + express delivery', 'Dernière minute + livraison express', 'Último minuto + envío exprés'), result: amt(SAM_TOTAL), good: false},
        {at: 6.2, who: 'max', text: L(`$${SAVE} a month since January`, `${SAVE} €/mois depuis janvier`, `${SAVE} €/mes desde enero`), result: amt(MAX_TOTAL), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('JO’S CHRISTMAS COSTS MORE BY', 'LE NOËL DE JO COÛTE EN PLUS', 'LA NAVIDAD DE JO CUESTA DE MÁS'), value: JO_TOTAL - MAX_TOTAL, suffix: L('', '', '')},
      captions: [
        {at: 12.6, len: 6.8, text: L('Rule: {Christmas ÷ 12}, saved every month.', 'Règle : {Noël ÷ 12}, mis de côté chaque mois.', 'Regla: {Navidad ÷ 12}, ahorrado cada mes.')},
        {at: 19.6, len: 7, text: L(`$${MAX_TOTAL} ÷ 12 = {$${SAVE} a month}. Start in January.`, `${MAX_TOTAL} € ÷ 12 = {${SAVE} € par mois}. Dès janvier.`, `${MAX_TOTAL} € ÷ 12 = {${SAVE} € al mes}. Desde enero.`)},
      ],
    },
    // ---------------------------------------------------------------- the gag (Christmas Eve, flat at night)
    {
      beats: 17,
      set: 'roomNight',
      cast: ['jo', 'max', 'sam'],
      wallets: false,
      poses: {jo: 'handUp', max: 'relaxed', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'happy', sam: 'happy'},
      events: [
        {at: 0.6, who: 'jo', say: L('Gifts! A subscription each!', 'Cadeau ! Un abonnement chacun !', '¡Regalo! ¡Una suscripción para cada uno!')},
        {at: 5.8, who: 'max', facing: -1, pose: 'shrug', face: 'neutral', say: L('Paid by whom?', 'Payé par qui ?', '¿Pagado por quién?')},
        {at: 8.6, who: 'jo', pose: 'shrug', face: 'smug', say: L('By you… from January.', 'Par vous… dès janvier.', 'Por vosotros… desde enero.')},
        {at: 12.6, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 12.6, who: 'sam', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 14.8, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('The holidays', 'Les vacances', 'Las vacaciones'),
  cta: {
    question: L('Your Christmas gift budget?', 'Ton budget cadeaux de Noël ?', '¿Tu presupuesto de regalos?'),
    prompt: L('Say it in the comments!', 'Dis-le en commentaire !', '¡Dilo en los comentarios!'),
  },
  disclaimer: L(
    'Example: card at 21%/year repaid in 12 months,\nmade-up prices. Not financial advice.',
    'Exemple : carte à 21 %/an remboursée en 12 mois,\nprix fictifs. Pas un conseil financier.',
    'Ejemplo: tarjeta al 21 %/año devuelta en 12 meses,\nprecios ficticios. No es consejo financiero.',
  ),
  post: {
    title: L(`Same Christmas: $${MAX_TOTAL} or $${JO_TOTAL}`, `Même Noël : ${MAX_TOTAL} € ou ${JO_TOTAL} €`, `Misma Navidad: ${MAX_TOTAL} € o ${JO_TOTAL} €`),
    caption: L(
      `Max: $${SAVE}/month since January = $${MAX_TOTAL}, zero stress. Sam: all on the 24th, + $${EXPRESS} express delivery. Jo: $${JO_CARD} on a credit card at 21% = $${JO_TOTAL}. Your gift budget? 👇`,
      `Max : ${SAVE} €/mois depuis janvier = ${MAX_TOTAL} €, zéro stress. Sam : tout le 24, + ${EXPRESS} € de livraison express. Jo : ${JO_CARD} € à la carte de crédit à 21 % = ${JO_TOTAL} €. Ton budget cadeaux ? 👇`,
      `Max: ${SAVE} €/mes desde enero = ${MAX_TOTAL} €, cero estrés. Sam: todo el 24, + ${EXPRESS} € de envío exprés. Jo: ${JO_CARD} € con tarjeta al 21 % = ${JO_TOTAL} €. ¿Tu presupuesto de regalos? 👇`,
    ),
    hashtags: L(
      '#christmas #christmasgifts #money #budget #personalfinance #animation #budgetbattle',
      '#noël #cadeauxdenoël #argent #budget #financespersonnelles #animation #budgetbattle',
      '#navidad #regalosdenavidad #dinero #presupuesto #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms17 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
