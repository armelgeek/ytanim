import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #25 — « Le salaire en retard ». FORMAT : LES 5 JOURS D'ATTENTE (le patron annonce 5 jours de retard,
// on suit chacun jusqu'au jour 5). Ouverture à froid au bureau, sans rembobinage. Times in BEATS (112 BPM).
// Le 28, avant la paie : Jo 60 €, Sam 180 €, Max 2 000 € (il vit avec un mois d'avance). Loyer 650 € le 1er.
//   Jo  : loyer prélevé → découvert, 5 jours × 8 € de commissions = 40 €. 60 - 650 - 40 = -630.
//   Max : loyer payé (2 000 - 650), prête 470 € à Sam. 2 000 - 650 - 470 = 880.
//   Sam : reçoit 470 €, paie le loyer, 0 € pendant 5 jours. 180 + 470 - 650 = 0.
//   Leçon : le matelas = 1 mois de dépenses (1 400 €), 100 €/mois → 14 mois.

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const RENT = 650;
const START = {jo: 60, sam: 180, max: 2000};
const DAYS = 5;
const FEE_DAY = 8;
const JO_FEES = DAYS * FEE_DAY; // 40
const LOAN = RENT - START.sam; // 470
const EXPENSES = 1400;
const MONTHLY = 100;
const MONTHS = EXPENSES / MONTHLY; // 14
const fr = (v: number) => v.toLocaleString('fr-FR').replace(/\s/g, ' ');
const us = (v: number) => v.toLocaleString('en-US');
const es = (v: number) => v.toLocaleString('es-ES');

