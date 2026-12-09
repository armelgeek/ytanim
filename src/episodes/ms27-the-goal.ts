import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #27 — « L'objectif ». FORMAT : LE PARI (Jo parie que Sam n'aura jamais son vélo ; on suit l'année du
// pari). Ouverture à froid dans le magasin, Jo et Sam seuls devant le vélo, sans rembobinage. Times in BEATS (112 BPM).
// Même vélo / même trottinette : 480 €.
//   Jo  : trottinette en 24 fois, crédit à 21 %/an : 0 € le jour même, mensualité 24,67 € (24,6651), total 592 €.
//   Sam : 6 mois « je mets de côté ce qui reste » : +50 (mois 1), +30 (mois 3), -80 resto (mois 4) -> 0 €.
//         Puis objectif daté : 480 € ÷ 6 mois restants = 80 €/mois, virement auto le jour de paie -> 480 € au mois 12.
//   Leçon : avec une date dès le 1er jour, 480 € ÷ 12 = 40 €/mois. Attendre 6 mois = le double chaque mois.
//   Les soldes des comptes courants ne bougent pas (épargne = compte à part, crédit = rien à payer le jour même).

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const PRICE = 480;
const RATE = 0.21;
const N = 24;
const r = RATE / 12;
const PAY_EXACT = (PRICE * r) / (1 - Math.pow(1 + r, -N)); // 24.6651
const PAY = Math.round(PAY_EXACT * 100) / 100; // 24.67
const JO_TOTAL = Math.round(PAY_EXACT * N); // 592
const PER_YEAR = PRICE / 12; // 40
const PER_HALF = PRICE / 6; // 80
const SAM_IN = [50, 30];
const SAM_OUT = SAM_IN[0] + SAM_IN[1]; // 80: the dinner takes it all back
const START = 300;
const payFr = PAY.toFixed(2).replace('.', ',');
const payEn = PAY.toFixed(2);
const MONTH = L('MONTH', 'MOIS', 'MES');
const POT = L('BIKE', 'VÉLO', 'BICI');

