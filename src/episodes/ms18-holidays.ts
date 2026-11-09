import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #18 — « Les vacances ». FORMAT : DE JANVIER À LA RENTRÉE. En janvier, chacun annonce son plan
// pour l'été ; on suit comment chacun le finance, puis la rentrée avec les photos… et la facture.
// Ouverture à froid en terrasse, sans rembobinage. Times in BEATS (112 BPM).
//   Max : 150 €/mois sur un compte à part de janvier à décembre = 1 800 € -> 2 semaines payées comptant.
//   Sam : commence en mai : 3 mois × 150 € = 450 € -> 3 jours de camping.
//   Jo  : crédit de 1 800 € à 7 %/an sur 12 mois -> mensualité 155,75 € (affichée 156 €), total 1 869 €.
//         Compte : 300 + 1 800 (prêt) - 1 800 (séjour) - 156 (1re mensualité, en septembre) = 144.

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const SAVE = 150;
const TRIP = SAVE * 12; // 1 800
const SAM_TRIP = SAVE * 3; // 450
const r = 0.07 / 12;
const JO_PAY_EXACT = (TRIP * r) / (1 - Math.pow(1 + r, -12)); // 155.75
const JO_PAY = Math.round(JO_PAY_EXACT); // 156
const JO_TOTAL = Math.round(JO_PAY_EXACT * 12); // 1 869
const INTEREST = JO_TOTAL - TRIP; // 69
const fr = (v: number) => v.toLocaleString('fr-FR').replace(/\s/g, ' ');
const us = (v: number) => v.toLocaleString('en-US');
const es = (v: number) => v.toLocaleString('es-ES');
const amt = (v: number) => L(`$${us(v)}`, `${fr(v)} €`, `${es(v)} €`);
const MONTH = L('MONTH', 'MOIS', 'MES');
const POT = L('HOLIDAYS', 'VACANCES', 'VACACIONES');