export const spec: SeriesSpec = {
  id: 'ms25',
  n: 25,
  title: L('The late paycheck', 'Le salaire en retard', 'El sueldo con retraso'),
  start: START,
  expect: {jo: START.jo - RENT - JO_FEES, sam: START.sam + LOAN - RENT, max: START.max - RENT - LOAN},
  hook: {
    set: 'office',
    style: 'cold',
    poses: {jo: 'handsOnHead', max: 'relaxed', sam: 'shock'},
    faces: {jo: 'shock', max: 'neutral', sam: 'shock'},
    line: L(`“PAY IS ${DAYS} DAYS LATE.”`, `« LA PAIE A ${DAYS} JOURS DE RETARD. »`, `«EL SUELDO LLEGA ${DAYS} DÍAS TARDE.»`),
    label: L('THE 28TH', 'LE 28', 'EL DÍA 28'),
    question: L(`Who gets through {${DAYS} days}?`, `Qui tient {${DAYS} jours} ?`, `¿Quién aguanta {${DAYS} días}?`),
  },
  scenes: [
    // ---------------------------------------------------------------- the announcement (office, trio + boss)
    {
      beats: 21,
      set: 'office',
      cast: ['jo', 'max', 'sam'],
      label: L('THE 28TH', 'LE 28', 'EL DÍA 28'),
      labelColor: C.gold,
      poses: {jo: 'relaxed', max: 'relaxed', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'neutral', sam: 'neutral'},
      guest: {in: 0.2, out: 6.6},
      events: [
        {at: 0.6, who: 'guest', pose: 'handUp', face: 'sad', say: L(`Payroll is ${DAYS} days late, sorry!`, `La paie a ${DAYS} jours de retard, désolé !`, `El sueldo llega ${DAYS} días tarde, ¡perdón!`)},
        {at: 7.0, who: 'jo', pose: 'handsOnHead', face: 'shock', act: 'tremble', actLen: 1.4, say: L('But rent is on the 1st!', 'Mais le loyer, c’est le 1er !', '¡Pero el alquiler es el día 1!')},
        {at: 11.8, who: 'sam', pose: 'shrug', face: 'neutral', say: L('I’ll manage… I think.', 'Je vais gérer… je crois.', 'Me las arreglo… creo.')},
        {at: 16.0, who: 'max', facing: -1, pose: 'handUp', face: 'smug', say: L('No stress for me.', 'Aucun stress pour moi.', 'Cero estrés para mí.')},
      ],
    },
    // ---------------------------------------------------------------- Jo: rent → overdraft (bank, the banker)
    {
      beats: 22,
      set: 'bank',
      cast: ['jo'],
      itemStyle: 'quick',
      poses: {jo: 'relaxed'},
      faces: {jo: 'neutral'},
      guest: {in: 0.2, out: 14.6},
      items: [{at: 14.8, icon: 'bill', label: L(`${DAYS} days × $${FEE_DAY}`, `${DAYS} jours × ${FEE_DAY} €`, `${DAYS} días × ${FEE_DAY} €`), price: JO_FEES, side: 1}],
      events: [
        {at: 0.4, who: 'guest', pose: 'handUp', face: 'neutral', say: L('Rent taken: you’re overdrawn.', 'Loyer prélevé : vous êtes à découvert.', 'Alquiler cobrado: está en descubierto.')},
        {at: 1.0, who: 'jo', money: -RENT, moneyTo: 'guest', pose: 'shock', face: 'shock', act: 'pop'},
        {at: 6.2, who: 'jo', pose: 'beg', face: 'sad', say: L(`My pay comes in ${DAYS} days!`, `Ma paie arrive dans ${DAYS} jours !`, `¡Mi sueldo llega en ${DAYS} días!`)},
        {at: 10.8, who: 'guest', pose: 'shrug', face: 'neutral', say: L(`So $${FEE_DAY} a day.`, `Alors ${FEE_DAY} € par jour.`, `Entonces ${FEE_DAY} € al día.`)},
        {at: 15.4, who: 'jo', pose: 'sad', face: 'sad', act: 'nod'},
      ],
      captions: [{at: 15.6, len: 6.2, hl: C.red, text: L(`${DAYS} days late: {$${JO_FEES}} of fees.`, `${DAYS} jours de retard : {${JO_FEES} €} de frais.`, `${DAYS} días de retraso: {${JO_FEES} €} de comisiones.`)}],
    },
    // ---------------------------------------------------------------- Max: one month ahead, lends to Sam (café)
    {
      beats: 20,
      set: 'cafe',
      cast: ['max'],
      itemStyle: 'quick',
      poses: {max: 'phone'},
      faces: {max: 'happy'},
      items: [{at: 1.0, icon: 'house', label: L('Rent', 'Loyer', 'Alquiler'), price: RENT, side: 1}],
      events: [
        {at: 0, who: 'max', hold: 'phone'},
        {at: 0.2, who: 'max', say: L('Rent paid. Like every month.', 'Loyer payé. Comme chaque mois.', 'Alquiler pagado. Como cada mes.')},
        {at: 10.6, who: 'max', money: -LOAN, moneyTo: 'away', hold: null, pose: 'thumbsUp', face: 'smug', say: L('Sent. Pay me back on day 5.', 'Envoyé. Tu me rends le 5.', 'Enviado. Me lo devuelves el 5.')},
        {at: 16.8, who: 'max', pose: 'crossArms', face: 'smug', act: 'nod'},
      ],
      notif: {at: 5.0, len: 5.2, app: L('MESSAGES', 'MESSAGES', 'MENSAJES'), title: L('Sam', 'Sam', 'Sam'), body: L(`Can you lend me $${LOAN}? Please…`, `Tu peux me prêter ${LOAN} € ? Stp…`, `¿Me prestas ${LOAN} €? Porfa…`)},
      captions: [{at: 11.2, len: 7.4, hl: C.green, text: L('His salary always pays {next month}.', 'Son salaire paie toujours {le mois suivant}.', 'Su sueldo siempre paga {el mes siguiente}.')}],
    },
    // ---------------------------------------------------------------- Sam: borrowed, $0 for 5 days (kitchen)
    {
      beats: 19,
      set: 'kitchen',
      cast: ['sam'],
      itemStyle: 'quick',
      poses: {sam: 'relaxed'},
      faces: {sam: 'happy'},
      items: [{at: 4.2, icon: 'house', label: L('Rent', 'Loyer', 'Alquiler'), price: RENT, side: 1}],
      events: [
        {at: 0.2, who: 'sam', money: LOAN, pose: 'fist', face: 'happy', say: L('Phew, thanks Max!', 'Ouf, merci Max !', '¡Uf, gracias Max!')},
        {at: 6.4, who: 'sam', pose: 'sad', face: 'sad', say: L(`$0 for ${DAYS} days… pasta.`, `0 € pendant ${DAYS} jours… pâtes.`, `0 € durante ${DAYS} días… pasta.`)},
        {at: 16.4, who: 'sam', pose: 'tired', face: 'tired', act: 'nod'},
      ],
      captions: [{at: 11.0, len: 7.4, hl: C.red, text: L(`Borrowed $${LOAN}: the month starts {in debt}.`, `${LOAN} € empruntés : le mois commence {endetté}.`, `${LOAN} € prestados: el mes empieza {endeudado}.`)}],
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
      title: L('ONE MONTH AHEAD', 'UN MOIS D’AVANCE', 'UN MES POR DELANTE'),
      subtitle: L(`PAY ${DAYS} DAYS LATE`, `PAIE EN RETARD DE ${DAYS} JOURS`, `SUELDO ${DAYS} DÍAS TARDE`),
      cards: [
        {at: 1, who: 'jo', text: L(`Overdraft for ${DAYS} days`, `Découvert pendant ${DAYS} jours`, `Descubierto ${DAYS} días`), result: L(`-$${JO_FEES} in fees`, `-${JO_FEES} € de frais`, `-${JO_FEES} € de comisiones`), good: false},
        {at: 3.6, who: 'sam', text: L('Borrowed from Max', 'Emprunté à Max', 'Prestado por Max'), result: L(`$${LOAN} owed`, `${LOAN} € à rendre`, `Debe ${LOAN} €`), good: false},
        {at: 6.2, who: 'max', text: L('One month ahead', 'Un mois d’avance', 'Un mes por delante'), result: L('0 stress', '0 stress', '0 estrés'), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('THE CUSHION: 1 MONTH OF SPENDING', 'LE MATELAS : 1 MOIS DE DÉPENSES', 'EL COLCHÓN: 1 MES DE GASTOS'), value: EXPENSES, suffix: L('', '', '')},
      captions: [
        {at: 12.6, len: 7.4, text: L(`$${MONTHLY} a month: ready in {${MONTHS} months}.`, `${MONTHLY} € par mois : prêt en {${MONTHS} mois}.`, `${MONTHLY} € al mes: listo en {${MONTHS} meses}.`)},
        {at: 20.4, len: 7.4, text: L('Then each pay covers {next month}.', 'Ensuite, chaque paie couvre {le mois suivant}.', 'Luego cada sueldo cubre {el mes siguiente}.')},
      ],
    },
    // ---------------------------------------------------------------- the gag (office, day 5, the contract)
    {
      beats: 18,
      set: 'office',
      cast: ['jo', 'max', 'sam'],
      label: L('DAY 5', 'JOUR 5', 'DÍA 5'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'relaxed', max: 'relaxed', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'neutral', sam: 'happy'},
      guest: {in: 0.2, out: 4.6},
      events: [
        {at: 0.6, who: 'guest', pose: 'handUp', face: 'happy', say: L('Salaries are in!', 'Les salaires sont versés !', '¡Ya están los sueldos!')},
        {at: 4.8, who: 'jo', pose: 'beg', face: 'happy', say: L('Max, can I borrow too?', 'Max, tu me prêtes aussi ?', 'Max, ¿me prestas a mí?')},
        {at: 9.2, who: 'max', facing: -1, pose: 'handUp', face: 'smug', say: L('Sure. Sign the contract.', 'OK. Signe le contrat.', 'Vale. Firma el contrato.')},
        {at: 13.4, who: 'jo', pose: 'shock', face: 'shock', act: 'tremble', actLen: 1.4, sting: true},
        {at: 13.4, who: 'sam', pose: 'shrug', face: 'happy'},
      ],
      freeze: {at: 15.6, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('The 10-minute budget', 'Le budget en 10 min', 'El presupuesto en 10 min'),
  cta: {
    question: L('Pay 5 days late: could you hold on?', 'Paie en retard de 5 jours : tu tiens ?', 'Sueldo 5 días tarde: ¿aguantas?'),
    prompt: L('Say how many days you’d last!', 'Dis combien de jours tu tiens !', '¡Di cuántos días aguantas!'),
  },
  disclaimer: L(
    `Made-up example: $${FEE_DAY}/day overdraft fee.\nNot financial advice.`,
    `Exemple fictif : ${FEE_DAY} €/jour de commission.\nPas un conseil financier.`,
    `Ejemplo ficticio: ${FEE_DAY} €/día de comisión.\nNo es consejo financiero.`,
  ),
  post: {
    title: L(`Pay ${DAYS} days late: who holds on?`, `La paie a ${DAYS} jours de retard : qui tient ?`, `Sueldo ${DAYS} días tarde: ¿quién aguanta?`),
    caption: L(
      `Pay is ${DAYS} days late, rent is due on the 1st. Jo: overdraft, $${JO_FEES} of fees. Sam: borrows $${us(LOAN)} from Max and eats pasta. Max: lives one month ahead, zero stress. How many days could you last? 👇`,
      `La paie a ${DAYS} jours de retard, le loyer tombe le 1er. Jo : découvert, ${JO_FEES} € de frais. Sam : emprunte ${fr(LOAN)} € à Max et mange des pâtes. Max : un mois d’avance, zéro stress. Tu tiendrais combien de jours ? 👇`,
      `El sueldo llega ${DAYS} días tarde y el alquiler vence el día 1. Jo: descubierto, ${JO_FEES} € de comisiones. Sam: pide ${es(LOAN)} € a Max y come pasta. Max: un mes por delante, cero estrés. ¿Cuántos días aguantarías? 👇`,
    ),
    hashtags: L(
      '#paycheck #emergencyfund #money #budget #personalfinance #animation #budgetbattle',
      '#salaire #épargnedeprécaution #argent #budget #financespersonnelles #animation #budgetbattle',
      '#sueldo #fondodeemergencia #dinero #presupuesto #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms25 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
