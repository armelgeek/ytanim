import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #13 — « Le crédit 0 % ». FORMAT : TÉLÉACHAT (plateau télé, un animateur gris vend « 0 % ! »).
// Ouverture à froid sur le plateau, sans rembobinage. Times in BEATS (112 BPM).
//   Jo  : TV 900 € « en 10 fois à 0 % » + frais de dossier 50 € + assurance facultative 5 €/mois (50 €) = 1 000 €.
//         1er mois : 90 + 5 + 50 = 145 -> 500 - 145 = 355. Coût réel : 850 € nets reçus, 10 × 95 € remboursés
//         -> taux mensuel par bisection, taux annuel équivalent ≈ 28 %.
//   Sam : vrai 0 % sans frais, mais il prend l'ordinateur à 600 € au lieu de 400 € -> 10 × 60 € ; +200 €.
//         500 - 60 = 440.
//   Max : l'ordinateur à 400 €, payé comptant depuis son épargne (compte à part) -> 500.

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const PRICE = 900;
const N = 10;
const FEES = 50;
const INSURANCE = 5;
const JO_MONTH = PRICE / N; // 90
const JO_TOTAL = PRICE + FEES + INSURANCE * N; // 1 000
const EXTRA = JO_TOTAL - PRICE; // 100
/** monthly rate r such that the 10 payments of 95 € repay the 850 € actually received */
const monthlyRate = (() => {
  const pay = JO_MONTH + INSURANCE;
  const net = PRICE - FEES;
  let lo = 0;
  let hi = 0.2;
  for (let i = 0; i < 100; i++) {
    const r = (lo + hi) / 2;
    let pv = 0;
    for (let k = 1; k <= N; k++) pv += pay / Math.pow(1 + r, k);
    if (pv > net) lo = r;
    else hi = r;
  }
  return (lo + hi) / 2;
})();
const REAL_RATE = Math.round((Math.pow(1 + monthlyRate, 12) - 1) * 100); // 28
const SAM_PRICE = 600;
const SAM_NEED = 400;
const SAM_MONTH = SAM_PRICE / N; // 60
const fr = (v: number) => v.toLocaleString('fr-FR').replace(/\s/g, ' ');
const amt = (v: number, sign = '') => L(`${sign}$${v.toLocaleString('en-US')}`, `${sign}${fr(v)} €`, `${sign}${v.toLocaleString('es-ES')} €`);
const HOST = L('TV SHOPPING', 'TÉLÉACHAT', 'TELETIENDA');