export const spec: SeriesSpec = {
  id: 'ms27',
  n: 27,
  title: L('The goal', 'L’objectif', 'El objetivo'),
  start: {jo: START, sam: START, max: START},
  expect: {jo: START, sam: START, max: START},
  hook: {
    set: 'shop',
    cast: ['jo', 'sam'],
    style: 'cold',
    beats: 9,
    poses: {jo: 'point', sam: 'crossArms'},
    faces: {jo: 'happy', sam: 'angry'},
    props: [{icon: 'bike', x: 540, scale: 3.2, tag: {label: POT, price: PRICE}}],
    line: L('“YOU’LL NEVER GET THAT BIKE!”', '« T’AURAS JAMAIS TON VÉLO ! »', '«¡NUNCA TENDRÁS ESA BICI!»'),
    label: L('THE GOAL', 'LE BUT', 'LA META'),
    question: L('Sam has {1 year} to pay for this bike. Can he?', 'Sam a {1 an} pour se payer ce vélo. Il y arrive ?', 'Sam tiene {1 año} para esta bici. ¿Lo logra?'),
  },
  scenes: [
    // ---------------------------------------------------------------- Jo: the scooter in 24 payments (same shop)
    {
      beats: 18,
      set: 'shop',
      cast: ['jo'],
      wallets: false,
      guest: {in: 0, out: 14.6},
      poses: {jo: 'relaxed'},
      faces: {jo: 'happy'},
      props: [{icon: 'scooter', x: 290, scale: 4.0, from: 7.0}],
      events: [
        {at: 1.6, who: 'guest', say: L(`$${PRICE}… or 24 × $${payEn}!`, `${PRICE} €… ou 24 fois ${payFr} € !`, `${PRICE} €… ¡o 24 × ${payFr} €!`)},
        {at: 6.2, who: 'jo', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4, say: L('24 payments! I ride today!', '24 fois ! Je roule aujourd’hui !', '¡24 cuotas! ¡Hoy ya ruedo!')},
        {at: 11.4, who: 'jo', pose: 'proud', face: 'smug', act: 'nod'},
      ],
      stamps: [{at: 11.2, until: 16.4, text: L('$0 TODAY', '0 € AUJOURD’HUI', '0 € HOY'), color: C.gold, size: 80, y: 560}],
      captions: [{at: 11.6, len: 6.2, hl: C.red, text: L(`Then 24 × $${payEn} = {$${JO_TOTAL}}.`, `Puis 24 × ${payFr} € = {${JO_TOTAL} €}.`, `Luego 24 × ${payFr} € = {${JO_TOTAL} €}.`)}],
    },
    // ---------------------------------------------------------------- that evening: the stake and Sam's "plan" (kitchen, trio)
    {
      beats: 20,
      set: 'kitchen',
      night: true,
      cast: ['jo', 'max', 'sam'],
      label: L('THAT EVENING', 'LE SOIR MÊME', 'ESA MISMA NOCHE'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'proud', max: 'relaxed', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'neutral', sam: 'neutral'},
      events: [
        {at: 0.6, who: 'jo', say: L('Loser buys pizza for all!', 'Perdant = pizzas pour tous !', '¡El que pierda paga pizzas!')},
        {at: 5.2, who: 'max', say: L('And your plan, Sam?', 'Et ton plan, Sam ?', '¿Y tu plan, Sam?')},
        {at: 8.8, who: 'sam', pose: 'handUp', face: 'happy', say: L('I’ll save whatever’s left!', 'Je mettrai de côté ce qui reste !', '¡Ahorraré lo que sobre!')},
        {at: 14.0, who: 'max', pose: 'crossArms', face: 'smug', act: 'nod', say: L('Whatever’s left… is usually zero.', 'Ce qui reste… c’est souvent rien.', 'Lo que sobra… suele ser nada.')},
      ],
    },
    // ---------------------------------------------------------------- Sam, months 1-6: "whatever's left" (restaurant)
    {
      beats: 21,
      set: 'restaurant',
      cast: ['sam'],
      itemStyle: 'quick',
      day: 1,
      dayLabel: MONTH,
      wallets: false,
      poses: {sam: 'relaxed'},
      faces: {sam: 'happy'},
      jars: [{label: POT, budget: PRICE, start: 0, color: C.blue, account: true}],
      transfers: [
        {at: 2.6, jar: 0, amount: SAM_IN[0], day: 1, external: true},
        {at: 4.6, jar: 0, amount: SAM_IN[1], day: 3, external: true},
      ],
      items: [{at: 8.0, icon: 'burger', label: L('Dinner out', 'Resto', 'Cena fuera'), price: SAM_OUT, day: 4, jar: 0, side: 1}],
      endDay: {at: 10.4, n: 6},
      events: [
        {at: 0.2, who: 'sam', say: L('What’s left? Into savings!', 'Ce qui reste ? Hop, de côté !', '¿Lo que sobra? ¡Al bote!')},
        {at: 5.4, who: 'sam', pose: 'shrug', face: 'happy', say: L('Just this one dinner…', 'Juste ce resto…', 'Solo esta cena…')},
        {at: 11.0, who: 'sam', pose: 'shock', face: 'shock', act: 'tremble', actLen: 1.4, say: L('6 months… and $0?!', '6 mois… et 0 € ?!', '¿¡6 meses… y 0 €!?')},
        {at: 15.0, who: 'sam', pose: 'sad', face: 'sad'},
      ],
      captions: [{at: 14.6, len: 6.4, hl: C.red, text: L('“Whatever’s left”: {$0} in 6 months.', '« Ce qui reste » : {0 €} en 6 mois.', '«Lo que sobra»: {0 €} en 6 meses.')}],
    },
    // ---------------------------------------------------------------- Sam, months 7-12: a dated goal with Max (office, payday)
    {
      beats: 22,
      set: 'office',
      cast: ['max', 'sam'],
      day: 7,
      dayLabel: MONTH,
      wallets: false,
      poses: {max: 'calc', sam: 'tired'},
      faces: {max: 'happy', sam: 'tired'},
      jars: [{label: POT, budget: PRICE, start: 0, color: C.green, account: true}],
      transfers: [8, 10, 12].map((m, k) => ({at: 7.2 + k * 1.8, jar: 0, amount: 2 * PER_HALF, day: m, external: true})),
      endDay: {at: 12.6, n: 12},
      props: [{icon: 'bike', x: 800, scale: 3.4, from: 13.0, front: true}],
      events: [
        {at: 0, who: 'max', hold: 'calc', calc: `${PRICE} ÷ 6`},
        {at: 0.4, who: 'max', say: L(`$${PRICE} in 6 months? $${PER_HALF} a month.`, `${PRICE} € en 6 mois ? ${PER_HALF} € par mois.`, `¿${PRICE} € en 6 meses? ${PER_HALF} € al mes.`)},
        {at: 5.6, who: 'max', hold: null, pose: 'thumbsUp', face: 'smug'},
        {at: 5.6, who: 'sam', hold: 'phone', pose: 'phone', face: 'happy', side: 1, say: L('Auto transfer on payday!', 'Virement auto le jour de paie !', '¡Transferencia auto el día de cobro!')},
        {at: 12.8, who: 'sam', hold: null, pose: 'fist', face: 'happy', act: 'jump', amount: 0.4, say: L('Bike paid in cash!', 'Vélo payé cash !', '¡Bici pagada al contado!')},
        {at: 13.0, who: 'max', pose: 'crossArms', face: 'happy', act: 'nod'},
      ],
      captions: [{at: 16.4, len: 5.6, hl: C.green, text: L(`{$${PER_HALF}/month} for 6 months = {$${PRICE}}.`, `{${PER_HALF} €/mois} pendant 6 mois = {${PRICE} €}.`, `{${PER_HALF} €/mes} durante 6 meses = {${PRICE} €}.`)}],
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
      title: L('A GOAL WITH A DATE', 'UN OBJECTIF DATÉ', 'UN OBJETIVO CON FECHA'),
      subtitle: L(`SAME PRICE: $${PRICE}`, `MÊME PRIX : ${PRICE} €`, `MISMO PRECIO: ${PRICE} €`),
      cards: [
        {at: 1, who: 'jo', text: L('Loan at 21%, over 24 months', 'Crédit à 21 %, sur 24 mois', 'Crédito al 21 %, en 24 meses'), result: L(`$${JO_TOTAL}`, `${JO_TOTAL} €`, `${JO_TOTAL} €`), good: false},
        {at: 3.6, who: 'sam', text: L('“Whatever’s left”, for 6 months', '« Ce qui reste », pendant 6 mois', '«Lo que sobra», durante 6 meses'), result: L('$0', '0 €', '0 €'), good: false},
        {at: 6.2, who: 'sam', text: L(`$${PRICE} in 6 months, auto transfer`, `${PRICE} € en 6 mois, virement auto`, `${PRICE} € en 6 meses, transferencia auto`), result: L(`$${PER_HALF}/mo`, `${PER_HALF} €/mois`, `${PER_HALF} €/mes`), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L(`$${PRICE} ÷ 12 MONTHS`, `${PRICE} € ÷ 12 MOIS`, `${PRICE} € ÷ 12 MESES`), value: PER_YEAR, suffix: L('/month', '/mois', '/mes')},
      captions: [
        {at: 12.6, len: 7.2, text: L('6 months lost = {double} every month.', '6 mois perdus = {le double} chaque mois.', '6 meses perdidos = {el doble} cada mes.')},
        {at: 20.0, len: 7.6, text: L('A goal = {an amount + a date}.', 'Un objectif = {un montant + une date}.', 'Un objetivo = {una cifra + una fecha}.')},
      ],
    },
    // ---------------------------------------------------------------- the gag: one year later (street, trio)
    {
      beats: 21,
      set: 'street',
      cast: ['jo', 'max', 'sam'],
      label: L('ONE YEAR LATER', '1 AN PLUS TARD', 'UN AÑO DESPUÉS'),
      labelColor: C.gold,
      labelUntil: 5.4,
      wallets: false,
      poses: {jo: 'relaxed', max: 'relaxed', sam: 'proud'},
      faces: {jo: 'happy', max: 'happy', sam: 'happy'},
      props: [
        {icon: 'scooterDead', x: 215, scale: 3.2, front: true},
        {icon: 'bike', x: 800, scale: 3.2, front: true},
      ],
      notif: {at: 5.6, len: 5.6, app: L('BANK', 'BANQUE', 'BANCO'), title: L('Scooter loan: payment 13/24', 'Crédit trottinette : mensualité 13/24', 'Crédito patinete: cuota 13/24'), body: L(`-$${payEn}`, `-${payFr} €`, `-${payFr} €`)},
      events: [
        {at: 0.6, who: 'sam', say: L('Bike paid off. Goal hit!', 'Vélo payé. Objectif atteint !', 'Bici pagada. ¡Meta cumplida!')},
        {at: 5.4, who: 'jo', hold: 'phone', pose: 'phone', face: 'neutral'},
        {at: 6.2, who: 'jo', hold: null, pose: 'shock', face: 'shock', act: 'tremble', actLen: 1.4},
        {at: 11.4, who: 'jo', pose: 'shrug', face: 'tired', say: L('OK, I’ll buy the pizzas… in 24 payments?', 'OK, je paie les pizzas… en 24 fois ?', 'Vale, pago las pizzas… ¿en 24 cuotas?')},
        {at: 17.4, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 17.4, who: 'sam', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 19.2, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('Little treats', 'Les petits plaisirs', 'Los pequeños caprichos'),
  cta: {
    question: L('Your next goal: how much, and by when?', 'Ton prochain objectif : combien, et pour quand ?', 'Tu próximo objetivo: ¿cuánto y para cuándo?'),
    prompt: L('Write it: amount + date!', 'Écris-le : montant + date !', '¡Escríbelo: cifra + fecha!'),
  },
  disclaimer: L(
    'Example: loan at 21%/year over 24 months,\nmade-up prices. Not financial advice.',
    'Exemple : crédit à 21 %/an sur 24 mois,\nprix fictifs. Pas un conseil financier.',
    'Ejemplo: crédito al 21 %/año en 24 meses,\nprecios ficticios. No es consejo financiero.',
  ),
  post: {
    title: L(`The bike goal: $${PRICE} in one year`, `Le but du vélo : ${PRICE} € en un an`, `La meta de la bici: ${PRICE} € en un año`),
    caption: L(
      `Jo takes a scooter in 24 payments: $0 today, $${JO_TOTAL} in total. Sam saves “whatever’s left”: $0 in 6 months. Then he sets a date: $${PRICE} ÷ 6 months = $${PER_HALF}/month, bike paid in cash. With a date from day one, $${PER_YEAR}/month was enough. Your next goal: how much, and by when? 👇`,
      `Jo prend une trottinette en 24 fois : 0 € le jour même, ${JO_TOTAL} € au total. Sam met « ce qui reste » de côté : 0 € en 6 mois. Puis il fixe une date : ${PRICE} € ÷ 6 mois = ${PER_HALF} €/mois, vélo payé cash. Avec une date dès le 1er jour, ${PER_YEAR} €/mois suffisaient. Ton prochain objectif : combien, et pour quand ? 👇`,
      `Jo se compra un patinete en 24 cuotas: 0 € hoy, ${JO_TOTAL} € en total. Sam ahorra «lo que sobra»: 0 € en 6 meses. Luego pone una fecha: ${PRICE} € ÷ 6 meses = ${PER_HALF} €/mes, bici al contado. Con fecha desde el primer día, bastaban ${PER_YEAR} €/mes. Tu próximo objetivo: ¿cuánto y para cuándo? 👇`,
    ),
    hashtags: L(
      '#savings #goals #moneytips #money #personalfinance #animation #budgetbattle',
      '#épargne #objectif #astucesargent #argent #financespersonnelles #animation #budgetbattle',
      '#ahorro #objetivos #consejosdinero #dinero #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms27 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
