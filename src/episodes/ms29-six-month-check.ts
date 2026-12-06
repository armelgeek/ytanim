import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import type {Pose} from '../components/poses';
import {C} from '../theme';

// MÊME SALAIRE #29 — « Le bilan à 6 mois ». FORMAT : LA FÊTE DES 6 MOIS (le resto des 6 mois de coloc, les soldes
// nets au-dessus des têtes, rembobinage au jour de l'emménagement, puis les 6 mois de chacun en accéléré).
// Times in BEATS (112 BPM). Les portefeuilles = épargne nette (0 le jour de l'emménagement). 2 000 €/mois chacun,
// donc 12 000 € gagnés en 6 mois.
//   Jo  : achats en 4x 360 + découvert 340 + carte de crédit 500 = -1 200 (il a dépensé 13 200 € = 110 % du salaire).
//   Sam : rien les mois 1-2, puis virement auto de 100 € les mois 3 à 6 = +400.
//   Max : 400 € le jour de paie, 6 mois = +2 400 (20 % du salaire). Écart Jo / Max : 3 600 €.
//   Gag : le gâteau des 6 mois (35 €) payé en 4 fois = 8,75 € par échéance.

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const PAY = 2000;
const EARNED = PAY * 6; // 12 000
const JO_DEBTS = [360, 340, 500];
const JO_END = -JO_DEBTS.reduce((a, b) => a + b, 0); // -1 200
const SAM_STEP = 100;
const SAM_END = SAM_STEP * 4; // 400
const MAX_STEP = 400;
const MAX_END = MAX_STEP * 6; // 2 400
const GAP = MAX_END - JO_END; // 3 600
const MAX_PCT = Math.round((MAX_END / EARNED) * 100); // 20
const JO_PCT = Math.round(((EARNED - JO_END) / EARNED) * 100); // 110
const CAKE = 35;
const CAKE_PART = CAKE / 4; // 8.75
const fr = (v: number) => v.toLocaleString('fr-FR').replace(/\s/g, ' ');
const us = (v: number) => v.toLocaleString('en-US');
const es = (v: number) => v.toLocaleString('es-ES');
const MONTH = L('MONTH', 'MOIS', 'MES');
/** Jo holding the party cake on both hands, upright (the cake stays below his face) */
const HOLD_CAKE: Pose = {x: 0, y: 0, rot: 0, torso: 0, head: -6, ua1: 35, la1: 55, ua2: 28, la2: 62, ul1: 5, ll1: -3, ul2: -5, ll2: -3};
const CAKE_PROP = {icon: 'cake' as const, x: 340, y: 1100, scale: 1.6, front: true};

