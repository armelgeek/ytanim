import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #14 — « Le fonds d'urgence ». FORMAT : LETTRE AU MOI DU FUTUR. Il y a un an, Max s'est écrit
// une lettre (pages en bas de l'écran) ; aujourd'hui l'entreprise ferme et chacun traverse 2 mois sans salaire.
// Ouverture : les trois au bureau avec leurs soldes, rembobinage « 1 an plus tôt ». Times in BEATS (112 BPM).
// Dépenses de chacun : 1 400 €/mois (loyer 650 € + le reste). Fonds d'urgence = 3 mois = 4 200 €.
//   Jo  : 0 € de côté, compte à 200 € -> 200 - 2 × 1 400 = -2 600 (découvert).
//   Sam : 900 € sur son livret, vidé sur le compte -> 300 + 900 - 2 800 = -1 600.
//   Max : 4 200 € sur un compte à part ; 2 mois payés par le fonds -> il reste 1 400 € ; compte courant 300.

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const SPEND = 1400;
const MONTHS_OFF = 2;
const FUND = 3 * SPEND; // 4 200
const SAM_SAVED = 900;
const JO_END = 200 - MONTHS_OFF * SPEND; // -2 600
const SAM_END = 300 + SAM_SAVED - MONTHS_OFF * SPEND; // -1 600
const MAX_LEFT = FUND - MONTHS_OFF * SPEND; // 1 400
const fr = (v: number) => v.toLocaleString('fr-FR').replace(/\s/g, ' ');
const amt = (v: number) => L(`${v < 0 ? '-' : ''}$${Math.abs(v).toLocaleString('en-US')}`, `${v < 0 ? '-' : ''}${fr(Math.abs(v))} €`, `${v < 0 ? '-' : ''}${Math.abs(v).toLocaleString('es-ES')} €`);
const MONTH = L('MONTH', 'MOIS', 'MES');
const RENT = L('Rent + living', 'Loyer + dépenses', 'Alquiler + gastos');

