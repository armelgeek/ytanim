import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #4 — « Paiement en 4x ». Times in BEATS (112 BPM).
//   Jo : 5 achats en 4x (160+400+120+480+240 = 1 400 €) -> 1re échéance 350 € tout de suite,
//        puis 350 €/mois pendant 3 mois = 1 050 € encore dus. Wallet 900 - 350 = 550.
//   Sam: TV 300 € en 4x (75 €/mois). Le 28, solde 40 € : échéance REJETÉE -> frais 15 € + 8 € = 23 €.
//        Wallet 40 - 23 = 17. Il doit toujours 3 × 75 = 225 €.
//   Max: met 75 €/mois de côté 4 mois (compte « TV »), puis paie comptant : 0 € de dette. Wallet 800 - 300 = 500.

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const JO = [160, 400, 120, 480, 240];
const JO_TOTAL = JO.reduce((a, b) => a + b, 0); // 1400
const JO_MONTH = JO_TOTAL / 4; // 350
const JO_OWED = JO_MONTH * 3; // 1050
const TV = 300;
const FEES = 15 + 8;
const SAM_OWED = (TV / 4) * 3; // 225
/** French thousands separator as a regular no-break space (the narrow one is missing from the fonts) */
const fr = (v: number) => v.toLocaleString('fr-FR').replace(/\s/g, '\u00a0');

