import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #12 — « La voiture neuve ». FORMAT : MICRO-TROTTOIR. Une journaliste (grise) interroge les trois
// colocs dans la rue : « Votre voiture vous coûte combien ? », puis on suit chaque achat. Ouverture : les trois
// avec le coût sur 4 ans au-dessus de la tête, rembobinage au jour de l'achat. Times in BEATS (112 BPM).
// Même besoin : une voiture pour 4 ans (48 mois), hors carburant, assurance et entretien.
//   Jo  : LOA 389 €/mois × 48 = 18 672 €, et la voiture est rendue à la fin.
//   Sam : occasion 12 000 € à crédit, 6 %/an sur 48 mois -> mensualité 281,82 € (affichée 282 €) ; total 13 527 €
//         dont 1 527 € d'intérêts.
//   Max : occasion 8 000 € payée comptant, mise de côté avant (compte à part).
//   Portefeuilles (le mois de l'achat) : 600 - 389 = 211 ; 600 - 282 = 318 ; 600.

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const MONTHS = 48;
const LOA = 389;
const JO_TOTAL = LOA * MONTHS; // 18 672
const LOAN = 12000;
const RATE = 0.06;
const r = RATE / 12;
const SAM_PAY = (LOAN * r) / (1 - Math.pow(1 + r, -MONTHS)); // 281.82
const SAM_MONTH = Math.round(SAM_PAY); // 282
const SAM_TOTAL = Math.round(SAM_PAY * MONTHS); // 13 527
const SAM_INTEREST = SAM_TOTAL - LOAN; // 1 527
const MAX_TOTAL = 8000;
const GAP = JO_TOTAL - MAX_TOTAL; // 10 672
const fr = (v: number) => v.toLocaleString('fr-FR').replace(/\s/g, ' ');
const us = (v: number) => v.toLocaleString('en-US');
const amt = (v: number) => L(`$${us(v)}`, `${fr(v)} €`, `${v.toLocaleString('es-ES')} €`);

