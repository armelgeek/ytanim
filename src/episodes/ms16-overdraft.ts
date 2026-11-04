import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #16 — « Le découvert ». FORMAT : LE CLASSEMENT DE LA BANQUE. Le banquier (gris) présente ses
// « meilleurs clients » en compte à rebours : n°3 Max, n°2 Sam, n°1 Jo. Times in BEATS (112 BPM).
// Exemple chiffré (règles françaises simplifiées) :
//   Jo  : à découvert d'environ 400 € pendant 15 jours chaque mois. 4 commissions d'intervention à 8 € = 32 €,
//         agios 400 × 16 % × 15/365 = 2,63 € (arrondis à 3 €) -> 35 €/mois = 420 €/an. Compte : -400 -> -435.
//   Sam : un prélèvement de 45 € rejeté : 20 € de frais (plafond légal, commission comprise). 3 fois par an = 60 €.
//         Compte : 50 -> 30.
//   Max : alerte de solde + un coussin de 100 € : 0 € de frais. Compte : 300.

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const COMMISSION = 8;
const OPS = 4;
const OVERDRAFT = 400;
const AGIOS = Math.round((OVERDRAFT * 0.16 * 15) / 365); // 3
const JO_MONTH = OPS * COMMISSION + AGIOS; // 35
const JO_YEAR = JO_MONTH * 12; // 420
const REJECT = 20;
const SAM_YEAR = REJECT * 3; // 60
const fr = (v: number) => v.toLocaleString('fr-FR').replace(/\s/g, ' ');
const amt = (v: number, sign = '') => L(`${sign}$${v.toLocaleString('en-US')}`, `${sign}${fr(v)} €`, `${sign}${v.toLocaleString('es-ES')} €`);
const rank = (n: number) => ({at: 0.2, until: 3.8, text: L(`No. ${n}`, `N°${n}`, `N.º ${n}`), y: 1450, size: 120, color: C.gold, shake: true});