export const spec: SeriesSpec = {
  id: 'ms18',
  n: 18,
  title: L('The holidays', 'Les vacances', 'Las vacaciones'),
  start: {jo: 300, sam: 300, max: 300},
  expect: {jo: 300 - JO_PAY, sam: 300, max: 300},
  hook: {
    set: 'cafe',
    style: 'cold',
    poses: {jo: 'armsWide', max: 'thumbsUp', sam: 'handUp'},
    faces: {jo: 'happy', max: 'happy', sam: 'happy'},
    line: L('“WE’RE GOING AWAY THIS SUMMER!”', '« ON PART CET ÉTÉ ! »', '«¡NOS VAMOS ESTE VERANO!»'),
    label: L('JANUARY', 'JANVIER', 'ENERO'),
    question: L('Who goes away {stress-free}?', 'Qui part {vraiment} sans stress ?', '¿Quién se va {sin estrés}?'),
  },
  scenes: [
    // ---------------------------------------------------------------- January: three plans (cafe, trio)
    {
      beats: 17,
      set: 'cafe',
      cast: ['jo', 'max', 'sam'],
      label: L('JANUARY', 'JANVIER', 'ENERO'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'relaxed', max: 'handUp', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'happy', sam: 'neutral'},
      events: [
        {at: 0.6, who: 'max', say: L(`I put $${SAVE} aside every month.`, `Je mets ${SAVE} € de côté par mois.`, `Aparto ${SAVE} € cada mes.`)},
        {at: 5.8, who: 'jo', pose: 'fist', face: 'happy', say: L('I’ll take a loan!', 'Moi, je ferai un crédit !', '¡Yo pediré un crédito!')},
        {at: 10.2, who: 'sam', pose: 'shrug', face: 'neutral', say: L('I’ll see in May.', 'Moi, je verrai en mai.', 'Yo ya veré en mayo.')},
        {at: 14.4, who: 'max', pose: 'crossArms', face: 'smug', act: 'nod'},
      ],
    },
    // ---------------------------------------------------------------- Max: a separate pot, all year (kitchen)
    {
      beats: 17,
      set: 'kitchen',
      cast: ['max'],
      day: 1,
      dayLabel: MONTH,
      wallets: false,
      poses: {max: 'phone'},
      faces: {max: 'happy'},
      jars: [{label: POT, budget: TRIP, start: 0, color: C.green, account: true}],
      transfers: [3, 6, 9, 12].map((m, k) => ({at: 2.4 + k * 2.4, jar: 0, amount: SAVE * 3, day: m, external: true})),
      events: [
        {at: 0, who: 'max', hold: 'phone'},
        {at: 0.4, who: 'max', say: L('Automatic transfer. Done.', 'Virement automatique. Fini.', 'Transferencia automática. Listo.')},
        {at: 12.0, who: 'max', hold: null, pose: 'thumbsUp', face: 'smug', act: 'nod'},
      ],
      captions: [{at: 11.0, len: 6, hl: C.green, text: L(`{$${SAVE}/month} × 12 = {$${us(TRIP)}}.`, `{${SAVE} €/mois} × 12 = {${fr(TRIP)} €}.`, `{${SAVE} €/mes} × 12 = {${es(TRIP)} €}.`)}],
    },
    // ---------------------------------------------------------------- Sam: starts in May (bedroom)
    {
      beats: 16,
      set: 'bedroom',
      cast: ['sam'],
      day: 5,
      dayLabel: MONTH,
      wallets: false,
      poses: {sam: 'tired'},
      faces: {sam: 'neutral'},
      jars: [{label: POT, budget: TRIP, start: 0, color: C.green, account: true}],
      transfers: [5, 6, 7].map((m, k) => ({at: 2.6 + k * 2, jar: 0, amount: SAVE, day: m, external: true})),
      events: [
        {at: 0.2, who: 'sam', say: L('May… OK, I start.', 'Mai… bon, je m’y mets.', 'Mayo… vale, empiezo.')},
        {at: 9.0, who: 'sam', pose: 'shrug', face: 'sad', say: L('$450… 3 days of camping.', '450 €… 3 jours de camping.', '450 €… 3 días de camping.')},
      ],
    },
    // ---------------------------------------------------------------- Jo: the holiday loan (bank)
    {
      beats: 19,
      set: 'bank',
      cast: ['jo'],
      itemStyle: 'quick',
      day: 7,
      dayLabel: MONTH,
      poses: {jo: 'fist'},
      faces: {jo: 'happy'},
      items: [{at: 5.4, icon: 'plane', label: L('2 weeks away', '2 semaines de vacances', '2 semanas de vacaciones'), price: TRIP, side: 1}],
      events: [
        {at: 0.2, who: 'jo', say: L(`$${us(TRIP)} loan, approved!`, `Crédit de ${fr(TRIP)} €, accepté !`, `¡Crédito de ${es(TRIP)} €, aprobado!`)},
        {at: 3.6, who: 'jo', money: TRIP, pose: 'armsWide', face: 'happy', act: 'jump', amount: 0.4},
        {at: 5.4, who: 'jo', pose: 'spendLow', face: 'happy'},
        {at: 8.4, who: 'jo', pose: 'proud', face: 'smug', act: 'nod'},
      ],
      stamps: [{at: 9.0, until: 15.6, text: L('LOAN AT 7%', 'CRÉDIT À 7 %', 'CRÉDITO AL 7 %'), size: 84, shake: true}],
      captions: [{at: 9.2, len: 7.4, hl: C.red, text: L(`12 payments of $${JO_PAY}: {$${us(JO_TOTAL)}}.`, `12 mensualités de ${JO_PAY} € : {${fr(JO_TOTAL)} €}.`, `12 cuotas de ${JO_PAY} €: {${es(JO_TOTAL)} €}.`)}],
    },
    // ---------------------------------------------------------------- back to work: the photos… and the bill (flat, trio)
    {
      beats: 20,
      set: 'room',
      cast: ['jo', 'max', 'sam'],
      label: L('SEPTEMBER 1ST', '1ER SEPTEMBRE', '1 DE SEPTIEMBRE'),
      labelColor: C.gold,
      poses: {jo: 'phone', max: 'relaxed', sam: 'tired'},
      faces: {jo: 'happy', max: 'happy', sam: 'tired'},
      notif: {at: 6.0, len: 6, app: L('BANK', 'BANQUE', 'BANCO'), title: L('Holiday loan, payment 1/12', 'Crédit vacances, mensualité 1/12', 'Crédito vacaciones, cuota 1/12'), body: L(`-$${JO_PAY}`, `-${JO_PAY} €`, `-${JO_PAY} €`)},
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 0.6, who: 'jo', say: L('Look at my holiday photos!', 'Regardez mes photos de vacances !', '¡Mirad mis fotos de vacaciones!')},
        {at: 6.4, who: 'jo', money: -JO_PAY, hold: null, pose: 'shock', face: 'shock', act: 'tremble', actLen: 1.4},
        {at: 12.4, who: 'max', facing: -1, pose: 'thumbsUp', face: 'smug', say: L('Mine are paid for.', 'Les miennes sont payées.', 'Las mías están pagadas.')},
        {at: 16.4, who: 'sam', pose: 'shrug', face: 'tired', act: 'nod'},
      ],
    },
    // ---------------------------------------------------------------- the lesson (stage)
    {
      beats: 29,
      set: 'stage',
      cast: ['max'],
      pattern: 'rings',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE HOLIDAY POT', 'LA CAGNOTTE VACANCES', 'EL BOTE DE VACACIONES'),
      subtitle: L('SAME SUMMER, 3 WAYS', 'MÊME ÉTÉ, 3 FAÇONS', 'MISMO VERANO, 3 MANERAS'),
      cards: [
        {at: 1, who: 'jo', text: L('Loan at 7%, paid until next summer', 'Crédit à 7 %, payé jusqu’à l’été suivant', 'Crédito al 7 %, pagado hasta el verano siguiente'), result: amt(JO_TOTAL), good: false},
        {at: 3.6, who: 'sam', text: L('Saving started in May', 'Épargne commencée en mai', 'Ahorro empezado en mayo'), result: L(`3 days, $${SAM_TRIP}`, `3 jours, ${SAM_TRIP} €`, `3 días, ${SAM_TRIP} €`), good: false},
        {at: 6.2, who: 'max', text: L(`$${SAVE}/month since January`, `${SAVE} €/mois depuis janvier`, `${SAVE} €/mes desde enero`), result: L('2 weeks, paid', '2 semaines, payées', '2 semanas, pagadas'), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('JO’S LOAN COSTS HIM', 'LE CRÉDIT DE JO LUI COÛTE', 'EL CRÉDITO DE JO LE CUESTA'), value: INTEREST, suffix: L(' extra', ' de plus', ' de más')},
      captions: [
        {at: 12.6, len: 7.6, text: L(`And he pays {$${JO_PAY} a month} until next July.`, `Et il paie {${JO_PAY} € par mois} jusqu’en juillet prochain.`, `Y paga {${JO_PAY} € al mes} hasta el julio siguiente.`)},
        {at: 20.4, len: 8, text: L('Open {a separate account}: holiday money stays put.', 'Ouvre {un compte à part} : l’argent des vacances y reste.', 'Abre {una cuenta aparte} para las vacaciones.')},
      ],
    },
    // ---------------------------------------------------------------- the gag (flat, night)
    {
      beats: 17,
      set: 'roomNight',
      cast: ['jo', 'max', 'sam'],
      wallets: false,
      poses: {jo: 'relaxed', max: 'handUp', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'happy', sam: 'neutral'},
      events: [
        {at: 0.6, who: 'max', facing: -1, say: L('Off again tomorrow. Can you mind my cat?', 'Je repars demain. Tu gardes mon chat ?', 'Me vuelvo a ir mañana. ¿Cuidas de mi gato?')},
        {at: 6.4, who: 'jo', pose: 'shrug', face: 'tired', say: L('Sure… I’m not going anywhere. I’m paying.', 'Oui… moi je pars plus. Je rembourse.', 'Sí… yo ya no me voy. Estoy pagando.')},
        {at: 12.4, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 12.4, who: 'sam', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 14.6, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('The $1,200 phone', 'Le téléphone à 1 200 €', 'El móvil de 1 200 €'),
  cta: {
    question: L('Your holidays: loan, last minute or pot?', 'Tes vacances : crédit, dernière minute ou cagnotte ?', 'Tus vacaciones: ¿crédito, último minuto o bote?'),
    prompt: L('Answer 1, 2 or 3!', 'Réponds 1, 2 ou 3 !', '¡Responde 1, 2 o 3!'),
  },
  disclaimer: L(
    'Example: loan at 7%/year over 12 months,\nmade-up prices. Not financial advice.',
    'Exemple : crédit à 7 %/an sur 12 mois,\nprix fictifs. Pas un conseil financier.',
    'Ejemplo: crédito al 7 %/año en 12 meses,\nprecios ficticios. No es consejo financiero.',
  ),
  post: {
    title: L('Same summer: paid for, or paid back for a year', 'Même été : payé d’avance, ou remboursé pendant un an', 'Mismo verano: pagado antes, o devuelto durante un año'),
    caption: L(
      `Max: $${SAVE}/month since January = $${us(TRIP)}, 2 weeks paid. Sam: started in May, 3 days of camping. Jo: loan at 7% = $${us(JO_TOTAL)}, $${JO_PAY}/month until next July. Your holidays: loan, last minute or pot? 1, 2 or 3 👇`,
      `Max : ${SAVE} €/mois depuis janvier = ${fr(TRIP)} €, 2 semaines payées. Sam : commencé en mai, 3 jours de camping. Jo : crédit à 7 % = ${fr(JO_TOTAL)} €, ${JO_PAY} €/mois jusqu’en juillet prochain. Tes vacances : crédit, dernière minute ou cagnotte ? 1, 2 ou 3 👇`,
      `Max: ${SAVE} €/mes desde enero = ${es(TRIP)} €, 2 semanas pagadas. Sam: empezó en mayo, 3 días de camping. Jo: crédito al 7 % = ${es(JO_TOTAL)} €, ${JO_PAY} €/mes hasta el julio siguiente. ¿Tus vacaciones: crédito, último minuto o bote? 1, 2 o 3 👇`,
    ),
    hashtags: L(
      '#holidays #vacation #savings #money #personalfinance #animation #budgetbattle',
      '#vacances #épargne #argent #budget #financespersonnelles #animation #budgetbattle',
      '#vacaciones #ahorro #dinero #presupuesto #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms18 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