export const spec: SeriesSpec = {
  id: 'ms12',
  n: 12,
  title: L('The new car', 'La voiture neuve', 'El coche nuevo'),
  start: {jo: 600, sam: 600, max: 600},
  expect: {jo: 600 - LOA, sam: 600 - SAM_MONTH, max: 600},
  hook: {
    set: 'street',
    poses: {jo: 'fist', max: 'crossArms', sam: 'relaxed'},
    faces: {jo: 'happy', max: 'smug', sam: 'neutral'},
    line: L('SAME NEED: A CAR', 'MÊME BESOIN : UNE VOITURE', 'MISMA NECESIDAD: UN COCHE'),
    label: L('OVER 4 YEARS:', 'SUR 4 ANS :', 'EN 4 AÑOS:'),
    question: L('Who drives {the cheapest}?', 'Qui roule {le moins cher} ?', '¿Quién conduce {más barato}?'),
    rewind: L('THE DAY THEY BOUGHT IT', 'LE JOUR DE L’ACHAT', 'EL DÍA DE LA COMPRA'),
    beats: 9,
    tags: {
      jo: {label: L('Lease', 'LOA', 'Renting'), amount: JO_TOTAL},
      sam: {label: L('Loan', 'Crédit', 'Crédito'), amount: SAM_TOTAL},
      max: {label: L('Cash', 'Comptant', 'Al contado'), amount: MAX_TOTAL},
    },
  },
  scenes: [
    // ---------------------------------------------------------------- the street interview (trio + reporter)
    {
      beats: 27,
      set: 'street',
      cast: ['jo', 'max', 'sam'],
      label: L('STREET INTERVIEW', 'MICRO-TROTTOIR', 'ENCUESTA EN LA CALLE'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'relaxed', max: 'crossArms', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'neutral', sam: 'neutral'},
      guest: {in: 0.2, out: 25.0},
      events: [
        {at: 1.4, who: 'guest', pose: 'handUp', face: 'happy', say: L('Your car: how much a month?', 'Votre voiture, c’est combien par mois ?', 'Su coche: ¿cuánto al mes?')},
        {at: 7.4, who: 'jo', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4, say: L(`$${LOA}. That’s nothing!`, `${LOA} €. C’est rien !`, `${LOA} €. ¡No es nada!`)},
        {at: 11.0, who: 'sam', pose: 'thumbsUp', face: 'smug', say: L(`$${SAM_MONTH}. Reasonable.`, `${SAM_MONTH} €. Raisonnable.`, `${SAM_MONTH} €. Razonable.`)},
        {at: 14.6, who: 'max', facing: -1, pose: 'handUp', face: 'smug', say: L('Me? $0 a month.', 'Moi ? 0 € par mois.', '¿Yo? 0 € al mes.')},
        {at: 18.2, who: 'jo', pose: 'shock', face: 'shock', act: 'tremble', actLen: 1.6},
        {at: 18.2, who: 'sam', pose: 'handsOnHead', face: 'shock'},
        {at: 20.4, who: 'guest', pose: 'handsOnHead', face: 'shock', say: L('How is that possible?', 'Comment c’est possible ?', '¿Cómo es posible?')},
      ],
    },
    // ---------------------------------------------------------------- Jo: the lease (car dealer)
    {
      beats: 20,
      set: 'shop',
      cast: ['jo'],
      itemStyle: 'quick',
      day: 1,
      dayLabel: L('MONTH', 'MOIS', 'MES'),
      poses: {jo: 'fist'},
      faces: {jo: 'happy'},
      items: [{at: 3.4, icon: 'car', label: L('Brand-new car (lease)', 'Voiture neuve (LOA)', 'Coche nuevo (renting)'), price: LOA, side: 1}],
      events: [
        {at: 0.2, who: 'jo', act: 'dance', actLen: 2, say: L('Brand new, for 389 a month!', 'Neuve, pour 389 par mois !', '¡Nuevo, por 389 al mes!')},
        {at: 3.4, who: 'jo', pose: 'spendLow', face: 'happy'},
        {at: 6.0, who: 'jo', pose: 'proud', face: 'smug', act: 'nod'},
        {at: 13.4, who: 'jo', pose: 'shrug', face: 'neutral', say: L('Mine? No, I give it back.', 'À moi ? Non, je la rends.', '¿Mío? No, lo devuelvo.')},
      ],
      stamps: [{at: 6.4, until: 13.0, text: L('× 48 MONTHS', '× 48 MOIS', '× 48 MESES'), size: 88, shake: true}],
      captions: [{at: 6.6, len: 6.4, hl: C.red, text: L(`$${LOA} × 48 months = {$${us(JO_TOTAL)}}.`, `${LOA} € × 48 mois = {${fr(JO_TOTAL)} €}.`, `${LOA} € × 48 meses = {${JO_TOTAL.toLocaleString('es-ES')} €}.`)}],
    },
    // ---------------------------------------------------------------- Sam: the car loan (bank)
    {
      beats: 20,
      set: 'bank',
      cast: ['sam'],
      itemStyle: 'quick',
      day: 1,
      dayLabel: L('MONTH', 'MOIS', 'MES'),
      poses: {sam: 'relaxed'},
      faces: {sam: 'happy'},
      items: [{at: 3.4, icon: 'car', label: L('Used car (loan)', 'Occasion (crédit)', 'Usado (crédito)'), price: SAM_MONTH, side: -1}],
      events: [
        {at: 0.2, who: 'sam', pose: 'handUp', face: 'happy', say: L('Used, on credit. Smart!', 'Occasion, à crédit. Malin !', 'Usado, a crédito. ¡Listo!')},
        {at: 3.4, who: 'sam', pose: 'spendLow', face: 'happy'},
        {at: 6.0, who: 'sam', pose: 'calc', face: 'neutral', hold: 'calc', calc: `${SAM_MONTH}×48`},
        {at: 10.6, who: 'sam', hold: null, pose: 'shock', face: 'shock', act: 'pop'},
        {at: 13.6, who: 'sam', pose: 'shrug', face: 'sad', say: L('The interest, I forgot.', 'Les intérêts, j’avais oublié.', 'Los intereses, los olvidé.')},
      ],
      captions: [{at: 10.8, len: 6.4, hl: C.red, text: L(`Total {$${us(SAM_TOTAL)}}, of which $${us(SAM_INTEREST)} interest.`, `Total {${fr(SAM_TOTAL)} €}, dont ${fr(SAM_INTEREST)} € d’intérêts.`, `Total {${SAM_TOTAL.toLocaleString('es-ES')} €}, de los que ${SAM_INTEREST.toLocaleString('es-ES')} € son intereses.`)}],
    },
    // ---------------------------------------------------------------- Max: cash, saved before (garage)
    {
      beats: 20,
      set: 'garage',
      cast: ['max'],
      day: 1,
      dayLabel: L('MONTH', 'MOIS', 'MES'),
      poses: {max: 'relaxed'},
      faces: {max: 'happy'},
      jars: [{label: L('CAR FUND', 'FONDS VOITURE', 'FONDO COCHE'), budget: MAX_TOTAL, start: MAX_TOTAL, color: C.green, account: true}],
      items: [{at: 4.0, icon: 'car', label: L('Used car (cash)', 'Occasion (comptant)', 'Usado (contado)'), price: MAX_TOTAL, side: 1, jar: 0}],
      events: [
        {at: 0.2, who: 'max', pose: 'handUp', face: 'happy', say: L('Saved for two years.', 'Mise de côté pendant 2 ans.', 'Ahorrado durante 2 años.')},
        {at: 4.0, who: 'max', pose: 'spendLow', face: 'happy'},
        {at: 7.0, who: 'max', pose: 'thumbsUp', face: 'smug', act: 'nod', say: L('Paid. It’s mine.', 'Payée. Elle est à moi.', 'Pagado. Es mío.')},
        {at: 13.0, who: 'max', pose: 'crossArms', face: 'smug', say: L('And $0 a month.', 'Et 0 € par mois.', 'Y 0 € al mes.')},
      ],
      stamps: [{at: 7.4, until: 12.6, text: L('NO LOAN', 'ZÉRO CRÉDIT', 'CERO CRÉDITO'), x: 770, y: 470, size: 52, rot: -12, color: C.gold}],
    },
    // ---------------------------------------------------------------- the lesson: total cost (stage)
    {
      beats: 24,
      set: 'stage',
      cast: ['max'],
      pattern: 'rings',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE REAL COST', 'LE VRAI COÛT', 'EL COSTE REAL'),
      subtitle: L('OVER 4 YEARS', 'SUR 4 ANS', 'EN 4 AÑOS'),
      cards: [
        {at: 1, who: 'jo', text: L(`Lease $${LOA} a month, car given back`, `LOA ${LOA} €/mois, voiture rendue`, `Renting ${LOA} €/mes, coche devuelto`), result: amt(JO_TOTAL), good: false},
        {at: 3.6, who: 'sam', text: L('Used $12,000 on credit (6%)', 'Occasion 12 000 € à crédit (6 %)', 'Usado 12 000 € a crédito (6 %)'), result: amt(SAM_TOTAL), good: false},
        {at: 6.2, who: 'max', text: L('Used, paid cash', 'Occasion, payée comptant', 'Usado, pagado al contado'), result: amt(MAX_TOTAL), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 13.0, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.5},
      ],
      reveal: {at: 13.0, label: L('JO PAYS MORE BY', 'JO PAIE EN PLUS', 'JO PAGA DE MÁS'), value: GAP, suffix: L('', '', '')},
      captions: [{at: 16.4, len: 7.6, text: L('Compare {the total cost}, never the monthly payment.', 'Compare {le coût total}, jamais la mensualité.', 'Compara {el coste total}, nunca la cuota.')}],
    },
    // ---------------------------------------------------------------- the gag: 4 years later (street)
    {
      beats: 18,
      set: 'street',
      cast: ['jo', 'max', 'sam'],
      label: L('4 YEARS LATER', '4 ANS PLUS TARD', '4 AÑOS DESPUÉS'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'relaxed', max: 'crossArms', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'neutral', sam: 'neutral'},
      guest: {in: 0.2},
      events: [
        {at: 1.2, who: 'guest', pose: 'handUp', face: 'happy', say: L('So, Jo, your car?', 'Alors Jo, cette voiture ?', 'Entonces Jo, ¿tu coche?')},
        {at: 5.4, who: 'jo', pose: 'fist', face: 'happy', act: 'dance', actLen: 1.6, say: L('I gave it back… and leased a new one!', 'Je l’ai rendue… et j’en ai pris une neuve !', '¡Lo devolví… y cogí otro nuevo!')},
        {at: 10.2, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 10.2, who: 'sam', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 14.0, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('The “0%” credit', 'Le crédit « 0 % »', 'El crédito «0 %»'),
  cta: {
    question: L('Lease, loan or cash?', 'LOA, crédit ou comptant ?', '¿Renting, crédito o contado?'),
    prompt: L('Tell us what you drive!', 'Dis-nous en quoi tu roules !', '¡Cuéntanos qué conduces!'),
  },
  disclaimer: L(
    'Example: 48 months, loan at 6%, fuel, insurance\nand upkeep not included. Not financial advice.',
    'Exemple : 48 mois, crédit à 6 %, hors carburant,\nassurance et entretien. Pas un conseil financier.',
    'Ejemplo: 48 meses, crédito al 6 %, sin gasolina,\nseguro ni mantenimiento. No es consejo financiero.',
  ),
  post: {
    title: L(`Same car need: $${JO_TOTAL.toLocaleString('en-US')} or $${MAX_TOTAL.toLocaleString('en-US')}`, `Même besoin, même salaire : ${fr(JO_TOTAL)} € ou ${fr(MAX_TOTAL)} €`, `Misma necesidad: ${JO_TOTAL.toLocaleString('es-ES')} € o ${MAX_TOTAL.toLocaleString('es-ES')} €`),
    caption: L(
      `Jo: lease at $${LOA}/month, $${JO_TOTAL.toLocaleString('en-US')} in 4 years and he gives the car back. Sam: used car on credit, $${SAM_TOTAL.toLocaleString('en-US')}. Max: used, paid cash, $${MAX_TOTAL.toLocaleString('en-US')}. Lease, loan or cash? 👇`,
      `Jo : LOA à ${LOA} €/mois, ${fr(JO_TOTAL)} € en 4 ans et il rend la voiture. Sam : occasion à crédit, ${fr(SAM_TOTAL)} €. Max : occasion payée comptant, ${fr(MAX_TOTAL)} €. LOA, crédit ou comptant ? 👇`,
      `Jo: renting a ${LOA} €/mes, ${JO_TOTAL.toLocaleString('es-ES')} € en 4 años y devuelve el coche. Sam: usado a crédito, ${SAM_TOTAL.toLocaleString('es-ES')} €. Max: usado al contado, ${MAX_TOTAL.toLocaleString('es-ES')} €. ¿Renting, crédito o contado? 👇`,
    ),
    hashtags: L(
      '#car #carlease #money #budget #personalfinance #animation #budgetbattle',
      '#voiture #LOA #argent #budget #financespersonnelles #animation #budgetbattle',
      '#coche #renting #dinero #presupuesto #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms12 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