export const spec: SeriesSpec = {
  id: 'ms16',
  n: 16,
  title: L('The overdraft', 'Le découvert', 'Los números rojos'),
  start: {jo: -OVERDRAFT, sam: 50, max: 300},
  expect: {jo: -OVERDRAFT - JO_MONTH, sam: 50 - REJECT, max: 300},
  hook: {
    set: 'bank',
    poses: {jo: 'fist', max: 'crossArms', sam: 'shrug'},
    faces: {jo: 'happy', max: 'smug', sam: 'neutral'},
    line: L('THE BANK SAYS THANK YOU', 'LA BANQUE DIT MERCI', 'EL BANCO DA LAS GRACIAS'),
    label: L('THE 30TH', 'LE 30 DU MOIS', 'EL DÍA 30'),
    question: L('Who makes the bank {the most money}?', 'Qui rapporte {le plus} à sa banque ?', '¿Quién le da {más dinero} al banco?'),
    rewind: L('SAME MONTH, DAY 25', 'LE 25 DU MOIS', 'EL DÍA 25'),
  },
  scenes: [
    // ---------------------------------------------------------------- the flat: "the bank lends me" (trio)
    {
      beats: 16,
      set: 'room',
      cast: ['jo', 'max', 'sam'],
      label: L('THE 25TH', 'LE 25 DU MOIS', 'EL DÍA 25'),
      labelColor: C.gold,
      poses: {jo: 'relaxed', max: 'crossArms', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'neutral', sam: 'neutral'},
      events: [
        {at: 0.6, who: 'jo', say: L('I’m at -$400. No worries.', 'Je suis à -400 €, tranquille.', 'Estoy en -400 €, tranquilo.')},
        {at: 5.4, who: 'max', facing: -1, pose: 'pointUp', face: 'smug', say: L('Know what it costs you?', 'Tu sais combien ça te coûte ?', '¿Sabes cuánto te cuesta?')},
        {at: 10.2, who: 'jo', pose: 'shrug', face: 'happy', say: L('Nothing, the bank lends it!', 'Rien, la banque avance !', '¡Nada, el banco me lo presta!')},
        {at: 14.2, who: 'max', pose: 'crossArms', face: 'smug', act: 'nod'},
      ],
    },
    // ---------------------------------------------------------------- No. 3: Max (bank, banker)
    {
      beats: 15,
      set: 'bank',
      cast: ['max'],
      poses: {max: 'relaxed'},
      faces: {max: 'neutral'},
      guest: {in: 0.2},
      events: [
        {at: 0.4, who: 'guest', pose: 'handUp', face: 'neutral', say: L('No. 3: Max. $0 in fees…', 'N°3 : Max. 0 € de frais…', 'N.º 3: Max. 0 € de comisiones…')},
        {at: 4.8, who: 'guest', pose: 'facepalm', face: 'sad', say: L('What a letdown.', 'Quelle déception.', 'Qué decepción.')},
        {at: 8.2, who: 'max', pose: 'handUp', face: 'smug', say: L('I have a balance alert.', 'J’ai une alerte de solde.', 'Tengo una alerta de saldo.')},
        {at: 12.6, who: 'max', pose: 'crossArms', face: 'smug', act: 'nod'},
      ],
      stamps: [rank(3)],
    },
    // ---------------------------------------------------------------- No. 2: Sam (cafe, a rejected direct debit)
    {
      beats: 16,
      set: 'cafe',
      cast: ['sam'],
      poses: {sam: 'phone'},
      faces: {sam: 'happy'},
      notif: {at: 2.2, len: 6.4, app: L('BANK', 'BANQUE', 'BANCO'), title: L('Direct debit rejected', 'Prélèvement rejeté', 'Recibo rechazado'), body: L('Internet $45: fee $20', 'Box internet 45 € : frais 20 €', 'Internet 45 €: comisión 20 €')},
      events: [
        {at: 0, who: 'sam', hold: 'phone'},
        {at: 3.0, who: 'sam', pose: 'shock', face: 'shock', act: 'pop', money: -REJECT},
        {at: 9.0, who: 'sam', hold: null, pose: 'handsOnHead', face: 'shock', say: L('$20 for a rejected payment?!', '20 € pour un prélèvement rejeté ?!', '¿¡20 € por un recibo rechazado!?')},
        {at: 14.0, who: 'sam', pose: 'sad', face: 'sad', act: 'nod'},
      ],
      stamps: [rank(2)],
    },
    // ---------------------------------------------------------------- No. 1: Jo (bank, banker crowns him)
    {
      beats: 19,
      set: 'bank',
      cast: ['jo'],
      itemStyle: 'quick',
      poses: {jo: 'relaxed'},
      faces: {jo: 'happy'},
      guest: {in: 0.2, out: 9.4},
      items: [
        {at: 9.6, icon: 'bill', label: L(`${OPS} fees × $${COMMISSION}`, `${OPS} commissions × ${COMMISSION} €`, `${OPS} comisiones × ${COMMISSION} €`), price: OPS * COMMISSION, side: 1},
        {at: 11.2, icon: 'card', label: L('Overdraft interest', 'Agios', 'Intereses'), price: AGIOS, side: -1},
      ],
      events: [
        {at: 0.4, who: 'guest', pose: 'handUp', face: 'happy', say: L('No. 1: Jo, our best client!', 'N°1 : Jo, notre meilleur client !', 'N.º 1: ¡Jo, nuestro mejor cliente!')},
        {at: 5.6, who: 'jo', pose: 'fist', face: 'happy', act: 'jump', amount: 0.5, say: L('I’m the best!', 'Je suis le meilleur !', '¡Soy el mejor!')},
        {at: 9.6, who: 'jo', pose: 'spendLow', face: 'neutral'},
        {at: 11.8, who: 'jo', pose: 'shock', face: 'shock', act: 'tremble', actLen: 1.6},
        {at: 16.4, who: 'jo', pose: 'sad', face: 'sad', act: 'nod'},
      ],
      stamps: [rank(1), {at: 12.0, until: 16.4, text: L(`-$${JO_MONTH}/MONTH`, `-${JO_MONTH} €/MOIS`, `-${JO_MONTH} €/MES`), size: 90, shake: true}],
      captions: [{at: 12.2, len: 6.6, hl: C.red, text: L(`For the bank: {$${JO_YEAR} a year}.`, `Pour la banque : {${JO_YEAR} € par an}.`, `Para el banco: {${JO_YEAR} € al año}.`)}],
    },
    // ---------------------------------------------------------------- the lesson (stage)
    {
      beats: 28,
      set: 'stage',
      cast: ['max'],
      pattern: 'grid',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE OVERDRAFT', 'LE DÉCOUVERT', 'LOS NÚMEROS ROJOS'),
      subtitle: L('WHAT IT COSTS IN 1 YEAR', 'CE QU’IL COÛTE EN 1 AN', 'LO QUE CUESTA EN 1 AÑO'),
      cards: [
        {at: 1, who: 'jo', text: L('Overdrawn every month', 'À découvert tous les mois', 'En rojo cada mes'), result: amt(JO_YEAR, '-'), good: false},
        {at: 3.6, who: 'sam', text: L('3 rejected payments', '3 prélèvements rejetés', '3 recibos rechazados'), result: amt(SAM_YEAR, '-'), good: false},
        {at: 6.2, who: 'max', text: L('Balance alert + $100 cushion', 'Alerte de solde + coussin de 100 €', 'Alerta de saldo + colchón de 100 €'), result: amt(0), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('JO PAYS HIS BANK', 'JO PAIE À SA BANQUE', 'JO LE PAGA AL BANCO'), value: JO_YEAR, suffix: L(' a year', ' par an', ' al año')},
      captions: [
        {at: 12.6, len: 7, text: L(`{$${COMMISSION}} per irregular payment, plus interest.`, `{${COMMISSION} €} par opération irrégulière, plus les agios.`, `{${COMMISSION} €} por operación irregular, más intereses.`)},
        {at: 19.8, len: 7.6, text: L('Rule: a {balance alert} + a {$100} cushion.', 'Règle : une {alerte de solde} + {100 €} de coussin.', 'Regla: una {alerta de saldo} + {100 €} de colchón.')},
      ],
    },
    // ---------------------------------------------------------------- the gag (flat, a thank-you note from the bank)
    {
      beats: 17,
      set: 'room',
      cast: ['jo', 'max', 'sam'],
      wallets: false,
      poses: {jo: 'phone', max: 'crossArms', sam: 'relaxed'},
      faces: {jo: 'neutral', max: 'neutral', sam: 'neutral'},
      notif: {at: 0.6, len: 6, app: L('BANK', 'BANQUE', 'BANCO'), title: L('Thank you, Jo ♥', 'Merci, Jo ♥', 'Gracias, Jo ♥'), body: L(`For your $${JO_YEAR} of fees this year`, `Pour vos ${JO_YEAR} € de frais cette année`, `Por sus ${JO_YEAR} € de comisiones este año`)},
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 7.0, who: 'jo', hold: null, pose: 'handUp', face: 'happy', act: 'jump', amount: 0.4, say: L('My bank loves me!', 'Ma banque m’aime !', '¡Mi banco me quiere!')},
        {at: 10.2, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 10.2, who: 'sam', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 13.2, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('Christmas', 'Noël', 'Navidad'),
  cta: {
    question: L('Your bank fees: $0, $50 or $500?', 'Tes frais bancaires : 0, 50 ou 500 € ?', 'Tus comisiones: ¿0, 50 o 500 €?'),
    prompt: L('Check your statement and answer!', 'Regarde ton relevé et réponds !', '¡Mira tu extracto y responde!'),
  },
  disclaimer: L(
    'Example: $8 per irregular payment, 16% interest,\n$20 per rejection. Not financial advice.',
    'Exemple : commission 8 €, agios 16 %/an,\nrejet 20 €. Pas un conseil financier.',
    'Ejemplo: comisión 8 €, intereses 16 %/año,\nrechazo 20 €. No es consejo financiero.',
  ),
  post: {
    title: L(`$${JO_YEAR} a year to his bank, for nothing`, `${JO_YEAR} € par an à sa banque, pour rien`, `${JO_YEAR} € al año a su banco, para nada`),
    caption: L(
      `Jo lives at -$${OVERDRAFT} every month: fees + interest = $${JO_YEAR} a year. Sam: $20 per rejected payment. Max: balance alert + $100 cushion, $0. Your bank fees: $0, $50 or $500? 👇`,
      `Jo vit à -${OVERDRAFT} € chaque mois : commissions + agios = ${JO_YEAR} € par an. Sam : 20 € par prélèvement rejeté. Max : alerte de solde + 100 € de coussin, 0 €. Tes frais bancaires : 0, 50 ou 500 € ? 👇`,
      `Jo vive en -${OVERDRAFT} € cada mes: comisiones + intereses = ${JO_YEAR} € al año. Sam: 20 € por recibo rechazado. Max: alerta de saldo + 100 € de colchón, 0 €. Tus comisiones: ¿0, 50 o 500 €? 👇`,
    ),
    hashtags: L(
      '#overdraft #bankfees #money #budget #personalfinance #animation #budgetbattle',
      '#découvert #fraisbancaires #argent #budget #financespersonnelles #animation #budgetbattle',
      '#numerosrojos #comisiones #dinero #presupuesto #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms16 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
