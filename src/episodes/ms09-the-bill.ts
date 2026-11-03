import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #9 — « L'addition ». FORMAT : MAUVAIS CONSEIL / BON CONSEIL (Jo puis Max), resto entre colocs.
// Ouverture à froid au restaurant. Times in BEATS (112 BPM).
//   Jo : steak 27 + 3 cocktails 33 = 60 €   | Sam : pâtes 17 + soda 4 = 21 €   | Max : salade 13 + café 2 = 15 €
//   Total 96 € ; « on divise par 3 » = 32 € chacun -> Jo paie 28 € de moins, Sam 11 € de plus, Max 17 € de plus.
//   2 restos par mois : Sam paie 11 × 2 × 12 = 264 € par an de trop.

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const TOTAL = 60 + 21 + 15; // 96
const SHARE = TOTAL / 3; // 32
const SAM_YEAR = (SHARE - 21) * 2 * 12; // 264

export const spec: SeriesSpec = {
  id: 'ms09',
  n: 9,
  title: L('The bill', 'L’addition', 'La cuenta'),
  start: {jo: 0, sam: 0, max: 0},
  expect: {jo: 0, sam: 0, max: 0},
  hook: {
    set: 'restaurant',
    style: 'cold',
    poses: {jo: 'armsWide', sam: 'relaxed', max: 'crossArms'},
    faces: {jo: 'happy', sam: 'neutral', max: 'smug'},
    line: L(`THE BILL: $${TOTAL}`, `L’ADDITION : ${TOTAL} €`, `LA CUENTA: ${TOTAL} €`),
    label: L('SPLIT IN 3?', 'ON PARTAGE EN 3 ?', '¿A PARTES IGUALES?'),
    question: L('Who pays {too much}?', 'Qui paie {trop} ?', '¿Quién paga {de más}?'),
  },
  scenes: [
    // ---------------------------------------------------------------- the order (restaurant, trio + waiter)
    {
      beats: 22,
      set: 'restaurant',
      cast: ['jo', 'max', 'sam'],
      label: L('SATURDAY NIGHT', 'SAMEDI SOIR', 'SÁBADO NOCHE'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'relaxed', max: 'relaxed', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'happy', sam: 'happy'},
      guest: {in: 0.2},
      events: [
        {at: 0.2, who: 'sam', x: 730},
        {at: 0, who: 'max', facing: -1},
        {at: 1.6, who: 'guest', pose: 'handUp', face: 'happy', say: L('What will you have?', 'Vous prenez quoi ?', '¿Qué van a tomar?')},
        {at: 4.8, who: 'jo', pose: 'fist', face: 'happy', act: 'jump', say: L('Steak + 3 cocktails!', 'Steak + 3 cocktails !', '¡Filete + 3 cócteles!')},
        {at: 8.8, who: 'sam', pose: 'handUp', say: L('Pasta and a soda.', 'Des pâtes et un soda.', 'Pasta y un refresco.')},
        {at: 12.4, who: 'max', pose: 'handUp', say: L('A salad, a coffee.', 'Une salade, un café.', 'Una ensalada, un café.')},
        {at: 16.4, who: 'guest', pose: 'proud', face: 'smug', say: L(`Your bill: $${TOTAL}.`, `L’addition : ${TOTAL} €.`, `La cuenta: ${TOTAL} €.`)},
      ],
    },
    // ---------------------------------------------------------------- bad advice (Jo's stage)
    {
      beats: 22,
      set: 'stage',
      cast: ['jo'],
      color: 'jo',
      pattern: 'rays',
      wallets: false,
      poses: {jo: 'handUp'},
      faces: {jo: 'happy'},
      title: L('BAD ADVICE', 'MAUVAIS CONSEIL', 'MAL CONSEJO'),
      subtitle: L(`$${TOTAL} ÷ 3 = $${SHARE} EACH`, `${TOTAL} € ÷ 3 = ${SHARE} € CHACUN`, `${TOTAL} € ÷ 3 = ${SHARE} € CADA UNO`),
      cards: [
        {at: 5.4, who: 'jo', text: L(`Ate $60, pays $${SHARE}`, `A mangé 60 €, paie ${SHARE} €`, `Comió 60 €, paga ${SHARE} €`), result: L('-$28', '-28 €', '-28 €'), good: true},
        {at: 7.8, who: 'sam', text: L(`Ate $21, pays $${SHARE}`, `A mangé 21 €, paie ${SHARE} €`, `Comió 21 €, paga ${SHARE} €`), result: L('+$11', '+11 €', '+11 €'), good: false},
        {at: 10.2, who: 'max', text: L(`Ate $15, pays $${SHARE}`, `A mangé 15 €, paie ${SHARE} €`, `Comió 15 €, paga ${SHARE} €`), result: L('+$17', '+17 €', '+17 €'), good: false},
      ],
      events: [
        {at: 0.2, who: 'jo', act: 'dance', actLen: 2, say: L('Let’s split in 3, it’s easier!', 'On divise par 3, c’est plus simple !', '¡A partes iguales, es más fácil!')},
        {at: 5.4, who: 'jo', pose: 'thumbsUp', face: 'smug'},
        {at: 14.0, who: 'jo', pose: 'fist', face: 'happy', act: 'jump', amount: 0.5},
      ],
      captions: [{at: 14.0, len: 8, hl: C.red, text: L('Splitting in 3 = {Sam and Max pay for Jo’s cocktails}.', 'Diviser par 3 = {Sam et Max paient les cocktails de Jo}.', 'Dividir en 3 = {Sam y Max pagan los cócteles de Jo}.')}],
    },
    // ---------------------------------------------------------------- Sam does the math (bedroom, night)
    {
      beats: 21.5,
      set: 'bedroom',
      cast: ['sam'],
      wallets: false,
      poses: {sam: 'phone'},
      faces: {sam: 'neutral'},
      events: [
        {at: 0, who: 'sam', hold: 'phone'},
        {at: 0.4, who: 'sam', say: L(`Wait… $${SHARE} for pasta?`, `Attends… ${SHARE} € pour des pâtes ?`, `Espera… ¿${SHARE} € por una pasta?`)},
        {at: 5.4, who: 'sam', pose: 'calc', hold: 'calc', calc: '+11€', face: 'neutral'},
        {at: 8.6, who: 'sam', hold: null, pose: 'handsOnHead', face: 'shock', act: 'tremble', say: L('I paid for his cocktails?!', 'J’ai payé ses cocktails ?!', '¿¡Pagué sus cócteles!?')},
        {at: 13.4, who: 'sam', pose: 'shrug', face: 'sad'},
      ],
      captions: [{at: 13.2, len: 8.3, hl: C.red, text: L(`2 dinners a month: {$${SAM_YEAR} a year} for Jo’s cocktails.`, `2 restos par mois : {${SAM_YEAR} € par an} pour les cocktails de Jo.`, `2 cenas al mes: {${SAM_YEAR} € al año} para los cócteles de Jo.`)}],
    },
    // ---------------------------------------------------------------- good advice (Max's stage)
    {
      beats: 24,
      set: 'stage',
      cast: ['max'],
      pattern: 'grid',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('GOOD ADVICE', 'BON CONSEIL', 'BUEN CONSEJO'),
      subtitle: L('EVERYONE PAYS THEIR SHARE', 'CHACUN SA PART', 'CADA UNO LO SUYO'),
      cards: [
        {at: 5.4, who: 'jo', text: L('Steak + 3 cocktails', 'Steak + 3 cocktails', 'Filete + 3 cócteles'), result: L('$60', '60 €', '60 €'), good: true},
        {at: 7.6, who: 'sam', text: L('Pasta + soda', 'Pâtes + soda', 'Pasta + refresco'), result: L('$21', '21 €', '21 €'), good: true},
        {at: 9.8, who: 'max', text: L('Salad + coffee', 'Salade + café', 'Ensalada + café'), result: L('$15', '15 €', '15 €'), good: true},
      ],
      events: [
        {at: 0.2, who: 'max', say: L('Everyone pays for what they ordered.', 'Chacun paie ce qu’il a pris.', 'Cada uno paga lo que pidió.')},
        {at: 5.4, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 12.4, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 18.0, who: 'max', pose: 'fist', act: 'jump', amount: 0.35},
      ],
      captions: [
        {at: 12.4, len: 5.6, text: L('A bill-splitting app: {10 seconds}.', 'Une appli de partage : {10 secondes}.', 'Una app para dividir: {10 segundos}.')},
        {at: 18.0, len: 6, text: L('Saying “separate bills” is {totally OK}.', 'Dire « chacun sa part », {c’est OK}.', 'Decir «cada uno lo suyo» {está bien}.')},
      ],
    },
    // ---------------------------------------------------------------- next dinner (restaurant)
    {
      beats: 18,
      set: 'restaurant',
      cast: ['jo', 'max', 'sam'],
      label: L('NEXT MONTH', 'LE MOIS SUIVANT', 'EL MES SIGUIENTE'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'relaxed', max: 'crossArms', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'smug', sam: 'smug'},
      guest: {in: 0.2},
      events: [
        {at: 0.2, who: 'sam', x: 730},
        {at: 0, who: 'max', facing: -1},
        {at: 1.6, who: 'guest', pose: 'proud', face: 'smug', say: L('Your bill: $98.', 'L’addition : 98 €.', 'La cuenta: 98 €.')},
        {at: 4.6, who: 'max', pose: 'handUp', say: L('Separate bills?', 'Chacun sa part ?', '¿Cada uno lo suyo?')},
        {at: 7.6, who: 'sam', pose: 'fist', face: 'happy', say: L('Separate bills!', 'Chacun sa part !', '¡Cada uno lo suyo!')},
        {at: 10.4, who: 'jo', pose: 'shrug', face: 'shock', say: L('I… need the bathroom.', 'Je… dois aller aux toilettes.', 'Yo… tengo que ir al baño.')},
        {at: 13.6, who: 'jo', x: -260, facing: -1},
        {at: 13.6, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
      ],
      freeze: {at: 15.2, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('Rent at 33%', 'Le loyer à 33 %', 'El alquiler al 33 %'),
  cta: {
    question: L('Eating out: how do you split?', 'Au resto, tu partages comment ?', 'En el restaurante, ¿cómo pagas?'),
    prompt: L('Write “3” or “EACH”!', 'Écris « 3 » ou « CHACUN » !', '¡Escribe «3» o «CADA UNO»!'),
  },
  disclaimer: L(
    'Simplified example, made-up prices.\nNot financial advice.',
    'Exemple simplifié, prix fictifs.\nPas un conseil financier.',
    'Ejemplo simplificado, precios ficticios.\nNo es consejo financiero.',
  ),
  post: {
    title: L('Splitting the bill in 3: who really pays?', 'Diviser l’addition par 3 : qui paie vraiment ?', 'Dividir la cuenta en 3: ¿quién paga de verdad?'),
    caption: L(
      `$${TOTAL} for 3. Jo had $60, Sam $21, Max $15. “Let’s split in 3” = Sam pays $11 too much… $${SAM_YEAR} a year for Jo’s cocktails. How do you split? Write “3” or “EACH” 👇`,
      `${TOTAL} € à 3. Jo a pris 60 €, Sam 21 €, Max 15 €. « On divise par 3 » = Sam paie 11 € de trop… ${SAM_YEAR} € par an pour les cocktails de Jo. Et toi, tu partages comment ? Écris « 3 » ou « CHACUN » 👇`,
      `${TOTAL} € para 3. Jo pidió 60 €, Sam 21 €, Max 15 €. «A partes iguales» = Sam paga 11 € de más… ${SAM_YEAR} € al año para los cócteles de Jo. ¿Cómo pagas tú? Escribe «3» o «CADA UNO» 👇`,
    ),
    hashtags: L(
      '#splitthebill #money #friends #budget #personalfinance #animation #budgetbattle',
      '#addition #argent #amis #budget #financespersonnelles #animation #budgetbattle',
      '#lacuenta #dinero #amigos #presupuesto #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms09 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
