import {simulateDebt} from '../lib/finance';
import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #3 — « La facture surprise ». FORMAT : L'ORIGINE DE MAX (avant / après) — Jo se fait piéger au
// garage, Max raconte « il y a 2 ans, j'ai fait pareil », flashback, le déclic, aujourd'hui, retour au garage.
// Ouverture à froid au garage. Times in BEATS (112 BPM).
//   Crédit 600 € à 21 %/an, 30 €/mois -> MONTHS mois, TOTAL payé (simulateDebt).
//   Jo  : 500 + 600 (crédit) - 600 (garage) = 500 (mais il devra TOTAL en MONTHS mois)
//   Max : il y a 2 ans 500 + 600 - 600 = 500 ; fonds d'urgence 200 €/mois (épargné sur 15 mois, hors compte) = 3 000 ;
//         aujourd'hui la machine (600) est payée par le fonds : compte courant intact, 500.

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const BILL = 600;
const SIM = simulateDebt(BILL, 0.21, () => 30);
const MONTHS = SIM.length - 1; // 25
const TOTAL = Math.round(SIM[SIM.length - 1].paid); // 745
const FUND = 3000;

export const spec: SeriesSpec = {
  id: 'ms03',
  n: 3,
  title: L('The surprise bill', 'La facture surprise', 'La factura sorpresa'),
  start: {jo: 500, sam: 500, max: 500},
  expect: {jo: 500, sam: 500, max: 500},
  hook: {
    set: 'garage',
    cast: ['jo'],
    style: 'cold',
    poses: {jo: 'handsOnHead'},
    faces: {jo: 'shock'},
    line: L('$600 REPAIR!', '600 € DE RÉPARATION !', '¡600 € DE REPARACIÓN!'),
    label: L('THE 10TH', 'LE 10 DU MOIS', 'EL DÍA 10'),
    question: L('Credit card… or {savings}?', 'Crédit… ou {épargne} ?', '¿Crédito… o {ahorro}?'),
  },
  scenes: [
    // ---------------------------------------------------------------- the garage (Jo + Max, mechanic)
    {
      beats: 26,
      set: 'garage',
      cast: ['jo', 'max'],
      wallets: 0,
      poses: {jo: 'relaxed', max: 'crossArms'},
      faces: {jo: 'sad', max: 'neutral'},
      guest: {in: 0.2, out: 6.2},
      events: [
        {at: 1.6, who: 'guest', pose: 'handUp', face: 'smug', say: L('That’s $600, sir.', '600 €, monsieur.', 'Son 600 €, señor.')},
        {at: 5.2, who: 'jo', pose: 'shock', face: 'shock', act: 'tremble', say: L('I don’t have $600!', 'J’ai pas 600 € !', '¡No tengo 600 €!')},
        {at: 8.6, who: 'jo', pose: 'phone', hold: 'phone', face: 'neutral'},
        {at: 13.4, who: 'jo', money: BILL, hold: null, pose: 'fist', face: 'happy', act: 'jump', say: L('SAVED!', 'SAUVÉ !', '¡SALVADO!')},
        {at: 15.0, who: 'jo', money: -BILL},
        {at: 17.0, who: 'max', facing: -1, say: L('I did the same… 2 years ago.', 'J’ai fait pareil… il y a 2 ans.', 'Yo hice lo mismo… hace 2 años.')},
        {at: 22.0, who: 'jo', pose: 'shock', face: 'shock', act: 'pop', say: L('YOU?!', 'TOI ?!', '¿¡TÚ!?')},
      ],
      notif: {at: 8.6, len: 4.8, app: L('BANK', 'BANQUE', 'BANCO'), title: L('Pre-approved credit!', 'Crédit pré-accordé !', '¡Crédito preaprobado!'), body: L('$600 now, only $30/month', '600 € tout de suite, 30 €/mois', '600 € ya, solo 30 €/mes')},
    },
    // ---------------------------------------------------------------- 2 years ago: Max takes the credit (kitchen, night)
    {
      beats: 24,
      set: 'kitchen',
      night: true,
      cast: ['max'],
      itemStyle: 'quick',
      poses: {max: 'shrug'},
      faces: {max: 'sad'},
      items: [{at: 12.0, icon: 'bill', label: L('Washing machine', 'Machine à laver', 'Lavadora'), price: BILL, side: 1}],
      events: [
        {at: 0.4, who: 'max', say: L('The washing machine… dead.', 'La machine à laver… morte.', 'La lavadora… muerta.')},
        {at: 5.8, who: 'max', pose: 'phone', hold: 'phone', face: 'neutral'},
        {at: 10.8, who: 'max', money: BILL, hold: null, pose: 'thumbsUp', face: 'happy', say: L('Easy!', 'Facile !', '¡Fácil!')},
        {at: 14.4, who: 'max', pose: 'shock', face: 'shock', act: 'tremble', actLen: 2},
        {at: 19.6, who: 'max', pose: 'facepalm', face: 'tired', say: L('Never again.', 'Plus jamais.', 'Nunca más.')},
      ],
      notif: {at: 5.8, len: 4.8, app: L('BANK', 'BANQUE', 'BANCO'), title: L('Pre-approved credit!', 'Crédit pré-accordé !', '¡Crédito preaprobado!'), body: L('$600 now, $30/month', '600 € tout de suite, 30 €/mois', '600 € ya, 30 €/mes')},
      stamps: [
        {at: 0, until: 4.6, text: L('2 YEARS AGO', 'IL Y A 2 ANS', 'HACE 2 AÑOS'), y: 470, size: 76, rot: -4, color: C.gold},
        {at: 14.4, until: 19.6, text: L('21% INTEREST', 'TAUX 21 %', 'INTERÉS 21 %'), y: 520, size: 80},
      ],
      captions: [
        {at: 14.6, len: 5.0, hl: C.red, text: L(`$30 a month for {${MONTHS} months}: {$${TOTAL}} in total.`, `30 € par mois pendant {${MONTHS} mois} : {${TOTAL} €} au total.`, `30 € al mes durante {${MONTHS} meses}: {${TOTAL} €} en total.`)},
      ],
    },
    // ---------------------------------------------------------------- the turning point: the emergency fund (bank)
    {
      beats: 22,
      set: 'bank',
      cast: ['max'],
      day: 0,
      dayLabel: L('MONTH', 'MOIS', 'MES'),
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      jars: [{label: L('EMERGENCY FUND', 'FONDS D’URGENCE', 'FONDO DE EMERGENCIA'), budget: FUND, start: 0, color: C.green, account: true}],
      transfers: [
        {at: 4.0, jar: 0, amount: 600, day: 3, external: true},
        {at: 5.6, jar: 0, amount: 600, day: 6, external: true},
        {at: 7.2, jar: 0, amount: 600, day: 9, external: true},
        {at: 8.8, jar: 0, amount: 600, day: 12, external: true},
        {at: 10.4, jar: 0, amount: 600, day: 15, external: true},
      ],
      events: [
        {at: 3.6, who: 'max', say: L('So I built an emergency fund.', 'Alors j’ai créé un fonds d’urgence.', 'Así que creé un fondo de emergencia.')},
        {at: 4.0, who: 'max', pose: 'thumbsUp', face: 'smug'},
        {at: 11.6, who: 'max', pose: 'fist', face: 'happy', act: 'dance', actLen: 2},
        {at: 15.0, who: 'max', pose: 'crossArms', face: 'smug', act: 'nod'},
      ],
      stamps: [{at: 0, until: 3.4, text: L('THE TURNING POINT', 'LE DÉCLIC', 'EL CLIC'), y: 745, size: 76, rot: 4, color: C.gold}],
      captions: [{at: 12.6, len: 9.4, text: L('$200/month → {$3,000 in 15 months}.', '200 €/mois → {3 000 € en 15 mois}.', '200 €/mes → {3.000 € en 15 meses}.')}],
    },
    // ---------------------------------------------------------------- today: the machine breaks again (kitchen, day)
    {
      beats: 20,
      set: 'kitchen',
      cast: ['max'],
      itemStyle: 'quick',
      poses: {max: 'relaxed'},
      faces: {max: 'neutral'},
      jars: [{label: L('EMERGENCY FUND', 'FONDS D’URGENCE', 'FONDO DE EMERGENCIA'), budget: FUND, start: FUND, color: C.green, account: true}],
      items: [{at: 7.0, jar: 0, icon: 'bill', label: L('Washing machine', 'Machine à laver', 'Lavadora'), price: BILL, side: 1}],
      events: [
        {at: 3.2, who: 'max', pose: 'shrug', say: L('Again? OK: $600.', 'Encore ? OK : 600 €.', '¿Otra vez? Vale: 600 €.')},
        {at: 7.0, who: 'max', pose: 'spendLow', face: 'smug'},
        {at: 9.4, who: 'max', pose: 'thumbsUp', face: 'happy', say: L('Zero credit. Zero stress.', 'Zéro crédit. Zéro stress.', 'Cero crédito. Cero estrés.')},
        {at: 14.0, who: 'max', pose: 'crossArms', face: 'smug'},
      ],
      stamps: [
        {at: 0, until: 3.0, text: L('TODAY', 'AUJOURD’HUI', 'HOY'), y: 745, size: 80, rot: -4, color: C.gold},
        {at: 8.4, until: 13.4, text: L('$0 FEES', '0 € DE FRAIS', '0 € DE COMISIONES'), x: 780, y: 1265, size: 52, rot: -8, color: C.gold},
      ],
      captions: [{at: 14.0, len: 6, text: L('Checking account untouched: {$500}.', 'Compte courant intact : {500 €}.', 'Cuenta corriente intacta: {500 €}.')}],
    },
    // ---------------------------------------------------------------- the lesson
    {
      beats: 21,
      set: 'stage',
      cast: ['max'],
      pattern: 'rings',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('EMERGENCY FUND', 'FONDS D’URGENCE', 'FONDO DE EMERGENCIA'),
      subtitle: L('SAME $600 BILL', 'MÊME FACTURE DE 600 €', 'MISMA FACTURA DE 600 €'),
      cards: [
        {at: 1, who: 'jo', text: L(`Credit at 21%, ${MONTHS} months`, `Crédit à 21 %, ${MONTHS} mois`, `Crédito al 21 %, ${MONTHS} meses`), result: L(`$${TOTAL}`, `${TOTAL} €`, `${TOTAL} €`), good: false},
        {at: 4.2, who: 'max', text: L('Emergency fund, no fees', 'Fonds d’urgence, aucun frais', 'Fondo de emergencia, sin comisiones'), result: L('$600', '600 €', '600 €'), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 4.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 14.0, who: 'max', pose: 'fist', act: 'jump', amount: 0.35},
      ],
      captions: [
        {at: 7.6, len: 5.4, text: L('Goal: {3 months} of needs set aside.', 'Objectif : {3 mois} de besoins de côté.', 'Meta: {3 meses} de gastos básicos ahorrados.')},
        {at: 14.0, len: 7, text: L('Start small: {even $50 a month}.', 'Commence petit : {même 50 € par mois}.', 'Empieza poco a poco: {aunque sean 50 € al mes}.')},
      ],
    },
    // ---------------------------------------------------------------- back to the garage
    {
      beats: 17,
      set: 'garage',
      cast: ['jo', 'max'],
      wallets: false,
      poses: {jo: 'relaxed', max: 'crossArms'},
      faces: {jo: 'happy', max: 'smug'},
      guest: {in: 0.4},
      events: [
        {at: 0.4, who: 'jo', say: L('OK, I’ll start one!', 'OK, je commence le mien !', '¡Vale, empiezo el mío!')},
        {at: 4.4, who: 'guest', pose: 'handUp', face: 'smug', say: L('Oh, and the tires: $300.', 'Ah, et les pneus : 300 €.', 'Ah, y los neumáticos: 300 €.')},
        {at: 9.4, who: 'jo', pose: 'shock', face: 'shock', sting: true},
        {at: 10.6, who: 'jo', pose: 'floor', act: 'pop'},
        {at: 10.6, who: 'max', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 13.6, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('Pay in 4', 'Paiement en 4x', 'Pago en 4 plazos'),
  cta: {
    question: L('How many months could you last?', 'Tu tiendrais combien de mois ?', '¿Cuántos meses aguantarías?'),
    prompt: L('Write your number of months!', 'Écris ton nombre de mois !', '¡Escribe tu número de meses!'),
  },
  disclaimer: L(
    'Simplified example: credit at 21%/yr, $30/month.\nNot financial advice.',
    'Exemple simplifié : crédit à 21 %/an, 30 €/mois.\nPas un conseil financier.',
    'Ejemplo simplificado: crédito al 21 %/año, 30 €/mes.\nNo es consejo financiero.',
  ),
  post: {
    title: L(`A $600 bill that costs $${TOTAL}`, `Une facture de 600 € qui coûte ${TOTAL} €`, `Una factura de 600 € que cuesta ${TOTAL} €`),
    caption: L(
      `Same $600 bill. On credit at 21%: $${TOTAL} over ${MONTHS} months. With an emergency fund: $600, zero stress. Max learned it the hard way. How many months could you last? 👇`,
      `Même facture de 600 €. À crédit à 21 % : ${TOTAL} € en ${MONTHS} mois. Avec un fonds d’urgence : 600 €, zéro stress. Max l’a appris à ses dépens. Tu tiendrais combien de mois ? 👇`,
      `Misma factura de 600 €. A crédito al 21 %: ${TOTAL} € en ${MONTHS} meses. Con un fondo de emergencia: 600 €, cero estrés. Max lo aprendió por las malas. ¿Cuántos meses aguantarías? 👇`,
    ),
    hashtags: L(
      '#emergencyfund #money #credit #budget #personalfinance #animation #budgetbattle',
      '#fondsdurgence #argent #crédit #budget #financespersonnelles #animation #budgetbattle',
      '#fondodeemergencia #dinero #credito #presupuesto #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms03 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
export const CHECKS = {MONTHS, TOTAL};
