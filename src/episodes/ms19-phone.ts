import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #19 — « Le téléphone à 1 200 € ». FORMAT : LE LIVE DE JO (Jo filme son déballage en direct ;
// Sam et Max font autrement). Ouverture : les trois avec le coût sur 2 ans, rembobinage au jour de la sortie.
// Times in BEATS (112 BPM).
//   Jo  : neuf 1 200 € en 24 fois à 9 %/an -> mensualité 54,82 € (affichée 55 €), total 1 316 € (116 € d'intérêts).
//         Compte : 300 - 55 = 245.
//   Sam : garde le sien, fait changer l'écran : 120 €. Compte : 300 - 120 = 180.
//   Max : le même modèle reconditionné, 40 % moins cher (720 €), payé comptant depuis son épargne. Compte : 300.

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const PRICE = 1200;
const N = 24;
const r = 0.09 / 12;
const PAY_EXACT = (PRICE * r) / (1 - Math.pow(1 + r, -N)); // 54.82
const PAY = Math.round(PAY_EXACT); // 55
const JO_TOTAL = Math.round(PAY_EXACT * N); // 1 316
const INTEREST = JO_TOTAL - PRICE; // 116
const REPAIR = 120;
const REFURB = Math.round(PRICE * 0.6); // 720
const fr = (v: number) => v.toLocaleString('fr-FR').replace(/\s/g, ' ');
const us = (v: number) => v.toLocaleString('en-US');
const es = (v: number) => v.toLocaleString('es-ES');
const amt = (v: number) => L(`$${us(v)}`, `${fr(v)} €`, `${es(v)} €`);
const LIVE = L('● LIVE', '● EN DIRECT', '● EN DIRECTO');