export const spec: SeriesSpec = {
  id: 'ms13',
  n: 13,
  title: L('The “0%” credit', 'Le crédit « 0 % »', 'El crédito «0 %»'),
  start: {jo: 500, sam: 500, max: 500},
  expect: {jo: 500 - JO_MONTH - INSURANCE - FEES, sam: 500 - SAM_MONTH, max: 500},
  hook: {
    set: 'studio',
    cast: ['jo'],
    style: 'cold',
    poses: {jo: 'phone'},
    faces: {jo: 'happy'},
    line: L('0%! NO FEES!', '0 % SANS FRAIS !', '¡0 % SIN GASTOS!'),
    label: HOST,
    question: L('Where is {the catch}?', 'Où est {le piège} ?', '¿Dónde está {la trampa}?'),
  },
  scenes: [
    // ---------------------------------------------------------------- the TV shopping show (studio, trio + host)
    {
      beats: 18,
      set: 'studio',
      cast: ['jo', 'max', 'sam'],
      label: L('DEAL OF THE DAY', 'L’OFFRE DU JOUR', 'LA OFERTA DEL DÍA'),
      labelColor: C.gold,
      wallets: false,
      music: 'party',
      poses: {jo: 'phone', max: 'crossArms', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'neutral', sam: 'happy'},
      guest: {in: 0.2, out: 16.8},
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 0.6, who: 'guest', pose: 'handUp', face: 'happy', say: L('Giant TV: 10 payments, 0%!', 'TV géante : 10 fois à 0 % !', 'TV gigante: ¡10 cuotas al 0 %!')},
        {at: 5.4, who: 'jo', hold: null, pose: 'fist', face: 'happy', act: 'jump', amount: 0.5, say: L('I’m calling!', 'J’appelle !', '¡Llamo!')},
        {at: 8.4, who: 'sam', pose: 'handUp', face: 'happy', say: L('0% means free, right?', '0 %, c’est gratuit, non ?', '0 % es gratis, ¿no?')},
        {at: 12.6, who: 'max', facing: -1, pose: 'pointUp', face: 'smug', say: L('I read the small print.', 'Je lis les petites lignes.', 'Yo leo la letra pequeña.')},
      ],
      stamps: [{at: 1.0, until: 5.2, text: L('0%!', '0 % !', '¡0 %!'), y: 1470, size: 120, shake: true, color: C.gold}],
    },
    // ---------------------------------------------------------------- Jo: the "0%" with extras (shop)
    {
      beats: 20,
      set: 'shop',
      cast: ['jo'],
      itemStyle: 'quick',
      day: 1,
      dayLabel: L('MONTH', 'MOIS', 'MES'),
      poses: {jo: 'fist'},
      faces: {jo: 'happy'},
      items: [
        {at: 2.6, icon: 'tv', label: L('TV, payment 1/10', 'TV, mensualité 1/10', 'TV, cuota 1/10'), price: JO_MONTH, side: 1},
        {at: 5.0, icon: 'card', label: L('Insurance', 'Assurance', 'Seguro'), price: INSURANCE, side: -1},
        {at: 7.4, icon: 'bill', label: L('Setup fee', 'Frais de dossier', 'Gastos de apertura'), price: FEES, side: 1},
      ],
      events: [
        {at: 0.2, who: 'jo', act: 'dance', actLen: 2, say: L('10 payments, 0%!', 'En 10 fois, à 0 % !', '¡En 10 cuotas, al 0 %!')},
        {at: 2.6, who: 'jo', pose: 'spendLow', face: 'happy'},
        {at: 5.0, who: 'jo', pose: 'thumbsUp', face: 'happy', act: 'nod'},
        {at: 7.4, who: 'jo', pose: 'shrug', face: 'neutral'},
        {at: 10.6, who: 'jo', pose: 'shock', face: 'shock', act: 'tremble', actLen: 1.6},
        {at: 15.8, who: 'jo', pose: 'sad', face: 'sad', act: 'nod'},
      ],
      stamps: [{at: 10.6, until: 15.6, text: L(`$${JO_TOTAL.toLocaleString('en-US')}, NOT $${PRICE}`, `${fr(JO_TOTAL)} € AU LIEU DE ${PRICE} €`, `${JO_TOTAL.toLocaleString('es-ES')} € Y NO ${PRICE} €`), size: 64, shake: true}],
      captions: [{at: 10.8, len: 7, hl: C.red, text: L(`Fee $${FEES} + insurance $${INSURANCE * N}: {+$${EXTRA}}.`, `Frais ${FEES} € + assurance ${INSURANCE * N} € : {+${EXTRA} €}.`, `Gastos ${FEES} € + seguro ${INSURANCE * N} €: {+${EXTRA} €}.`)}],
    },
    // ---------------------------------------------------------------- Sam: the real 0%… on a pricier model (supermarket)
    {
      beats: 18,
      set: 'supermarket',
      cast: ['sam'],
      itemStyle: 'quick',
      day: 1,
      dayLabel: L('MONTH', 'MOIS', 'MES'),
      poses: {sam: 'think'},
      faces: {sam: 'neutral'},
      items: [{at: 5.2, icon: 'laptop', label: L('Laptop $600, payment 1/10', 'PC 600 €, mensualité 1/10', 'Portátil 600 €, cuota 1/10'), price: SAM_MONTH, side: 1}],
      events: [
        {at: 0.2, who: 'sam', say: L('$400 or $600?', '400 € ou 600 € ?', '¿400 € o 600 €?')},
        {at: 3.4, who: 'sam', pose: 'handUp', face: 'happy', say: L('At 0%, I take the best one!', 'À 0 %, je prends le meilleur !', '¡Al 0 %, me llevo el mejor!')},
        {at: 5.2, who: 'sam', pose: 'spendLow', face: 'happy'},
        {at: 9.6, who: 'sam', pose: 'proud', face: 'smug', act: 'nod'},
      ],
      stamps: [{at: 9.8, until: 15.6, text: L(`+$${SAM_PRICE - SAM_NEED}`, `+${SAM_PRICE - SAM_NEED} €`, `+${SAM_PRICE - SAM_NEED} €`), x: 770, y: 470, size: 70, rot: -10, shake: true}],
      captions: [{at: 10.0, len: 6.6, hl: C.red, text: L(`Without the 0%, he’d have bought the {$${SAM_NEED}} one.`, `Sans le 0 %, il prenait celui à {${SAM_NEED} €}.`, `Sin el 0 %, se llevaba el de {${SAM_NEED} €}.`)}],
    },
    // ---------------------------------------------------------------- Max: reads everything, pays cash (kitchen)
    {
      beats: 17,
      set: 'kitchen',
      cast: ['max'],
      day: 1,
      dayLabel: L('MONTH', 'MOIS', 'MES'),
      poses: {max: 'calc'},
      faces: {max: 'neutral'},
      jars: [{label: L('SAVINGS', 'ÉPARGNE', 'AHORRO'), budget: 1200, start: 1200, color: C.green, account: true}],
      items: [{at: 5.4, icon: 'laptop', label: L('Laptop $400, cash', 'PC 400 €, comptant', 'Portátil 400 €, contado'), price: SAM_NEED, side: 1, jar: 0}],
      events: [
        {at: 0, who: 'max', hold: 'calc', calc: `${PRICE}+${FEES}+${INSURANCE * N}`},
        {at: 0.2, who: 'max', say: L('Fees, insurance… I read it all.', 'Frais, assurance… je lis tout.', 'Gastos, seguro… lo leo todo.')},
        {at: 5.4, who: 'max', hold: null, pose: 'spendLow', face: 'happy'},
        {at: 7.6, who: 'max', pose: 'thumbsUp', face: 'smug', say: L('The $400 one, paid cash.', 'Le modèle à 400 €, payé cash.', 'El de 400 €, pagado al contado.')},
        {at: 13.0, who: 'max', pose: 'crossArms', face: 'smug', act: 'nod'},
      ],
      stamps: [{at: 8.0, until: 12.8, text: L('$0 FEES', '0 € DE FRAIS', '0 € DE GASTOS'), x: 770, y: 470, size: 50, rot: -12, color: C.gold}],
    },
    // ---------------------------------------------------------------- the lesson (stage)
    {
      beats: 26,
      set: 'stage',
      cast: ['max'],
      pattern: 'grid',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE REAL PRICE OF “0%”', 'LE VRAI PRIX DU « 0 % »', 'EL PRECIO REAL DEL «0 %»'),
      subtitle: L('READ THE SMALL PRINT', 'LIS LES PETITES LIGNES', 'LEE LA LETRA PEQUEÑA'),
      cards: [
        {at: 1, who: 'jo', text: L(`$${PRICE} TV, fee + insurance`, `TV ${PRICE} €, frais + assurance`, `TV ${PRICE} €, gastos + seguro`), result: amt(JO_TOTAL), good: false},
        {at: 3.6, who: 'sam', text: L('Real 0%… on a pricier model', 'Vrai 0 %… sur un modèle plus cher', '0 % real… en un modelo más caro'), result: amt(SAM_PRICE - SAM_NEED, '+'), good: false},
        {at: 6.2, who: 'max', text: L('The model he needs, paid cash', 'Le modèle utile, payé comptant', 'El modelo que necesita, al contado'), result: amt(SAM_NEED), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('JO’S “0%” COSTS HIM', 'LE « 0 % » DE JO LUI COÛTE', 'EL «0 %» DE JO LE CUESTA'), value: EXTRA, suffix: L('', '', '')},
      captions: [
        {at: 12.6, len: 6.6, text: L(`With fees and insurance: {≈${REAL_RATE}% a year}.`, `Avec frais et assurance : {≈ ${REAL_RATE} % par an}.`, `Con gastos y seguro: {≈ ${REAL_RATE} % al año}.`)},
        {at: 19.4, len: 6.6, text: L('Read {the total cost}, not the “0%”.', 'Lis {le coût total}, pas le « 0 % ».', 'Lee {el coste total}, no el «0 %».')},
      ],
    },
    // ---------------------------------------------------------------- the gag (studio)
    {
      beats: 16,
      set: 'studio',
      cast: ['jo', 'max', 'sam'],
      label: HOST,
      labelColor: C.gold,
      wallets: false,
      music: 'party',
      poses: {jo: 'relaxed', max: 'crossArms', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'neutral', sam: 'neutral'},
      guest: {in: 0.2},
      events: [
        {at: 0.8, who: 'guest', pose: 'handUp', face: 'happy', say: L('New deal: 0% common sense!', 'Nouvelle offre : 0 % de bon sens !', 'Nueva oferta: ¡0 % de sentido común!')},
        {at: 6.2, who: 'jo', pose: 'fist', face: 'happy', act: 'jump', amount: 0.5, say: L('I’m calling!', 'J’appelle !', '¡Llamo!')},
        {at: 9.0, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 9.0, who: 'sam', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 12.4, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('The emergency fund', 'Le fonds d’urgence', 'El fondo de emergencia'),
  cta: {
    question: L('Do you read the small print?', 'Tu lis les petites lignes ?', '¿Lees la letra pequeña?'),
    prompt: L('Answer YES or NO!', 'Réponds OUI ou NON !', '¡Responde SÍ o NO!'),
  },
  disclaimer: L(
    'Made-up example: $50 fee, optional insurance\n$5/month. Not financial advice.',
    'Exemple fictif : frais 50 €, assurance facultative\n5 €/mois. Pas un conseil financier.',
    'Ejemplo ficticio: gastos 50 €, seguro opcional\n5 €/mes. No es consejo financiero.',
  ),
  post: {
    title: L(`A “0%” TV that costs $${JO_TOTAL.toLocaleString('en-US')}`, `Une TV à « 0 % » qui coûte ${fr(JO_TOTAL)} €`, `Una TV al «0 %» que cuesta ${JO_TOTAL.toLocaleString('es-ES')} €`),
    caption: L(
      `Jo: $${PRICE} TV “0%”… + $${FEES} fee + insurance = $${JO_TOTAL.toLocaleString('en-US')} (≈${REAL_RATE}%/year). Sam: real 0%, but the $${SAM_PRICE} model instead of $${SAM_NEED}. Max reads the small print and pays cash. Do you read it? YES or NO 👇`,
      `Jo : TV ${PRICE} € « à 0 % »… + ${FEES} € de frais + assurance = ${fr(JO_TOTAL)} € (≈ ${REAL_RATE} %/an). Sam : vrai 0 %, mais le modèle à ${SAM_PRICE} € au lieu de ${SAM_NEED} €. Max lit les petites lignes et paie comptant. Tu les lis ? OUI ou NON 👇`,
      `Jo: TV de ${PRICE} € «al 0 %»… + ${FEES} € de gastos + seguro = ${JO_TOTAL.toLocaleString('es-ES')} € (≈ ${REAL_RATE} %/año). Sam: 0 % real, pero el modelo de ${SAM_PRICE} € en vez de ${SAM_NEED} €. Max lee la letra pequeña y paga al contado. ¿La lees? SÍ o NO 👇`,
    ),
    hashtags: L(
      '#credit #buynowpaylater #money #budget #personalfinance #animation #budgetbattle',
      '#crédit #paiementenplusieursfois #argent #budget #financespersonnelles #animation #budgetbattle',
      '#credito #financiacion #dinero #presupuesto #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms13 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
