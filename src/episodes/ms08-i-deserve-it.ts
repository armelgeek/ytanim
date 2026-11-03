import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #8 — « Je le mérite ». FORMAT : 24 H DANS LA VIE DE JO (7 h, 9 h, 12 h, 18 h, 23 h, le lendemain).
// Ouverture à 23 h dans sa chambre, rembobinage à 7 h. Times in BEATS (112 BPM).
//   Jo : 300 - taxi 18 - déjeuner 22 - cookies 6 - baskets 120 - sweat 60 - gadget 45 = 300 - 271 = 29

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const HOUR = L('HOUR', 'HEURE', 'HORA');
const SPENT = 18 + 22 + 6 + 120 + 60 + 45; // 271

export const spec: SeriesSpec = {
  id: 'ms08',
  n: 8,
  title: L('“I deserve it”', '« Je le mérite »', '«Me lo merezco»'),
  start: {jo: 300, sam: 300, max: 300},
  expect: {jo: 300 - SPENT, sam: 300, max: 300},
  hook: {
    set: 'bedroom',
    cast: ['jo'],
    poses: {jo: 'armsWide'},
    faces: {jo: 'happy'},
    line: L('“I DESERVE IT!”', '« JE LE MÉRITE ! »', '«¡ME LO MEREZCO!»'),
    label: L('11 PM', '23 H', '23:00'),
    question: L(`How did Jo spend {$${SPENT}} in one day?`, `Comment Jo a dépensé {${SPENT} €} en un jour ?`, `¿Cómo gastó Jo {${SPENT} €} en un día?`),
    rewind: L('7 AM', '7 H DU MATIN', '7:00'),
    beats: 9,
  },
  scenes: [
    // ---------------------------------------------------------------- 7 am: alarm missed (bedroom)
    {
      beats: 13,
      set: 'bedroom',
      cast: ['jo'],
      itemStyle: 'quick',
      day: 7,
      dayLabel: HOUR,
      poses: {jo: 'tired'},
      faces: {jo: 'tired'},
      items: [{at: 5.6, icon: 'car', label: L('Taxi (late!)', 'Taxi (en retard)', 'Taxi (¡tarde!)'), price: 18, side: 1}],
      events: [
        {at: 0.4, who: 'jo', pose: 'shock', face: 'shock', act: 'tremble', say: L('Alarm didn’t ring!', 'Le réveil a pas sonné !', '¡No sonó el despertador!')},
        {at: 5.6, who: 'jo', pose: 'spendLow', face: 'sad'},
        {at: 8.0, who: 'jo', pose: 'sad', face: 'sad', act: 'nod'},
      ],
    },
    // ---------------------------------------------------------------- 9 am: the boss (office)
    {
      beats: 14,
      set: 'office',
      cast: ['jo'],
      day: 9,
      dayLabel: HOUR,
      poses: {jo: 'relaxed'},
      faces: {jo: 'neutral'},
      guest: {in: 0.2, out: 9.6},
      events: [
        {at: 1.8, who: 'guest', pose: 'proud', face: 'angry', say: L('This file is WRONG!', 'Ce dossier est FAUX !', '¡Este informe está MAL!')},
        {at: 2.4, who: 'jo', pose: 'shock', face: 'shock', act: 'tremble', actLen: 2},
        {at: 6.4, who: 'jo', pose: 'sad', face: 'sad', say: L('Worst. Day. Ever.', 'Pire. Journée. Du monde.', 'Peor. Día. Del mundo.')},
      ],
    },
    // ---------------------------------------------------------------- noon: comfort food (street)
    {
      beats: 13,
      set: 'street',
      cast: ['jo'],
      itemStyle: 'quick',
      day: 12,
      dayLabel: HOUR,
      poses: {jo: 'sad'},
      faces: {jo: 'sad'},
      items: [
        {at: 3.8, icon: 'burger', label: L('Comfort lunch', 'Déjeuner réconfort', 'Comida consuelo'), price: 22, side: 1},
        {at: 5.4, icon: 'bag', label: L('Cookies', 'Cookies', 'Galletas'), price: 6, side: -1},
      ],
      events: [
        {at: 0.2, who: 'jo', say: L('I need comfort.', 'J’ai besoin de réconfort.', 'Necesito consuelo.')},
        {at: 8.0, who: 'jo', pose: 'thumbsUp', face: 'happy', act: 'nod'},
      ],
    },
    // ---------------------------------------------------------------- 6 pm: "I deserve it" (shop)
    {
      beats: 20,
      set: 'shop',
      cast: ['jo'],
      itemStyle: 'spree',
      day: 18,
      dayLabel: HOUR,
      poses: {jo: 'fist'},
      faces: {jo: 'happy'},
      items: [
        {at: 2.6, icon: 'shoe', label: L('Sneakers', 'Baskets', 'Zapatillas'), price: 120, side: 1},
        {at: 4.8, icon: 'coat', label: L('Hoodie', 'Sweat', 'Sudadera'), price: 60, side: -1},
        {at: 7.0, icon: 'headphones', label: L('Gadget', 'Gadget', 'Gadget'), price: 45, side: 1},
      ],
      events: [
        {at: 0.2, who: 'jo', act: 'dance', actLen: 2, say: L('I DESERVE IT!', 'JE LE MÉRITE !', '¡ME LO MEREZCO!')},
        {at: 8.6, who: 'jo', act: 'dance', actLen: 1.6, say: L('And this, I deserve it too!', 'Et ça aussi, je le mérite !', '¡Y esto también me lo merezco!')},
        {at: 13.2, who: 'jo', pose: 'thumbsUp', face: 'smug'},
      ],
      stamps: [{at: 13.2, until: 18.0, text: L('-$225 IN 10 MIN', '-225 € EN 10 MIN', '-225 € EN 10 MIN'), size: 84, shake: true}],
      captions: [{at: 13.4, len: 6.6, hl: C.red, text: L('Emotional spending: {$225} in 10 minutes.', 'Dépense « émotion » : {225 €} en 10 minutes.', 'Gasto «emocional»: {225 €} en 10 minutos.')}],
    },
    // ---------------------------------------------------------------- 11 pm: the flat (trio)
    {
      beats: 20,
      set: 'roomNight',
      cast: ['jo', 'max', 'sam'],
      label: L('11 PM', '23 H', '23:00'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'armsWide', max: 'crossArms', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'neutral', sam: 'neutral'},
      events: [
        {at: 1.0, who: 'max', facing: -1, say: L('How much?', 'Combien ?', '¿Cuánto?')},
        {at: 3.8, who: 'jo', pose: 'shrug', face: 'neutral', say: L(`…$${SPENT}.`, `… ${SPENT} €.`, `… ${SPENT} €.`)},
        {at: 6.8, who: 'sam', pose: 'shock', face: 'shock', act: 'pop'},
        {at: 8.2, who: 'max', pose: 'handUp', say: L('And your day, is it better?', 'Et ta journée, elle va mieux ?', '¿Y tu día, va mejor?')},
        {at: 13.4, who: 'jo', pose: 'sad', face: 'sad', act: 'nod', say: L('…No.', '… Non.', '… No.')},
      ],
    },
    // ---------------------------------------------------------------- the lesson
    {
      beats: 21.6,
      set: 'stage',
      cast: ['max'],
      pattern: 'grid',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('EMOTIONAL SPENDING', 'LA DÉPENSE ÉMOTION', 'EL GASTO EMOCIONAL'),
      subtitle: L('ONE BAD DAY', '1 JOURNÉE POURRIE', '1 DÍA HORRIBLE'),
      cards: [
        {at: 1, who: 'jo', text: L('Buys to feel better, in one day', 'Achète pour aller mieux, en un jour', 'Compra para sentirse mejor, en un día'), result: L(`-$${SPENT}`, `-${SPENT} €`, `-${SPENT} €`), good: false},
        {at: 4.2, who: 'max', text: L('Planned fun budget, every month', 'Budget plaisir prévu, chaque mois', 'Presupuesto de ocio, cada mes'), result: L('$100', '100 €', '100 €'), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 4.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 14.1, who: 'max', pose: 'fist', act: 'jump', amount: 0.35},
      ],
      captions: [
        {at: 7.6, len: 6, text: L('Buying doesn’t fix {a bad day}.', 'Acheter ne répare pas {une mauvaise journée}.', 'Comprar no arregla {un mal día}.')},
        {at: 14.1, len: 7.5, text: L('Bad day? {Wait until tomorrow} to buy.', 'Mauvaise journée ? {Attends demain} pour acheter.', '¿Mal día? {Espera a mañana} para comprar.')},
      ],
    },
    // ---------------------------------------------------------------- the next morning (kitchen)
    {
      beats: 16,
      set: 'kitchen',
      cast: ['jo', 'max'],
      wallets: 0,
      poses: {jo: 'phone', max: 'crossArms'},
      faces: {jo: 'sad', max: 'smug'},
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 1.0, who: 'max', say: L('So, what do you deserve today?', 'Et aujourd’hui, tu mérites quoi ?', '¿Y hoy qué te mereces?')},
        {at: 6.4, who: 'jo', hold: null, pose: 'shrug', face: 'tired', say: L('…Pasta.', '… Des pâtes.', '… Pasta.')},
        {at: 8.0, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
      ],
      freeze: {at: 12.6, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('The bill', 'L’addition', 'La cuenta'),
  cta: {
    question: L('Your worst “I deserve it”?', 'Ta pire dépense « je le mérite » ?', '¿Tu peor «me lo merezco»?'),
    prompt: L('Tell it in the comments!', 'Raconte-la en commentaire !', '¡Cuéntala en los comentarios!'),
  },
  disclaimer: L(
    'Simplified example, made-up prices.\nNot financial advice.',
    'Exemple simplifié, prix fictifs.\nPas un conseil financier.',
    'Ejemplo simplificado, precios ficticios.\nNo es consejo financiero.',
  ),
  post: {
    title: L(`$${SPENT} in one bad day`, `${SPENT} € en une journée pourrie`, `${SPENT} € en un día horrible`),
    caption: L(
      `Alarm missed, angry boss… and “I deserve it”: $${SPENT} in one day. Did his day get better? No. Your worst “I deserve it”? 👇`,
      `Réveil raté, patron furieux… et « je le mérite » : ${SPENT} € en une journée. Sa journée va mieux ? Non. Ta pire dépense « je le mérite » ? 👇`,
      `Despertador que no suena, jefe furioso… y «me lo merezco»: ${SPENT} € en un día. ¿Su día mejoró? No. ¿Tu peor «me lo merezco»? 👇`,
    ),
    hashtags: L(
      '#emotionalspending #money #budget #shopping #personalfinance #animation #budgetbattle',
      '#achatcompulsif #argent #budget #shopping #financespersonnelles #animation #budgetbattle',
      '#comprascompulsivas #dinero #presupuesto #compras #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms08 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
