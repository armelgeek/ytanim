import {simulateDebt} from '../lib/finance';
import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #3 — « La facture surprise » (épargne de précaution). Times in BEATS (112 BPM).
// Même facture : 600 €. Même compte courant au départ : 500 €.
//   Jo  : crédit renouvelable 21 %/an, 30 €/mois -> SIM.length-1 mois, total payé TOTAL (calculé ci-dessous)
//   Sam : paie depuis son compte -> -100 € de découvert 20 jours : agios ≈ 1 € + 4 commissions × 8 € = 33 €
//   Max : fonds d'urgence (compte séparé 3 000 €) -> 0 € de frais, wallet intact

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const BILL = 600;
const SIM = simulateDebt(BILL, 0.21, () => 30);
const MONTHS = SIM.length - 1; // 25
const TOTAL = Math.round(SIM[SIM.length - 1].paid); // 745
const SAM_FEES = 1 + 4 * 8; // 33
const fmt = (v: number) => ({en: `$${v.toLocaleString('en-US')}`, fr: `${v.toLocaleString('fr-FR').replace(/\s/g, ' ')} €`, es: `${v.toLocaleString('es-ES')} €`});

export const spec: SeriesSpec = {
  id: 'ms03',
  n: 3,
  title: L('The surprise bill', 'La facture surprise', 'La factura sorpresa'),
  start: {jo: 500, sam: 500, max: 500},
  expect: {jo: 500, sam: 500 - BILL - SAM_FEES, max: 500},
  hook: {
    line: L('SAME BILL.', 'MÊME FACTURE.', 'MISMA FACTURA.'),
    label: L(`$${BILL}… REAL COST:`, `${BILL} €… COÛT RÉEL :`, `${BILL} €… COSTE REAL:`),
    question: L('Why does it cost Jo {more}?', 'Pourquoi Jo la paie {plus cher} ?', '¿Por qué a Jo le cuesta {más}?'),
    rewind: L('THE 10TH, 8 AM', 'LE 10, 8 H', 'EL DÍA 10, 8:00'),
    tags: {
      jo: {label: L('Credit card', 'Crédit', 'Crédito'), amount: TOTAL},
      sam: {label: L('Overdraft', 'Découvert', 'Descubierto'), amount: BILL + SAM_FEES},
      max: {label: L('Savings', 'Épargne', 'Ahorro'), amount: BILL},
    },
  },
  scenes: [
    // ---------------------------------------------------------------- the three bills
    {
      beats: 14,
      set: 'room',
      cast: ['jo', 'max', 'sam'],
      label: L('THE 10TH', 'LE 10 DU MOIS', 'EL DÍA 10'),
      poses: {jo: 'phone', max: 'relaxed', sam: 'relaxed'},
      faces: {jo: 'neutral', max: 'smug', sam: 'happy'},
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 0.4, who: 'jo', pose: 'shock', face: 'shock', act: 'tremble', sfx: 'notif', say: L('The car… $600!', 'La voiture… 600 € !', 'El coche… ¡600 €!'), len: 2.2},
        {at: 1.2, who: 'jo', hold: null, pose: 'handsOnHead'},
        {at: 2.8, who: 'sam', pose: 'shock', face: 'shock', act: 'pop', sfx: 'notif', say: L('The dentist: $600!', 'Le dentiste : 600 € !', 'El dentista: ¡600 €!'), len: 2.2},
        {at: 5.2, who: 'max', pose: 'shrug', face: 'neutral', sfx: 'notif', say: L('Washing machine: $600.', 'Machine à laver : 600 €.', 'Lavadora: 600 €.'), len: 2.2},
        {at: 7.6, who: 'jo', pose: 'shrug', face: 'angry', say: L('And you’re CALM?!', 'Et t’es CALME ?!', '¿¡Y estás TRANQUILO!?'), len: 1.8},
        {at: 7.6, who: 'sam', pose: 'shrug', face: 'angry', say: L('And you’re CALM?!', 'Et t’es CALME ?!', '¿¡Y estás TRANQUILO!?'), len: 1.8},
        {at: 7.6, who: 'max', facing: -1},
        {at: 9.4, who: 'max', pose: 'crossArms', face: 'smug', act: 'nod', facing: 1, say: L('I have an emergency fund.', 'J’ai un fonds d’urgence.', 'Tengo un fondo de emergencia.'), len: 2.4},
      ],
      captions: [{at: 10.2, len: 3.8, text: L('Same salary. {Same bill.}', 'Même salaire. {Même facture.}', 'Mismo sueldo. {Misma factura.}')}],
    },
    // ---------------------------------------------------------------- Jo: "pre-approved credit"
    {
      beats: 18,
      set: 'garage',
      cast: ['jo'],
      itemStyle: 'quick',
      poses: {jo: 'phone'},
      faces: {jo: 'sad'},
      items: [{at: 5.2, icon: 'car', label: L('Garage', 'Garage', 'Taller'), price: BILL, side: 1}],
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 1.0, who: 'jo', pose: 'shock', face: 'shock', sfx: 'notif'},
        {at: 3.4, who: 'jo', money: BILL, hold: null, pose: 'fist', face: 'happy', act: 'jump', say: L('SAVED!', 'SAUVÉ !', '¡SALVADO!'), len: 1.6},
        {at: 7.2, who: 'jo', pose: 'thumbsUp', face: 'happy', say: L('It’s only $30 a month!', 'C’est que 30 € par mois !', '¡Son solo 30 € al mes!'), len: 2.4},
        {at: 12.2, who: 'jo', pose: 'shock', face: 'shock', act: 'tremble'},
        {at: 13.4, who: 'jo', pose: 'floor', face: 'sad', act: 'pop', sfx: 'trombone'},
      ],
      notif: {at: 1.0, len: 2.4, app: L('BANK', 'BANQUE', 'BANCO'), title: L('Pre-approved credit!', 'Crédit pré-accordé !', '¡Crédito preaprobado!'), body: L('$600 now, only $30/month', '600 € tout de suite, 30 €/mois', '600 € ya, solo 30 €/mes')},
      stamps: [{at: 9.8, text: L('21% INTEREST', 'TAUX 21 %', 'INTERÉS 21 %'), size: 92, shake: true}],
      captions: [
        {at: 9.8, len: 3.4, hl: C.red, text: L(`$30 a month for {${MONTHS} months}…`, `30 € par mois pendant {${MONTHS} mois}…`, `30 € al mes durante {${MONTHS} meses}…`)},
        {at: 13.4, len: 4.6, hl: C.red, text: L(`Total: {$${TOTAL}} for a $600 bill.`, `Total : {${TOTAL} €} pour une facture de 600 €.`, `Total: {${TOTAL} €} por una factura de 600 €.`)},
      ],
    },
    // ---------------------------------------------------------------- Sam: the overdraft fees
    {
      beats: 17,
      set: 'clinic',
      cast: ['sam'],
      itemStyle: 'quick',
      poses: {sam: 'relaxed'},
      faces: {sam: 'neutral'},
      items: [
        {at: 1.6, icon: 'bill', label: L('Dentist', 'Dentiste', 'Dentista'), price: BILL, side: 1},
        {at: 6.2, icon: 'bill', label: L('Interest', 'Agios', 'Intereses'), price: 1, side: -1},
        {at: 7.2, icon: 'card', label: L('Bank fee', 'Commission', 'Comisión'), price: 8, side: 1},
        {at: 8.2, icon: 'card', label: L('Bank fee', 'Commission', 'Comisión'), price: 8, side: -1},
        {at: 9.2, icon: 'card', label: L('Bank fee', 'Commission', 'Comisión'), price: 8, side: 1},
        {at: 10.2, icon: 'card', label: L('Bank fee', 'Commission', 'Comisión'), price: 8, side: -1},
      ],
      events: [
        {at: 0.2, who: 'sam', say: L('I’ll pay it from my account.', 'Je paie avec mon compte.', 'Lo pago con mi cuenta.'), len: 2.2},
        {at: 2.6, who: 'sam', pose: 'thumbsUp', face: 'happy', say: L('Just $100 overdrawn.', 'Juste 100 € de découvert.', 'Solo 100 € en negativo.'), len: 2.4},
        {at: 6.2, who: 'sam', pose: 'shock', face: 'shock', act: 'pop'},
        {at: 8.0, who: 'sam', act: 'tremble', actLen: 3},
        {at: 11.4, who: 'sam', pose: 'handsOnHead', face: 'shock', say: L(`$${SAM_FEES} in fees for $100?!`, `${SAM_FEES} € de frais pour 100 € ?!`, `¡¿${SAM_FEES} € de comisiones por 100 €?!`), len: 2.6},
        {at: 14, who: 'sam', pose: 'shrug', face: 'sad'},
      ],
      stamps: [{at: 5.0, until: 7.0, text: L('OVERDRAWN', 'DÉCOUVERT', 'EN ROJO'), size: 96, shake: true}],
      captions: [{at: 14.0, len: 3.0, hl: C.red, text: L(`The overdraft {costs}.`, `Le découvert, {ça coûte}.`, `El descubierto {cuesta}.`)}],
    },
    // ---------------------------------------------------------------- Max: the emergency fund
    {
      beats: 16,
      set: 'kitchen',
      cast: ['max'],
      itemStyle: 'quick',
      poses: {max: 'relaxed'},
      jars: [{label: L('EMERGENCY FUND', 'FONDS D’URGENCE', 'FONDO DE EMERGENCIA'), budget: 3000, start: 3000, color: C.green, account: true}],
      items: [{at: 3.0, jar: 0, icon: 'bill', label: L('Washing machine', 'Machine à laver', 'Lavadora'), price: BILL, side: 1}],
      events: [
        {at: 0.2, who: 'max', pose: 'handUp', face: 'happy', say: L('That’s what it’s for.', 'C’est fait pour ça.', 'Para eso está.'), len: 2.2},
        {at: 3.0, who: 'max', pose: 'spendLow', face: 'smug'},
        {at: 5.4, who: 'max', pose: 'thumbsUp', face: 'happy', say: L('Zero fees. Zero stress.', 'Zéro frais. Zéro stress.', 'Cero comisiones. Cero estrés.'), len: 2.4},
        {at: 9.0, who: 'max', pose: 'crossArms', face: 'smug', say: L('I refill it: $200/month.', 'Je le recharge : 200 €/mois.', 'Lo recargo: 200 €/mes.'), len: 2.6},
        {at: 12.0, who: 'max', act: 'nod'},
      ],
      stamps: [{at: 5.6, until: 8.8, text: L('$0 FEES', '0 € DE FRAIS', '0 € DE COMISIONES'), x: 760, y: 1265, size: 56, rot: -8, color: C.gold}],
      captions: [{at: 12.0, len: 4.0, text: L('Wallet untouched: {$500}.', 'Compte courant intact : {500 €}.', 'Cuenta corriente intacta: {500 €}.')}],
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
      title: L('EMERGENCY FUND', 'FONDS D’URGENCE', 'FONDO DE EMERGENCIA'),
      subtitle: L('SAME $600 BILL', 'MÊME FACTURE DE 600 €', 'MISMA FACTURA DE 600 €'),
      cards: [
        {at: 1, who: 'jo', text: L('Credit card at 21%, 25 months', 'Crédit à 21 %, 25 mois', 'Crédito al 21 %, 25 meses'), result: fmt(TOTAL), good: false},
        {at: 3.6, who: 'sam', text: L('Overdraft, interest + fees', 'Découvert, agios + commissions', 'Descubierto, intereses + comisiones'), result: fmt(BILL + SAM_FEES), good: false},
        {at: 6.2, who: 'max', text: L('Emergency fund, no fees', 'Fonds d’urgence, aucun frais', 'Fondo de emergencia, sin comisiones'), result: fmt(BILL), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.6, who: 'max', pose: 'fist', act: 'jump', amount: 0.6},
      ],
      captions: [
        {at: 8.6, len: 3.8, text: L('Goal: {3 months} of needs ($1,000/month).', 'Objectif : {3 mois} de besoins (1 000 €/mois).', 'Meta: {3 meses} de gastos básicos (1.000 €/mes).')},
        {at: 12.4, len: 5.6, text: L('$200/month → {$3,000 in 15 months}.', '200 €/mois → {3 000 € en 15 mois}.', '200 €/mes → {3.000 € en 15 meses}.')},
      ],
    },
    // ---------------------------------------------------------------- punchline
    {
      beats: 13,
      set: 'roomNight',
      cast: ['jo', 'max', 'sam'],
      label: L('THAT NIGHT', 'LE SOIR', 'ESA NOCHE'),
      labelColor: C.gold,
      poses: {jo: 'phone', max: 'crossArms', sam: 'sad'},
      faces: {jo: 'neutral', max: 'smug', sam: 'sad'},
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 0.6, who: 'jo', pose: 'shock', face: 'happy', sfx: 'notif'},
        {at: 1.2, who: 'jo', hold: null, pose: 'fist', face: 'happy', act: 'jump', say: L('They offer me $1,000 more!', 'Ils me proposent 1 000 € de plus !', '¡Me ofrecen 1.000 € más!'), len: 2.6},
        {at: 4.0, who: 'jo', pose: 'armsWide', act: 'dance', actLen: 2, say: L('Party tonight?!', 'On fête ça ?!', '¿¡Lo celebramos!?'), len: 2},
        {at: 6.4, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 6.4, who: 'sam', pose: 'facepalm', face: 'tired'},
        {at: 7.6, who: 'jo', pose: 'shrug', face: 'neutral', say: L('What?', 'Quoi ?', '¿Qué?'), len: 1.6},
      ],
      freeze: {at: 10.4, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('Pay in 4', 'Paiement en 4x', 'Pago en 4 plazos'),
  disclaimer: L(
    `Simplified example: credit at 21%/yr, $30/month; overdraft $100 for 20 days.\nNot financial advice.`,
    `Exemple simplifié : crédit à 21 %/an, 30 €/mois ; découvert de 100 € pendant 20 jours.\nPas un conseil financier.`,
    `Ejemplo simplificado: crédito al 21 %/año, 30 €/mes; descubierto de 100 € durante 20 días.\nNo es consejo financiero.`,
  ),
  post: {
    title: L(`Same $600 bill. Jo pays $${TOTAL}.`, `Même facture de 600 €. Jo la paie ${TOTAL} €.`, `Misma factura de 600 €. Jo paga ${TOTAL} €.`),
    caption: L(
      `Same surprise bill for all three. Credit card: $${TOTAL}. Overdraft: $${BILL + SAM_FEES}. Emergency fund: $600. Do you have one? Comment your color 👇`,
      `Même facture surprise pour les trois. Crédit : ${TOTAL} €. Découvert : ${BILL + SAM_FEES} €. Fonds d’urgence : 600 €. Toi, t’en as un ? Commente ta couleur 👇`,
      `La misma factura sorpresa para los tres. Crédito: ${TOTAL} €. Descubierto: ${BILL + SAM_FEES} €. Fondo de emergencia: 600 €. ¿Tú tienes uno? Comenta tu color 👇`,
    ),
    hashtags: L(
      '#emergencyfund #money #credit #budget #personalfinance #animation #samesalary',
      '#fondsdurgence #argent #crédit #budget #financespersonnelles #animation #mêmesalaire',
      '#fondodeemergencia #dinero #credito #presupuesto #finanzaspersonales #animacion #mismosueldo',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms03 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
export const CHECKS = {MONTHS, TOTAL};