export const spec: SeriesSpec = {
  id: 'ms29',
  n: 29,
  title: L('The 6-month check-in', 'Le bilan à 6 mois', 'El balance de 6 meses'),
  start: {jo: 0, sam: 0, max: 0},
  expect: {jo: JO_END, sam: SAM_END, max: MAX_END},
  hook: {
    set: 'restaurant',
    beats: 10,
    poses: {jo: HOLD_CAKE, sam: 'thumbsUp', max: 'crossArms'},
    faces: {jo: 'shock', sam: 'happy', max: 'smug'},
    props: [CAKE_PROP],
    line: L('SAME PAY, SAME FLAT', 'MÊME SALAIRE, MÊME COLOC', 'MISMO SUELDO, MISMO PISO'),
    label: L('6-MONTH PARTY', 'LA FÊTE DES 6 MOIS', 'FIESTA DE LOS 6 MESES'),
    question: L('Same pay, 6 months. {Why} such a gap?', 'Même salaire, 6 mois. {Pourquoi} un tel écart ?', 'Mismo sueldo, 6 meses. ¿{Por qué} tanta diferencia?'),
    rewind: L('6 MONTHS AGO', 'IL Y A 6 MOIS', 'HACE 6 MESES'),
  },
  scenes: [
    // ---------------------------------------------------------------- moving-in day: three resolutions (flat, boxes)
    {
      beats: 17,
      set: 'room',
      cast: ['jo', 'max', 'sam'],
      label: L('MOVING-IN DAY', 'L’EMMÉNAGEMENT', 'LA MUDANZA'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'armsWide', max: 'relaxed', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'happy', sam: 'happy'},
      props: [
        {icon: 'parcel', x: 70, scale: 2.2},
        {icon: 'parcel', x: 985, scale: 2.2},
        {icon: 'parcel', x: 975, y: 1235, scale: 1.9},
      ],
      events: [
        {at: 0.6, who: 'jo', say: L('New flat: time to enjoy!', 'Nouvelle coloc : je profite !', 'Piso nuevo: ¡a disfrutar!')},
        {at: 5.2, who: 'sam', pose: 'handUp', say: L('I’ll be careful.', 'Moi, je ferai attention.', 'Yo tendré cuidado.')},
        {at: 9.4, who: 'max', pose: 'pointUp', face: 'smug', say: L(`Me: $${MAX_STEP} saved every month.`, `Moi : ${MAX_STEP} € de côté par mois.`, `Yo: ${MAX_STEP} € ahorrados al mes.`)},
        {at: 14.2, who: 'max', pose: 'crossArms', act: 'nod'},
      ],
    },
    // ---------------------------------------------------------------- Jo, months 1-6: debts pile up (bank)
    {
      beats: 20,
      set: 'bank',
      cast: ['jo'],
      itemStyle: 'quick',
      day: 1,
      dayLabel: MONTH,
      poses: {jo: 'relaxed'},
      faces: {jo: 'happy'},
      items: [
        {at: 4.8, icon: 'bag', label: L('Pay-in-4 buys', 'Achats en 4x', 'Compras a plazos'), price: JO_DEBTS[0], day: 2, side: 1},
        {at: 7.0, icon: 'bill', label: L('Overdraft', 'Découvert', 'Descubierto'), price: JO_DEBTS[1], day: 4, side: -1},
        {at: 9.2, icon: 'card', label: L('Credit card', 'Carte de crédit', 'Tarjeta de crédito'), price: JO_DEBTS[2], day: 6, side: 1},
      ],
      events: [
        {at: 0.2, who: 'jo', pose: 'fist', say: L('In 4 payments, it doesn’t hurt!', 'En 4 fois, c’est indolore !', '¡A plazos no duele!')},
        {at: 11.0, who: 'jo', pose: 'shock', face: 'shock', act: 'tremble', actLen: 1.4, say: L(`-$${us(-JO_END)}?! In 6 months?!`, `-${fr(-JO_END)} € ?! En 6 mois ?!`, `¿¡-${es(-JO_END)} €!? ¿¡En 6 meses!?`)},
        {at: 15.0, who: 'jo', pose: 'sad', face: 'sad'},
      ],
      captions: [{at: 15.2, len: 4.8, hl: C.red, text: L(`6 months: {-$${us(-JO_END)}} of debt.`, `6 mois : {-${fr(-JO_END)} €} de dettes.`, `6 meses: {-${es(-JO_END)} €} de deudas.`)}],
    },
    // ---------------------------------------------------------------- Sam, months 1-6: a slow start, then an auto transfer (kitchen)
    {
      beats: 23,
      set: 'kitchen',
      cast: ['sam'],
      day: 1,
      dayLabel: MONTH,
      poses: {sam: 'shrug'},
      faces: {sam: 'tired'},
      events: [
        {at: 0.2, who: 'sam', say: L('Months 1, 2… still $0.', 'Mois 1, 2… toujours 0 €.', 'Meses 1, 2… sigo en 0 €.')},
        {at: 2.4, who: 'sam', day: 2},
        {at: 4.8, who: 'sam', day: 3, hold: 'phone', pose: 'phone', face: 'happy', say: L(`OK: a $${SAM_STEP} auto transfer!`, `Bon : virement auto de ${SAM_STEP} € !`, `Vale: ¡transferencia auto de ${SAM_STEP} €!`)},
        ...[3, 4, 5, 6].map((m, k) => ({at: 10.2 + k * 1.0, who: 'sam' as const, day: m, money: SAM_STEP})),
        {at: 14.4, who: 'sam', hold: null, pose: 'fist', face: 'happy', act: 'jump', amount: 0.4, say: L(`$${SAM_END}! It’s working!`, `${SAM_END} € ! Ça démarre !`, `¡${SAM_END} €! ¡Arranca!`)},
      ],
      captions: [{at: 18.0, len: 5.0, hl: C.green, text: L(`Sam: {$0 → $${SAM_END}} in 4 months.`, `Sam : {0 → ${SAM_END} €} en 4 mois.`, `Sam: {0 → ${SAM_END} €} en 4 meses.`)}],
    },
    // ---------------------------------------------------------------- Max, months 1-6: savings leave on payday (office)
    {
      beats: 21,
      set: 'office',
      cast: ['max'],
      day: 1,
      dayLabel: MONTH,
      poses: {max: 'phone'},
      faces: {max: 'happy'},
      events: [
        {at: 0, who: 'max', hold: 'phone'},
        {at: 0.2, who: 'max', say: L(`On the 1st, $${MAX_STEP} leaves by itself.`, `Le 1er, ${MAX_STEP} € partent tout seuls.`, `El día 1, ${MAX_STEP} € se van solos.`)},
        ...[1, 2, 3, 4, 5, 6].map((m, k) => ({at: 5.6 + k * 1.0, who: 'max' as const, day: m, money: MAX_STEP})),
        {at: 11.8, who: 'max', hold: null, pose: 'thumbsUp', face: 'smug', act: 'nod', say: L('Without even thinking.', 'Sans y penser.', 'Sin pensarlo.')},
      ],
      captions: [{at: 15.0, len: 5.6, hl: C.green, text: L(`{$${MAX_STEP}} × 6 = {$${us(MAX_END)}}.`, `{${MAX_STEP} €} × 6 = {${fr(MAX_END)} €}.`, `{${MAX_STEP} €} × 6 = {${es(MAX_END)} €}.`)}],
    },
    // ---------------------------------------------------------------- the lesson (stage)
    {
      beats: 28,
      set: 'stage',
      cast: ['max'],
      pattern: 'rings',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE 6-MONTH CHECK-IN', 'LE BILAN À 6 MOIS', 'EL BALANCE DE 6 MESES'),
      subtitle: L(`SAME PAY: $${us(EARNED)} EACH`, `MÊME SALAIRE : ${fr(EARNED)} € CHACUN`, `MISMO SUELDO: ${es(EARNED)} € CADA UNO`),
      cards: [
        {at: 1, who: 'jo', text: L('Pay-in-4, overdraft, card', 'En 4x, découvert, carte', 'A plazos, descubierto, tarjeta'), result: L(`-$${us(-JO_END)}`, `-${fr(-JO_END)} €`, `-${es(-JO_END)} €`), good: false},
        {at: 3.6, who: 'sam', text: L('Auto transfer, from month 3', 'Virement auto, dès le mois 3', 'Transferencia auto, desde el mes 3'), result: L(`+$${SAM_END}`, `+${SAM_END} €`, `+${SAM_END} €`), good: true},
        {at: 6.2, who: 'max', text: L(`$${MAX_STEP} on payday, every month`, `${MAX_STEP} € le jour de paie, chaque mois`, `${MAX_STEP} € el día de cobro, cada mes`), result: L(`+$${us(MAX_END)}`, `+${fr(MAX_END)} €`, `+${es(MAX_END)} €`), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('JO–MAX GAP', 'ÉCART JO – MAX', 'DIFERENCIA JO – MAX'), value: GAP, suffix: L(' in 6 months', ' en 6 mois', ' en 6 meses')},
      captions: [
        {at: 12.6, len: 7.2, text: L(`Max keeps {${MAX_PCT}%}, Jo spends {${JO_PCT}%}.`, `Max garde {${MAX_PCT} %}, Jo dépense {${JO_PCT} %}.`, `Max guarda el {${MAX_PCT} %}, Jo gasta el {${JO_PCT} %}.`)},
        {at: 20.2, len: 7.6, text: L('What changes everything: {saving first}.', 'Ce qui change tout : {l’épargne d’abord}.', 'Lo que lo cambia todo: {ahorrar primero}.')},
      ],
    },
    // ---------------------------------------------------------------- the gag: the party cake (restaurant, trio)
    {
      beats: 20,
      set: 'restaurant',
      cast: ['jo', 'max', 'sam'],
      label: L('BACK TO THE PARTY', 'RETOUR À LA FÊTE', 'DE VUELTA A LA FIESTA'),
      labelColor: C.gold,
      labelUntil: 5.6,
      wallets: false,
      poses: {jo: HOLD_CAKE, max: 'relaxed', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'happy', sam: 'happy'},
      props: [CAKE_PROP],
      notif: {at: 5.8, len: 5.4, app: L('PAY IN 4', 'PAIEMENT EN 4X', 'PAGO EN 4 PLAZOS'), title: L('Cake: payment 1/4', 'Gâteau : échéance 1/4', 'Tarta: plazo 1/4'), body: L(`-$${CAKE_PART.toFixed(2)}`, `-${CAKE_PART.toFixed(2).replace('.', ',')} €`, `-${CAKE_PART.toFixed(2).replace('.', ',')} €`)},
      events: [
        {at: 0.6, who: 'jo', say: L('The 6-month cake: on me!', 'Le gâteau des 6 mois : j’offre !', 'La tarta de los 6 meses: ¡invito yo!')},
        {at: 5.8, who: 'max', face: 'neutral'},
        {at: 5.8, who: 'sam', face: 'shock'},
        {at: 11.2, who: 'jo', face: 'smug', say: L('Even the cake: in 4 payments!', 'Même le gâteau : en 4 fois !', '¡Hasta la tarta: en 4 plazos!')},
        {at: 15.8, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 15.8, who: 'sam', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 17.8, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('One year later', 'Un an plus tard', 'Un año después'),
  cta: {
    question: L('And you: how did your last 6 months go?', 'Et toi, ton bilan des 6 derniers mois ?', '¿Y tú? ¿Cómo van tus últimos 6 meses?'),
    prompt: L('Debt, zero or savings?', 'Dettes, zéro ou épargne ?', '¿Deudas, cero o ahorro?'),
  },
  disclaimer: L(
    'Made-up example, $2,000/month pay.\nNot financial advice.',
    'Exemple fictif, salaire de 2 000 €/mois.\nPas un conseil financier.',
    'Ejemplo ficticio, sueldo de 2 000 €/mes.\nNo es consejo financiero.',
  ),
  post: {
    title: L(`6 months, same pay: -$${us(-JO_END)}, +$${SAM_END}, +$${us(MAX_END)}`, `6 mois, même salaire : -${fr(-JO_END)} €, +${SAM_END} €, +${fr(MAX_END)} €`, `6 meses, mismo sueldo: -${es(-JO_END)} €, +${SAM_END} €, +${es(MAX_END)} €`),
    caption: L(
      `Same $${us(PAY)} pay for 6 months: $${us(EARNED)} each. Jo: pay-in-4, overdraft and credit card: -$${us(-JO_END)}. Sam: a $${SAM_STEP} auto transfer from month 3: +$${SAM_END}. Max: $${MAX_STEP} on payday: +$${us(MAX_END)} (${MAX_PCT}% of his pay). How did your last 6 months go? 👇`,
      `Même salaire de ${fr(PAY)} € depuis 6 mois, soit ${fr(EARNED)} € chacun. Jo : achats en 4x, découvert et carte de crédit : -${fr(-JO_END)} €. Sam : virement auto de ${SAM_STEP} € dès le mois 3 : +${SAM_END} €. Max : ${MAX_STEP} € le jour de paie : +${fr(MAX_END)} € (${MAX_PCT} % du salaire). Et toi, ton bilan des 6 derniers mois ? 👇`,
      `Mismo sueldo de ${es(PAY)} € durante 6 meses: ${es(EARNED)} € cada uno. Jo: compras a plazos, descubierto y tarjeta: -${es(-JO_END)} €. Sam: transferencia auto de ${SAM_STEP} € desde el mes 3: +${SAM_END} €. Max: ${MAX_STEP} € el día de cobro: +${es(MAX_END)} € (el ${MAX_PCT} % del sueldo). ¿Y tú, cómo van tus últimos 6 meses? 👇`,
    ),
    hashtags: L(
      '#savings #debt #moneytips #money #personalfinance #animation #budgetbattle',
      '#épargne #dettes #astucesargent #argent #financespersonnelles #animation #budgetbattle',
      '#ahorro #deudas #consejosdinero #dinero #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms29 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