export const spec: SeriesSpec = {
  id: 'ms04',
  n: 4,
  title: L('Pay in 4', 'Paiement en 4x', 'Pago en 4 plazos'),
  start: {jo: 900, sam: 40, max: 800},
  expect: {jo: 900 - JO_MONTH, sam: 40 - FEES, max: 800 - TV},
  hook: {
    line: L('SAME WISHES.', 'MÊMES ENVIES.', 'MISMOS ANTOJOS.'),
    label: L('STILL TO PAY:', 'RESTE À PAYER :', 'FALTA POR PAGAR:'),
    question: L('“Pay in 4, no fees”… {really}?', '« 4x sans frais »… {vraiment} ?', '«4 plazos sin intereses»… ¿{de verdad}?'),
    rewind: L('THE 5TH, 10 PM', 'LE 5, 22 H', 'EL DÍA 5, 22:00'),
    tags: {
      jo: {label: L('Pay in 4 ×5', '5 achats en 4x', '5 compras en 4 plazos'), amount: JO_OWED},
      sam: {label: L('Rejected + fees', 'Rejet + frais', 'Rechazo + comisiones'), amount: SAM_OWED + FEES},
      max: {label: L('Paid cash', 'Payé comptant', 'Pagado al contado'), amount: 0},
    },
  },
  scenes: [
    // ---------------------------------------------------------------- the offer
    {
      beats: 14,
      set: 'room',
      cast: ['jo', 'max', 'sam'],
      label: L('THE 5TH', 'LE 5 DU MOIS', 'EL DÍA 5'),
      poses: {jo: 'phone', max: 'relaxed', sam: 'phone'},
      faces: {jo: 'neutral', max: 'smug', sam: 'neutral'},
      wallets: false,
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 0, who: 'sam', hold: 'phone'},
        {at: 0.4, who: 'jo', pose: 'shock', face: 'happy', sfx: 'notif'},
        {at: 0.9, who: 'jo', hold: null, pose: 'fist', face: 'happy', act: 'jump', say: L('NO FEES?! I’m buying it all!', 'SANS FRAIS ?! J’achète tout !', '¿¡SIN INTERESES!? ¡Lo compro todo!'), len: 2.4},
        {at: 3.4, who: 'sam', face: 'happy', say: L('Just a TV… in 4.', 'Moi juste une TV… en 4x.', 'Solo una tele… en 4 plazos.'), len: 2.2},
        {at: 5.8, who: 'max', pose: 'handUp', say: L('I’ll buy it in 4 months.', 'Moi, je l’achète dans 4 mois.', 'Yo la compro dentro de 4 meses.'), len: 2.4},
        {at: 8.2, who: 'jo', pose: 'shrug', face: 'shock', say: L('In 4 MONTHS?!', 'Dans 4 MOIS ?!', '¿¡En 4 MESES!?'), len: 1.8},
        {at: 8.2, who: 'sam', hold: null, pose: 'shrug', face: 'shock', say: L('In 4 MONTHS?!', 'Dans 4 MOIS ?!', '¿¡En 4 MESES!?'), len: 1.8},
        {at: 8.2, who: 'max', facing: -1},
        {at: 10, who: 'max', pose: 'crossArms', face: 'smug', act: 'nod', facing: 1},
      ],
      captions: [{at: 10.2, len: 3.8, text: L('“No fees”… but {not risk-free}.', '« Sans frais »… mais {pas sans risque}.', '«Sin intereses»… pero {no sin riesgo}.')}],
    },
    // ---------------------------------------------------------------- Jo: everything in 4 (bedroom, night)
    {
      beats: 18,
      set: 'bedroom',
      cast: ['jo'],
      itemStyle: 'spree',
      day: 5,
      poses: {jo: 'fist'},
      faces: {jo: 'happy'},
      items: [
        {at: 2.0, icon: 'shoe', label: L('Sneakers (4x)', 'Baskets (4x)', 'Zapatillas (4x)'), price: JO[0] / 4, side: 1},
        {at: 3.8, icon: 'gamepad', label: L('Console (4x)', 'Console (4x)', 'Consola (4x)'), price: JO[1] / 4, side: -1},
        {at: 5.6, icon: 'coat', label: L('Jacket (4x)', 'Veste (4x)', 'Chaqueta (4x)'), price: JO[2] / 4, side: 1},
        {at: 7.4, icon: 'phone', label: L('Phone (4x)', 'Téléphone (4x)', 'Móvil (4x)'), price: JO[3] / 4, side: -1},
        {at: 9.2, icon: 'plane', label: L('Weekend (4x)', 'Week-end (4x)', 'Escapada (4x)'), price: JO[4] / 4, side: 1},
      ],
      events: [
        {at: 0, who: 'jo', act: 'dance', actLen: 1.8, say: L('No fees? All in 4!', 'Sans frais ? Tout en 4x !', '¿Sin intereses? ¡Todo en 4!'), len: 2},
        {at: 7.5, who: 'jo', act: 'dance', actLen: 1.2},
        {at: 13.6, who: 'jo', pose: 'handsOnHead', face: 'shock', act: 'tremble', actLen: 2, facing: 1},
      ],
      stamps: [{at: 13.6, text: L(`-$${JO_OWED.toLocaleString('en-US')} TO COME`, `-${fr(JO_OWED)} € À VENIR`, `-${JO_OWED.toLocaleString('es-ES')} € POR VENIR`), size: 84, shake: true, stop: true}],
      captions: [
        {at: 10.6, len: 3.0, hl: C.red, text: L(`{$${JO_TOTAL.toLocaleString('en-US')}} of stuff… {$${JO_MONTH}} a month.`, `{${fr(JO_TOTAL)} €} d’achats… {${JO_MONTH} €} par mois.`, `{${JO_TOTAL.toLocaleString('es-ES')} €} de compras… {${JO_MONTH} €} al mes.`)},
        {at: 14.2, len: 3.8, hl: C.red, text: L('His next 3 paychecks: {already spent}.', 'Ses 3 prochains salaires : {déjà entamés}.', 'Sus 3 próximos sueldos: {ya gastados}.')},
      ],
    },
    // ---------------------------------------------------------------- Sam: the rejected installment (bank)
    {
      beats: 16,
      set: 'bank',
      cast: ['sam'],
      itemStyle: 'quick',
      day: 28,
      poses: {sam: 'relaxed'},
      faces: {sam: 'shock'},
      items: [
        {at: 6.0, icon: 'bill', label: L('Late fee', 'Frais de retard', 'Recargo'), price: 15, side: 1},
        {at: 7.4, icon: 'card', label: L('Rejection fee', 'Frais de rejet', 'Comisión de rechazo'), price: 8, side: -1},
      ],
      events: [
        {at: 0.2, who: 'sam', face: 'happy', say: L('My TV payment? It’ll go through.', 'Mon échéance TV ? Ça passe.', '¿La cuota de la tele? Pasará.'), len: 2.2},
        {at: 1.8, who: 'sam', pose: 'phone', hold: 'phone', face: 'neutral'},
        {at: 4.0, who: 'sam', pose: 'shock', face: 'shock', hold: null, act: 'pop'},
        {at: 8.6, who: 'sam', pose: 'handsOnHead', face: 'shock', act: 'tremble', say: L(`$${FEES} in fees… for a TV?!`, `${FEES} € de frais… pour une TV ?!`, `¡¿${FEES} € de comisiones… por una tele?!`), len: 2.6},
        {at: 12, who: 'sam', pose: 'shrug', face: 'sad'},
      ],
      notif: {at: 1.8, len: 2.2, app: L('BANK', 'BANQUE', 'BANCO'), title: L('Payment declined', 'Paiement refusé', 'Pago rechazado'), body: L('TV installment $75, insufficient funds', 'Échéance TV 75 €, solde insuffisant', 'Cuota tele 75 €, saldo insuficiente')},
      stamps: [{at: 4.0, until: 6.0, text: L('DECLINED', 'REJETÉ', 'RECHAZADO'), size: 100, shake: true}],
      captions: [{at: 11.6, len: 4.4, hl: C.red, text: L(`And he still owes {$${SAM_OWED}}.`, `Et il doit toujours {${SAM_OWED} €}.`, `Y todavía debe {${SAM_OWED} €}.`)}],
    },
    // ---------------------------------------------------------------- Max: saves first, pays cash (shop)
    {
      beats: 17,
      set: 'shop',
      cast: ['max'],
      itemStyle: 'quick',
      day: 1,
      dayLabel: L('MONTH', 'MOIS', 'MES'),
      poses: {max: 'relaxed'},
      jars: [{label: L('TV FUND', 'CAGNOTTE TV', 'HUCHA TELE'), budget: TV, start: 0, color: C.green, account: true}],
      transfers: [
        {at: 1.8, jar: 0, amount: TV / 4, day: 1},
        {at: 3.4, jar: 0, amount: TV / 4, day: 2},
        {at: 5.0, jar: 0, amount: TV / 4, day: 3},
        {at: 6.6, jar: 0, amount: TV / 4, day: 4},
      ],
      items: [{at: 8.4, jar: 0, icon: 'tv', label: L('TV, cash', 'TV, comptant', 'Tele, al contado'), price: TV, side: 1}],
      events: [
        {at: 0.2, who: 'max', pose: 'handUp', face: 'happy', say: L('$75 aside every month.', '75 € de côté chaque mois.', '75 € apartados cada mes.'), len: 2.4},
        {at: 2.6, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 8.4, who: 'max', pose: 'spendLow', face: 'happy'},
        {at: 10.2, who: 'max', pose: 'thumbsUp', face: 'happy', say: L('Zero debt. Zero fees.', 'Zéro dette. Zéro frais.', 'Cero deuda. Cero comisiones.'), len: 2.2},
        {at: 12.6, who: 'jo', enter: 'left', pose: 'shrug', face: 'shock'},
        {at: 12.8, who: 'jo', say: L('How did you pay for it?!', 'Tu l’as payée comment ?!', '¿¡Cómo la pagaste!?'), len: 2},
        {at: 14.8, who: 'max', pose: 'crossArms', face: 'wink', facing: -1, say: L('With money.', 'Avec de l’argent.', 'Con dinero.'), len: 2.2},
      ],
      stamps: [{at: 9.0, until: 12.4, text: L('PAID IN CASH', 'PAYÉE COMPTANT', 'PAGADA AL CONTADO'), x: 780, y: 1265, size: 48, rot: -8, color: C.gold}],
    },
    // ---------------------------------------------------------------- the lesson
    {
      beats: 18,
      set: 'stage',
      cast: ['max'],
      pattern: 'grid',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('PAY IN 4', 'PAIEMENT EN 4X', 'PAGO EN 4 PLAZOS'),
      subtitle: L('IT’S A LOAN', 'C’EST UN CRÉDIT', 'ES UN CRÉDITO'),
      cards: [
        {at: 1, who: 'jo', text: L(`5 buys in 4, $${JO_MONTH}/month × 3`, `5 achats en 4x, ${JO_MONTH} €/mois × 3`, `5 compras en 4, ${JO_MONTH} €/mes × 3`), result: L(`-$${JO_OWED.toLocaleString('en-US')}`, `-${fr(JO_OWED)} €`, `-${JO_OWED.toLocaleString('es-ES')} €`), good: false},
        {at: 4.2, who: 'sam', text: L('1 declined payment, late + rejection fees', '1 échéance rejetée, frais de retard + rejet', '1 cuota rechazada, recargo + comisión'), result: L(`-$${FEES}`, `-${FEES} €`, `-${FEES} €`), good: false},
        {at: 7.4, who: 'max', text: L('Saves first, then pays cash', 'Met de côté, puis paie comptant', 'Ahorra primero, luego paga al contado'), result: L('$0 owed', '0 € dû', '0 € de deuda'), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 7.4, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 13.4, who: 'max', pose: 'fist', act: 'jump', amount: 0.35},
      ],
      captions: [
        {at: 10.2, len: 3.6, text: L('Pay in 4 commits your {next paychecks}.', 'Le 4x engage tes {prochains salaires}.', 'Los plazos comprometen tus {próximos sueldos}.')},
        {at: 13.8, len: 4.2, text: L('Simple rule: {can’t pay cash? can’t afford it}.', 'Règle simple : {pas le cash ? pas l’achat}.', 'Regla simple: {¿no hay efectivo? no hay compra}.')},
      ],
    },
    // ---------------------------------------------------------------- punchline (restaurant)
    {
      beats: 13,
      set: 'restaurant',
      cast: ['jo', 'max', 'sam'],
      label: L('THAT NIGHT', 'LE SOIR', 'ESA NOCHE'),
      labelColor: C.gold,
      poses: {jo: 'relaxed', max: 'crossArms', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'smug', sam: 'happy'},
      guest: {in: 0.6, out: 9.4},
      events: [
        {at: 0.6, who: 'sam', x: 740},
        {at: 2.2, who: 'guest', pose: 'handUp', face: 'happy', say: L('That’s $34, please.', '34 €, s’il vous plaît.', '34 €, por favor.'), len: 2.2},
        {at: 4.6, who: 'jo', pose: 'thumbsUp', face: 'smug', say: L('Can I pay in 4?', 'Je peux payer en 4x ?', '¿Puedo pagar en 4 plazos?'), len: 2.2},
        {at: 7.0, who: 'guest', pose: 'shrug', face: 'tired', say: L('…It’s a pizza.', '… C’est une pizza.', '… Es una pizza.'), len: 2},
        {at: 8.2, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 8.2, who: 'sam', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 10.6, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('The raise', 'L’augmentation', 'El aumento'),
  disclaimer: L(
    'Simplified example: fees vary by provider and bank.\nNot financial advice.',
    'Exemple simplifié : les frais varient selon l’organisme et la banque.\nPas un conseil financier.',
    'Ejemplo simplificado: las comisiones varían según la entidad.\nNo es consejo financiero.',
  ),
  post: {
    title: L('“Pay in 4, no fees”… really?', '« 4x sans frais »… vraiment ?', '«4 plazos sin intereses»… ¿de verdad?'),
    caption: L(
      `Jo split 5 purchases: $${JO_MONTH}/month for 3 more months. Sam’s payment got declined: $${FEES} in fees. Max saved first and paid cash. Have you ever paid in 4? Comment your color 👇`,
      `Jo a fractionné 5 achats : ${JO_MONTH} €/mois pendant encore 3 mois. Sam s’est fait rejeter une échéance : ${FEES} € de frais. Max a mis de côté puis payé comptant. Toi, t’as déjà payé en 4x ? Commente ta couleur 👇`,
      `Jo fraccionó 5 compras: ${JO_MONTH} €/mes durante 3 meses más. A Sam le rechazaron una cuota: ${FEES} € de comisiones. Max ahorró y pagó al contado. ¿Has pagado alguna vez en plazos? Comenta tu color 👇`,
    ),
    hashtags: L(
      '#buynowpaylater #money #budget #debt #personalfinance #animation #samesalary',
      '#paiementen4x #argent #budget #crédit #financespersonnelles #animation #mêmesalaire',
      '#pagoaplazos #dinero #presupuesto #deuda #finanzaspersonales #animacion #mismosueldo',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms04 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