export const spec: SeriesSpec = {
  id: 'ms14',
  n: 14,
  title: L('The emergency fund', 'Le fonds d’urgence', 'El fondo de emergencia'),
  start: {jo: 200, sam: 300, max: 300},
  expect: {jo: JO_END, sam: SAM_END, max: 300},
  hook: {
    set: 'office',
    poses: {jo: 'handsOnHead', max: 'crossArms', sam: 'shock'},
    faces: {jo: 'shock', max: 'neutral', sam: 'shock'},
    line: L('THE COMPANY IS CLOSING', 'L’ENTREPRISE FERME', 'LA EMPRESA CIERRA'),
    label: L('LAID OFF', 'LICENCIÉS', 'DESPEDIDOS'),
    question: L('Who lasts {the longest}?', 'Qui tient {le plus longtemps} ?', '¿Quién aguanta {más tiempo}?'),
    rewind: L('1 YEAR EARLIER', '1 AN PLUS TÔT', '1 AÑO ANTES'),
    beats: 9,
  },
  scenes: [
    // ---------------------------------------------------------------- one year earlier: Max writes the letter (bedroom, night)
    {
      beats: 16,
      set: 'bedroom',
      night: true,
      cast: ['max'],
      day: 1,
      dayLabel: MONTH,
      poses: {max: 'calc'},
      faces: {max: 'neutral'},
      jars: [{label: L('EMERGENCY FUND', 'FONDS D’URGENCE', 'FONDO DE EMERGENCIA'), budget: FUND, start: 0, color: C.green, account: true}],
      transfers: [
        {at: 4.0, jar: 0, amount: SPEND, day: 4, external: true},
        {at: 7.6, jar: 0, amount: SPEND, day: 8, external: true},
        {at: 11.2, jar: 0, amount: SPEND, day: 12, external: true},
      ],
      events: [
        {at: 0, who: 'max', hold: 'calc', calc: `3×${SPEND}`},
        {at: 7.6, who: 'max', hold: null, pose: 'think', face: 'happy'},
        {at: 11.2, who: 'max', pose: 'thumbsUp', face: 'happy', act: 'nod'},
      ],
      diary: [
        {at: 0.4, len: 7, who: 'max', text: L('Dear future me: if you ever lose your job…', 'Cher moi du futur : si un jour tu perds ton job…', 'Querido yo del futuro: si un día pierdes tu trabajo…')},
        {at: 7.8, len: 7.6, who: 'max', text: L('…this fund is for you: 3 months of expenses.', '… ce fonds est pour toi : 3 mois de dépenses.', '… este fondo es para ti: 3 meses de gastos.')},
      ],
    },
    // ---------------------------------------------------------------- today: the company closes (office, trio + boss)
    {
      beats: 18,
      set: 'office',
      cast: ['jo', 'max', 'sam'],
      label: L('TODAY', 'AUJOURD’HUI', 'HOY'),
      labelColor: C.gold,
      poses: {jo: 'relaxed', max: 'relaxed', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'neutral', sam: 'neutral'},
      guest: {in: 0.2, out: 16.4},
      events: [
        {at: 0.8, who: 'guest', pose: 'handUp', face: 'sad', say: L('We’re closing. I’m sorry.', 'L’entreprise ferme. Désolé.', 'La empresa cierra. Lo siento.')},
        {at: 5.2, who: 'jo', pose: 'handsOnHead', face: 'shock', act: 'tremble', actLen: 1.4, say: L('What about my rent?!', 'Et mon loyer ?!', '¿¡Y mi alquiler!?')},
        {at: 5.2, who: 'sam', pose: 'handsOnHead', face: 'shock'},
        {at: 5.2, who: 'guest', pose: 'relaxed', face: 'sad'},
        {at: 8.8, who: 'sam', pose: 'shrug', face: 'neutral', say: L('I have a bit saved…', 'J’ai un peu de côté…', 'Tengo algo ahorrado…')},
        {at: 12.6, who: 'max', facing: -1, pose: 'handUp', face: 'smug', say: L('I have a letter to read.', 'Moi, j’ai une lettre à lire.', 'Yo tengo una carta que leer.')},
      ],
      captions: [{at: 9.0, len: 7.4, hl: C.red, text: L('Between two jobs: {2 months without pay}.', 'Entre deux jobs : {2 mois sans salaire}.', 'Entre dos trabajos: {2 meses sin sueldo}.')}],
    },
    // ---------------------------------------------------------------- Jo: nothing saved (bank)
    {
      beats: 19,
      set: 'bank',
      cast: ['jo'],
      itemStyle: 'quick',
      day: 1,
      dayLabel: MONTH,
      poses: {jo: 'shrug'},
      faces: {jo: 'neutral'},
      items: [
        {at: 4.6, icon: 'house', label: RENT, price: SPEND, day: 1, side: 1},
        {at: 8.0, icon: 'house', label: RENT, price: SPEND, day: 2, side: -1},
      ],
      events: [
        {at: 0.2, who: 'jo', say: L('No problem, I have my card!', 'Pas grave, j’ai ma carte !', '¡No pasa nada, tengo mi tarjeta!')},
        {at: 4.6, who: 'jo', pose: 'spendLow', face: 'neutral'},
        {at: 8.0, who: 'jo', pose: 'shock', face: 'shock', act: 'tremble', actLen: 1.6},
        {at: 14.2, who: 'jo', pose: 'beg', face: 'sad', say: L('Should I sell my console?', 'Je vends ma console ?', '¿Vendo mi consola?')},
      ],
      stamps: [{at: 8.6, until: 14.0, text: L(`OVERDRAWN ${tx(amt(JO_END), 'en')}`, `DÉCOUVERT ${tx(amt(JO_END), 'fr')}`, `NÚMEROS ROJOS ${tx(amt(JO_END), 'es')}`), size: 64, shake: true}],
      captions: [{at: 8.8, len: 6.4, hl: C.red, text: L('No savings: {overdraft + fees}.', 'Sans épargne : {découvert + agios}.', 'Sin ahorro: {números rojos + comisiones}.')}],
    },
    // ---------------------------------------------------------------- Sam: a bit saved (street, job hunting)
    {
      beats: 17,
      set: 'street',
      cast: ['sam'],
      itemStyle: 'quick',
      day: 1,
      dayLabel: MONTH,
      poses: {sam: 'handUp'},
      faces: {sam: 'happy'},
      items: [
        {at: 5.0, icon: 'house', label: RENT, price: SPEND, day: 1, side: 1},
        {at: 8.4, icon: 'house', label: RENT, price: SPEND, day: 2, side: -1},
      ],
      events: [
        {at: 0.2, who: 'sam', money: SAM_SAVED, say: L('My savings: $900. Fine.', 'Mon livret : 900 €. Ça ira.', 'Mi ahorro: 900 €. Bastará.')},
        {at: 5.0, who: 'sam', pose: 'spendLow', face: 'neutral'},
        {at: 8.4, who: 'sam', pose: 'shock', face: 'shock', act: 'pop'},
        {at: 11.6, who: 'sam', pose: 'handsOnHead', face: 'shock', say: L('3 weeks… that’s it?!', '3 semaines… c’est tout ?!', '3 semanas… ¿¡y ya!?')},
      ],
      stamps: [{at: 8.8, until: 15.6, text: amt(SAM_END), x: 770, y: 470, size: 70, rot: -10, shake: true}],
    },
    // ---------------------------------------------------------------- Max: opens the letter (cafe, job hunting calmly)
    {
      beats: 17,
      set: 'cafe',
      cast: ['max'],
      day: 1,
      dayLabel: MONTH,
      poses: {max: 'phone'},
      faces: {max: 'neutral'},
      jars: [{label: L('EMERGENCY FUND', 'FONDS D’URGENCE', 'FONDO DE EMERGENCIA'), budget: FUND, start: FUND, color: C.green, account: true}],
      items: [
        {at: 3.0, icon: 'house', label: RENT, price: SPEND, day: 1, side: 1, jar: 0},
        {at: 6.4, icon: 'house', label: RENT, price: SPEND, day: 2, side: -1, jar: 0},
      ],
      events: [
        {at: 0, who: 'max', hold: 'phone'},
        {at: 9.6, who: 'max', hold: null, pose: 'thumbsUp', face: 'happy', say: L('I job hunt… without panicking.', 'Je cherche un job… sans paniquer.', 'Busco trabajo… sin pánico.')},
        {at: 14.4, who: 'max', pose: 'crossArms', face: 'smug', act: 'nod'},
      ],
      diary: [{at: 0.4, len: 8.6, who: 'max', text: L('Breathe. You have 3 months ahead of you.', 'Respire. Tu as 3 mois devant toi.', 'Respira. Tienes 3 meses por delante.')}],
      stamps: [{at: 10.0, until: 14.2, text: L('$0 OVERDRAFT', '0 € DE DÉCOUVERT', '0 € EN ROJO'), x: 270, y: 900, size: 46, rot: -12, color: C.gold}],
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
      title: L('THE EMERGENCY FUND', 'LE FONDS D’URGENCE', 'EL FONDO DE EMERGENCIA'),
      subtitle: L('2 MONTHS WITHOUT PAY', '2 MOIS SANS SALAIRE', '2 MESES SIN SUELDO'),
      cards: [
        {at: 1, who: 'jo', text: L('$0 saved', '0 € de côté', '0 € ahorrados'), result: amt(JO_END), good: false},
        {at: 3.6, who: 'sam', text: L(`$${SAM_SAVED} saved`, `${SAM_SAVED} € de côté`, `${SAM_SAVED} € ahorrados`), result: amt(SAM_END), good: false},
        {at: 6.2, who: 'max', text: L('3 months of expenses saved', '3 mois de dépenses de côté', '3 meses de gastos ahorrados'), result: L(`$${MAX_LEFT.toLocaleString('en-US')} left`, `${fr(MAX_LEFT)} € restants`, `${MAX_LEFT.toLocaleString('es-ES')} € restantes`), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L(`3 MONTHS × $${SPEND.toLocaleString('en-US')}`, `3 MOIS × ${fr(SPEND)} €`, `3 MESES × ${SPEND.toLocaleString('es-ES')} €`), value: FUND, suffix: L('', '', '')},
      captions: [
        {at: 12.6, len: 7.4, text: L('Goal: {3 months of expenses}, not of salary.', 'Objectif : {3 mois de dépenses}, pas de salaire.', 'Objetivo: {3 meses de gastos}, no de sueldo.')},
        {at: 20.2, len: 7.8, text: L('Where? A {savings account} you can use right away.', 'Où ? Sur un {livret}, disponible tout de suite.', '¿Dónde? En una {cuenta de ahorro} disponible al momento.')},
      ],
    },
    // ---------------------------------------------------------------- the gag (flat, night)
    {
      beats: 20,
      set: 'roomNight',
      cast: ['jo', 'max', 'sam'],
      wallets: false,
      poses: {jo: 'phone', max: 'crossArms', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'neutral', sam: 'neutral'},
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 0.6, who: 'jo', say: L('I made an emergency fund too!', 'Moi aussi, j’ai un fonds d’urgence !', '¡Yo también tengo un fondo de emergencia!')},
        {at: 6.2, who: 'max', facing: -1, pose: 'thumbsUp', face: 'happy', say: L('Finally!', 'Enfin !', '¡Por fin!')},
        {at: 9.2, who: 'jo', say: L('…10,000 gold coins. In my game.', '… 10 000 pièces d’or. Dans mon jeu.', '… 10 000 monedas de oro. En mi juego.')},
        {at: 14.6, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 14.6, who: 'sam', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 16.6, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('Compound interest', 'Les intérêts composés', 'El interés compuesto'),
  cta: {
    question: L('Your emergency fund: 0, 1 or 3 months?', 'Ton fonds d’urgence : 0, 1 ou 3 mois ?', 'Tu fondo de emergencia: ¿0, 1 o 3 meses?'),
    prompt: L('Type your number!', 'Écris ton chiffre !', '¡Escribe tu número!'),
  },
  disclaimer: L(
    'Made-up example: $1,400 of expenses a month,\n2 months without pay. Not financial advice.',
    'Exemple fictif : 1 400 € de dépenses par mois,\n2 mois sans salaire. Pas un conseil financier.',
    'Ejemplo ficticio: 1 400 € de gastos al mes,\n2 meses sin sueldo. No es consejo financiero.',
  ),
  post: {
    title: L('Laid off: who lasts the longest?', 'Licenciés : qui tient le plus longtemps ?', 'Despedidos: ¿quién aguanta más?'),
    caption: L(
      `Same salary, same layoff, 2 months without pay. Jo: ${tx(amt(JO_END), 'en')}. Sam: ${tx(amt(SAM_END), 'en')}. Max: $${MAX_LEFT.toLocaleString('en-US')} left, thanks to 3 months of expenses set aside. Your emergency fund: 0, 1 or 3 months? 👇`,
      `Même salaire, même licenciement, 2 mois sans salaire. Jo : ${tx(amt(JO_END), 'fr')}. Sam : ${tx(amt(SAM_END), 'fr')}. Max : ${fr(MAX_LEFT)} € restants, grâce à 3 mois de dépenses mis de côté. Ton fonds d’urgence : 0, 1 ou 3 mois ? 👇`,
      `Mismo sueldo, mismo despido, 2 meses sin sueldo. Jo: ${tx(amt(JO_END), 'es')}. Sam: ${tx(amt(SAM_END), 'es')}. Max: le quedan ${MAX_LEFT.toLocaleString('es-ES')} €, gracias a 3 meses de gastos ahorrados. Tu fondo de emergencia: ¿0, 1 o 3 meses? 👇`,
    ),
    hashtags: L(
      '#emergencyfund #savings #money #budget #personalfinance #animation #budgetbattle',
      '#fondsdurgence #épargne #argent #budget #financespersonnelles #animation #budgetbattle',
      '#fondodeemergencia #ahorro #dinero #presupuesto #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

function tx(t: {en: string; fr: string; es: string}, lang: 'en' | 'fr' | 'es') {
  return t[lang];
}

const built = makeSeries(spec);
export const ms14 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