export const spec: SeriesSpec = {
  id: 'ms19',
  n: 19,
  title: L('The $1,200 phone', 'Le téléphone à 1 200 €', 'El móvil de 1 200 €'),
  start: {jo: 300, sam: 300, max: 300},
  expect: {jo: 300 - PAY, sam: 300 - REPAIR, max: 300},
  hook: {
    set: 'bedroom',
    poses: {jo: 'phone', max: 'crossArms', sam: 'thumbsUp'},
    faces: {jo: 'happy', max: 'smug', sam: 'happy'},
    line: L('SAME NEED: A PHONE', 'MÊME BESOIN : UN TÉLÉPHONE', 'MISMA NECESIDAD: UN MÓVIL'),
    label: L('OVER 2 YEARS:', 'SUR 2 ANS :', 'EN 2 AÑOS:'),
    question: L('Who was {the smartest}?', 'Qui a été {le plus malin} ?', '¿Quién fue {el más listo}?'),
    rewind: L('RELEASE DAY', 'LE JOUR DE LA SORTIE', 'EL DÍA DEL LANZAMIENTO'),
    tags: {
      jo: {label: L('New, 24 payments', 'Neuf en 24 fois', 'Nuevo a 24 meses'), amount: JO_TOTAL},
      sam: {label: L('Repaired', 'Réparé', 'Reparado'), amount: REPAIR},
      max: {label: L('Refurbished', 'Reconditionné', 'Reacondicionado'), amount: REFURB},
    },
  },
  scenes: [
    // ---------------------------------------------------------------- release day (street, trio)
    {
      beats: 17,
      set: 'street',
      cast: ['jo', 'max', 'sam'],
      label: L('RELEASE DAY', 'LE JOUR DE LA SORTIE', 'EL DÍA DEL LANZAMIENTO'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'fist', max: 'relaxed', sam: 'phone'},
      faces: {jo: 'happy', max: 'neutral', sam: 'neutral'},
      events: [
        {at: 0, who: 'sam', hold: 'phone'},
        {at: 0.6, who: 'jo', say: L('The new one, $1,200! I want it!', 'Le nouveau, 1 200 € ! Je le veux !', '¡El nuevo, 1 200 €! ¡Lo quiero!')},
        {at: 5.8, who: 'sam', say: L('Mine just has a cracked screen.', 'Le mien a juste l’écran fissuré.', 'El mío solo tiene la pantalla rota.')},
        {at: 10.8, who: 'max', facing: -1, pose: 'handUp', face: 'smug', say: L('I’m checking refurbished.', 'Moi, je regarde le reconditionné.', 'Yo miro uno reacondicionado.')},
        {at: 15.0, who: 'sam', hold: null, pose: 'thumbsUp', face: 'happy', act: 'nod'},
      ],
    },
    // ---------------------------------------------------------------- Jo: the live unboxing (bedroom)
    {
      beats: 19,
      set: 'bedroom',
      cast: ['jo'],
      itemStyle: 'quick',
      day: 1,
      dayLabel: L('MONTH', 'MOIS', 'MES'),
      poses: {jo: 'phone'},
      faces: {jo: 'happy'},
      items: [{at: 5.0, icon: 'phone', label: L(`Payment 1/${N}`, `Mensualité 1/${N}`, `Cuota 1/${N}`), price: PAY, side: 1}],
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 0.4, who: 'jo', say: L('Live unboxing, everyone!', 'Déballage en direct, les amis !', '¡Unboxing en directo, amigos!')},
        {at: 5.0, who: 'jo', hold: null, pose: 'spendLow', face: 'happy'},
        {at: 7.0, who: 'jo', pose: 'fist', face: 'happy', act: 'dance', actLen: 1.6},
      ],
      stamps: [
        {at: 0.2, until: 8.6, text: LIVE, x: 790, y: 470, size: 46, color: C.red},
        {at: 9.0, until: 15.6, text: L(`${N} × $${PAY}`, `${N} × ${PAY} €`, `${N} × ${PAY} €`), size: 90, shake: true},
      ],
      captions: [{at: 9.2, len: 7.4, hl: C.red, text: L(`${N} payments of $${PAY}: {$${us(JO_TOTAL)}}.`, `${N} mensualités de ${PAY} € : {${fr(JO_TOTAL)} €}.`, `${N} cuotas de ${PAY} €: {${es(JO_TOTAL)} €}.`)}],
    },
    // ---------------------------------------------------------------- Sam: a new screen (shop)
    {
      beats: 16,
      set: 'shop',
      cast: ['sam'],
      itemStyle: 'quick',
      poses: {sam: 'handUp'},
      faces: {sam: 'happy'},
      items: [{at: 3.0, icon: 'phone', label: L('New screen', 'Écran neuf', 'Pantalla nueva'), price: REPAIR, side: 1}],
      events: [
        {at: 0.2, who: 'sam', say: L('New screen, please.', 'Un écran neuf, s’il vous plaît.', 'Una pantalla nueva, por favor.')},
        {at: 3.0, who: 'sam', pose: 'spendLow', face: 'happy'},
        {at: 5.4, who: 'sam', pose: 'thumbsUp', face: 'happy', act: 'jump', amount: 0.4, say: L('Good for 2 more years!', 'Reparti pour 2 ans !', '¡Listo para 2 años más!')},
      ],
      captions: [{at: 9.0, len: 6.6, hl: C.green, text: L(`Repair: {$${REPAIR}} instead of $${us(PRICE)}.`, `Réparer : {${REPAIR} €} au lieu de ${fr(PRICE)} €.`, `Reparar: {${REPAIR} €} en vez de ${es(PRICE)} €.`)}],
    },
    // ---------------------------------------------------------------- Max: refurbished, cash (cafe)
    {
      beats: 17,
      set: 'cafe',
      cast: ['max'],
      poses: {max: 'relaxed'},
      faces: {max: 'happy'},
      jars: [{label: L('SAVINGS', 'ÉPARGNE', 'AHORRO'), budget: 1500, start: 1500, color: C.green, account: true}],
      items: [{at: 3.4, icon: 'phone', label: L('Refurbished, cash', 'Reconditionné, comptant', 'Reacondicionado, contado'), price: REFURB, side: 1, jar: 0}],
      events: [
        {at: 0.2, who: 'max', say: L('Same model, refurbished.', 'Même modèle, reconditionné.', 'Mismo modelo, reacondicionado.')},
        {at: 3.4, who: 'max', pose: 'spendLow', face: 'happy'},
        {at: 5.6, who: 'max', pose: 'thumbsUp', face: 'smug', act: 'nod', say: L('With a warranty.', 'Avec garantie.', 'Con garantía.')},
      ],
      captions: [{at: 9.4, len: 6.6, hl: C.green, text: L('Refurbished: {-40%}, paid cash.', 'Reconditionné : {-40 %}, payé comptant.', 'Reacondicionado: {-40 %}, al contado.')}],
    },
    // ---------------------------------------------------------------- the lesson (stage)
    {
      beats: 29,
      set: 'stage',
      cast: ['max'],
      pattern: 'grid',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE $1,200 PHONE', 'LE TÉLÉPHONE À 1 200 €', 'EL MÓVIL DE 1 200 €'),
      subtitle: L('THE COST OVER 2 YEARS', 'LE COÛT SUR 2 ANS', 'EL COSTE EN 2 AÑOS'),
      cards: [
        {at: 1, who: 'jo', text: L(`New, ${N} payments (9%)`, `Neuf en ${N} fois (9 %)`, `Nuevo a ${N} meses (9 %)`), result: amt(JO_TOTAL), good: false},
        {at: 3.6, who: 'max', text: L('Refurbished, paid cash', 'Reconditionné, payé comptant', 'Reacondicionado, al contado'), result: amt(REFURB), good: true},
        {at: 6.2, who: 'sam', text: L('Kept it, new screen', 'Gardé, écran changé', 'Lo guardó, pantalla nueva'), result: amt(REPAIR), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('THE 24 PAYMENTS HIDE', 'LE 24 FOIS CACHE', 'LAS 24 CUOTAS ESCONDEN'), value: INTEREST, suffix: L(' of interest', ' d’intérêts', ' de intereses')},
      captions: [
        {at: 12.6, len: 7.4, text: L('This time, {Sam} wins: repairing is the cheapest.', 'Cette fois, c’est {Sam} qui gagne : réparer coûte le moins.', 'Esta vez gana {Sam}: reparar es lo más barato.')},
        {at: 20.8, len: 7.4, text: L('Rule: {repair or refurbished} before new.', 'Règle : {réparer ou reconditionné} avant le neuf.', 'Regla: {reparar o reacondicionado} antes que nuevo.')},
      ],
    },
    // ---------------------------------------------------------------- the gag (flat, night)
    {
      beats: 18,
      set: 'roomNight',
      cast: ['jo', 'max', 'sam'],
      wallets: false,
      poses: {jo: 'shock', max: 'relaxed', sam: 'relaxed'},
      faces: {jo: 'shock', max: 'neutral', sam: 'neutral'},
      events: [
        {at: 0.6, who: 'jo', act: 'tremble', actLen: 1.4, say: L('I dropped it. The screen’s cracked!', 'Il est tombé. L’écran est fissuré !', '¡Se me cayó! ¡La pantalla está rota!')},
        {at: 6.2, who: 'sam', facing: -1, pose: 'thumbsUp', face: 'happy', say: L('I know a repairer: $120.', 'Je connais un réparateur : 120 €.', 'Conozco un técnico: 120 €.')},
        {at: 10.6, who: 'jo', pose: 'shrug', face: 'neutral', say: L('…In 24 payments?', '… En 24 fois ?', '… ¿A 24 meses?')},
        {at: 13.6, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 13.6, who: 'sam', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 15.6, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('Cashback', 'Le cashback', 'El cashback'),
  cta: {
    question: L('Your phone: new, refurbished or repaired?', 'Ton téléphone : neuf, reconditionné ou réparé ?', 'Tu móvil: ¿nuevo, reacondicionado o reparado?'),
    prompt: L('Tell us which!', 'Dis-nous lequel !', '¡Dinos cuál!'),
  },
  disclaimer: L(
    'Example: 24 payments at 9%/year, made-up\nprices. Not financial advice.',
    'Exemple : 24 fois à 9 %/an, prix fictifs.\nPas un conseil financier.',
    'Ejemplo: 24 cuotas al 9 %/año, precios\nficticios. No es consejo financiero.',
  ),
  post: {
    title: L(`$${us(JO_TOTAL)}, $${REFURB} or $${REPAIR} for the same phone`, `${fr(JO_TOTAL)} €, ${REFURB} € ou ${REPAIR} € pour le même téléphone`, `${es(JO_TOTAL)} €, ${REFURB} € o ${REPAIR} € por el mismo móvil`),
    caption: L(
      `Jo: new phone in ${N} payments = $${us(JO_TOTAL)} ($${INTEREST} interest). Max: refurbished, paid cash, $${REFURB}. Sam: new screen, $${REPAIR}… and this time Sam wins. New, refurbished or repaired? 👇`,
      `Jo : téléphone neuf en ${N} fois = ${fr(JO_TOTAL)} € (${INTEREST} € d’intérêts). Max : reconditionné, payé comptant, ${REFURB} €. Sam : écran changé, ${REPAIR} €… et cette fois, c’est Sam qui gagne. Neuf, reconditionné ou réparé ? 👇`,
      `Jo: móvil nuevo a ${N} meses = ${es(JO_TOTAL)} € (${INTEREST} € de intereses). Max: reacondicionado, al contado, ${REFURB} €. Sam: pantalla nueva, ${REPAIR} €… y esta vez gana Sam. ¿Nuevo, reacondicionado o reparado? 👇`,
    ),
    hashtags: L(
      '#smartphone #refurbished #money #budget #personalfinance #animation #budgetbattle',
      '#smartphone #reconditionné #argent #budget #financespersonnelles #animation #budgetbattle',
      '#movil #reacondicionado #dinero #presupuesto #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms19 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
