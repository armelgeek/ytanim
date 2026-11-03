import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #2 — « Black Friday ». FORMAT : LES 3 PIÈGES — chaque piège est une mini-histoire dans un lieu
// différent (magasin, bureau, chambre la nuit), puis la parade de Max et les 3 parades. Ouverture à froid au
// magasin (pas de rembobinage). Times in BEATS (112 BPM).
//   Jo : 340 - casque 99 (« -70 % », il était à 109 € : -9 % réel) - TV 150 (compte à rebours) = 91
//   Sam: 520 - coque 19 - câble 12 - mug 15 - chaussettes 9 = 465 (il voulait la coque : +36 € pour éviter 4,99 €)
//   Max: 610 - manteau 84 (prix suivi 120 €, -30 % réel) = 526

const L = (en: string, fr: string, es: string) => ({en, fr, es});

export const spec: SeriesSpec = {
  id: 'ms02',
  n: 2,
  title: L('Black Friday', 'Black Friday', 'Black Friday'),
  start: {jo: 340, sam: 520, max: 610},
  expect: {jo: 340 - 99 - 150, sam: 520 - 19 - 12 - 15 - 9, max: 610 - 84},
  hook: {
    set: 'shop',
    cast: ['jo'],
    style: 'cold',
    poses: {jo: 'armsWide'},
    faces: {jo: 'happy'},
    line: L('BLACK FRIDAY', 'BLACK FRIDAY', 'BLACK FRIDAY'),
    label: L('3 TRAPS TO AVOID', '3 PIÈGES À ÉVITER', '3 TRAMPAS QUE EVITAR'),
    question: L('Which one gets {you}?', 'Tu tombes dans {lequel} ?', '¿En cuál caes {tú}?'),
  },
  scenes: [
    // ---------------------------------------------------------------- trap 1: the fake crossed-out price (shop)
    {
      beats: 20,
      set: 'shop',
      cast: ['jo'],
      itemStyle: 'spree',
      poses: {jo: 'fist'},
      faces: {jo: 'happy'},
      items: [{at: 3.2, icon: 'headphones', label: L('Headphones -70%', 'Casque -70 %', 'Cascos -70 %'), price: 99, side: 1}],
      events: [
        {at: 0.4, who: 'jo', act: 'dance', actLen: 2, say: L('70% OFF?! Buying it!', '-70 % ?! J’achète !', '¿¡-70 %!? ¡Lo compro!')},
        {at: 6.4, who: 'max', enter: 'right', pose: 'crossArms', face: 'smug'},
        {at: 6.8, who: 'max', say: L('It was $109 last month.', 'Il était à 109 € le mois dernier.', 'Costaba 109 € el mes pasado.')},
        {at: 12.2, who: 'jo', pose: 'shock', face: 'shock', act: 'pop', facing: 1},
      ],
      stamps: [{at: 0, until: 3.2, text: L('TRAP #1: THE FAKE PRICE', 'PIÈGE N°1 : LE FAUX PRIX', 'TRAMPA 1: EL PRECIO FALSO'), y: 500, size: 60, rot: -5}],
      captions: [{at: 12.4, len: 7.6, hl: C.red, text: L('Real discount: {-9%}, not -70%.', 'Vraie remise : {-9 %}, pas -70 %.', 'Descuento real: {-9 %}, no -70 %.')}],
    },
    // ---------------------------------------------------------------- trap 2: free shipping (office)
    {
      beats: 22,
      set: 'office',
      cast: ['sam'],
      itemStyle: 'quick',
      poses: {sam: 'phone'},
      faces: {sam: 'neutral'},
      items: [
        {at: 4.0, icon: 'phone', label: L('Phone case', 'Coque', 'Funda'), price: 19, side: 1},
        {at: 5.4, icon: 'laptop', label: L('Cable', 'Câble', 'Cable'), price: 12, side: -1},
        {at: 6.8, icon: 'coffee', label: L('Mug', 'Mug', 'Taza'), price: 15, side: 1},
        {at: 8.2, icon: 'bag', label: L('Socks', 'Chaussettes', 'Calcetines'), price: 9, side: -1},
      ],
      events: [
        {at: 0, who: 'sam', hold: 'phone'},
        {at: 0.2, who: 'sam', say: L('Free shipping over $50…', 'Livraison offerte dès 50 €…', 'Envío gratis desde 50 €…')},
        {at: 3.8, who: 'sam', hold: null},
        {at: 10.2, who: 'sam', pose: 'fist', face: 'happy', act: 'jump', say: L('I saved $4.99!', 'J’ai économisé 4,99 € !', '¡Me ahorré 4,99 €!')},
        {at: 14.2, who: 'sam', pose: 'shrug', face: 'sad'},
      ],
      stamps: [{at: 0, until: 3.6, text: L('TRAP #2: FREE SHIPPING', 'PIÈGE N°2 : LA LIVRAISON OFFERTE', 'TRAMPA 2: EL ENVÍO GRATIS'), y: 500, size: 56, rot: 4}],
      captions: [{at: 14.2, len: 7.8, hl: C.red, text: L('To save {$4.99}, he spent {$36} more.', 'Pour économiser {4,99 €}, il a dépensé {36 €} de plus.', 'Para ahorrar {4,99 €}, gastó {36 €} más.')}],
    },
    // ---------------------------------------------------------------- trap 3: the countdown (bedroom, late night)
    {
      beats: 22,
      set: 'bedroom',
      cast: ['jo'],
      itemStyle: 'quick',
      poses: {jo: 'phone'},
      faces: {jo: 'tired'},
      items: [{at: 9.6, icon: 'tv', label: L('TV -50%', 'TV -50 %', 'Tele -50 %'), price: 150, side: 1}],
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 3.6, who: 'jo', pose: 'shock', face: 'shock', act: 'tremble', actLen: 3, sfx: 'notif'},
        {at: 7.8, who: 'jo', hold: null, say: L('Quick, quick, quick!', 'Vite, vite, vite !', '¡Rápido, rápido!')},
        {at: 11.6, who: 'jo', pose: 'fist', face: 'happy', say: L('Phew, just in time!', 'Ouf, juste à temps !', '¡Uf, justo a tiempo!')},
        {at: 15.4, who: 'jo', pose: 'shock', face: 'shock', act: 'pop'},
      ],
      stamps: [{at: 0, until: 3.4, text: L('TRAP #3: THE COUNTDOWN', 'PIÈGE N°3 : LE COMPTE À REBOURS', 'TRAMPA 3: LA CUENTA ATRÁS'), y: 500, size: 56, rot: -4}],
      notif: {at: 3.6, len: 4.6, app: L('SHOP', 'BOUTIQUE', 'TIENDA'), title: L('Flash sale: TV -50%', 'Offre flash : TV -50 %', 'Oferta flash: tele -50 %'), body: L('Ends in 10 minutes!', 'Se termine dans 10 minutes !', '¡Termina en 10 minutos!')},
      captions: [{at: 15.6, len: 6.4, hl: C.red, text: L('Next day: {same price}.', 'Le lendemain : {même prix}.', 'Al día siguiente: {mismo precio}.')}],
    },
    // ---------------------------------------------------------------- Max's parade: the list (street)
    {
      beats: 21,
      set: 'street',
      cast: ['max'],
      itemStyle: 'quick',
      poses: {max: 'relaxed'},
      items: [{at: 8.4, icon: 'coat', label: L('Coat (real -30%)', 'Manteau (-30 % réel)', 'Abrigo (-30 % real)'), price: 84, side: 1}],
      events: [
        {at: 0.2, who: 'max', pose: 'handUp', face: 'happy', say: L('Me? I have my list.', 'Moi, j’ai ma liste.', 'Yo tengo mi lista.')},
        {at: 3.0, who: 'max', pose: 'phone', hold: 'phone', face: 'smug'},
        {at: 8.0, who: 'max', hold: null},
        {at: 10.4, who: 'max', pose: 'thumbsUp', face: 'happy', say: L('Planned. Real saving: $36.', 'Prévu. Vraie économie : 36 €.', 'Previsto. Ahorro real: 36 €.')},
        {at: 15.6, who: 'max', pose: 'crossArms', face: 'smug', act: 'nod', say: L('The rest? I wait 24 hours.', 'Le reste ? J’attends 24 h.', '¿El resto? Espero 24 h.')},
      ],
      notif: {at: 3.0, len: 5.4, app: L('NOTES', 'NOTES', 'NOTAS'), title: L('Black Friday list (October)', 'Liste Black Friday (octobre)', 'Lista Black Friday (octubre)'), body: L('Winter coat, usual price: $120', 'Manteau d’hiver, prix suivi : 120 €', 'Abrigo de invierno, precio: 120 €')},
      stamps: [{at: 9.0, until: 14.4, text: L('REAL DEAL', 'VRAIE PROMO', 'CHOLLO REAL'), x: 790, y: 1265, size: 48, rot: -8, color: C.gold}],
    },
    // ---------------------------------------------------------------- the 3 counters
    {
      beats: 20,
      set: 'stage',
      cast: ['max'],
      pattern: 'grid',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE 3 COUNTERS', 'LES 3 PARADES', 'LOS 3 TRUCOS'),
      subtitle: L('BLACK FRIDAY', 'BLACK FRIDAY', 'BLACK FRIDAY'),
      cards: [
        {at: 1, who: 'jo', text: L('Check the old price, not the crossed-out one', 'Vérifie le prix d’avant, pas le prix barré', 'Mira el precio de antes, no el tachado'), result: L('-9%', '-9 %', '-9 %'), good: false},
        {at: 4.2, who: 'sam', text: L('Free shipping, count what you add', 'Livraison offerte, calcule ce que tu ajoutes', 'Envío gratis, cuenta lo que añades'), result: L('+$36', '+36 €', '+36 €'), good: false},
        {at: 7.4, who: 'jo', text: L('Countdown, wait 24 hours anyway', 'Compte à rebours, attends quand même 24 h', 'Cuenta atrás, espera 24 h igual'), result: L('$150', '150 €', '150 €'), good: false},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 7.4, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 13.0, who: 'max', pose: 'fist', act: 'jump', amount: 0.35},
      ],
      captions: [{at: 12.4, len: 7.6, text: L('A deal is only a deal if {it was planned}.', 'Une promo n’est une affaire que si {c’était prévu}.', 'Una oferta solo es un chollo si {estaba prevista}.')}],
    },
    // ---------------------------------------------------------------- punchline: Cyber Monday (flat)
    {
      beats: 16,
      set: 'room',
      cast: ['jo', 'max', 'sam'],
      label: L('3 DAYS LATER', '3 JOURS PLUS TARD', '3 DÍAS DESPUÉS'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'phone', max: 'crossArms', sam: 'relaxed'},
      faces: {jo: 'neutral', max: 'smug', sam: 'neutral'},
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 1.0, who: 'jo', pose: 'shock', face: 'happy', sfx: 'notif', say: L('CYBER MONDAY: 80% OFF!', 'CYBER MONDAY : -80 % !', '¡CYBER MONDAY: -80 %!')},
        {at: 5.0, who: 'jo', hold: null, pose: 'fist', act: 'jump', say: L('HERE WE GO AGAIN!', 'C’EST REPARTI !', '¡OTRA VEZ!')},
        {at: 8.6, who: 'sam', pose: 'handUp', face: 'happy', say: L('Wait for me!', 'Attends-moi !', '¡Espérame!')},
        {at: 10.4, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
      ],
      freeze: {at: 13.2, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('The surprise bill', 'La facture surprise', 'La factura sorpresa'),
  cta: {
    question: L('Which trap got you?', 'Tu tombes dans quel piège ?', '¿En qué trampa caes?'),
    prompt: L('Write 1, 2 or 3!', 'Écris 1, 2 ou 3 !', '¡Escribe 1, 2 o 3!'),
  },
  disclaimer: L(
    'Simplified example, made-up shops and prices.\nNot financial advice.',
    'Exemple simplifié, boutiques et prix fictifs.\nPas un conseil financier.',
    'Ejemplo simplificado, tiendas y precios ficticios.\nNo es consejo financiero.',
  ),
  post: {
    title: L('Black Friday: the 3 traps', 'Black Friday : les 3 pièges', 'Black Friday: las 3 trampas'),
    caption: L(
      '1. “70% off” headphones that were $109 last month. 2. $36 of extras to save $4.99 shipping. 3. A 10-minute countdown… same price the next day. Which trap got you? Write 1, 2 or 3 👇',
      '1. Un casque « -70 % » qui était à 109 € le mois d’avant. 2. 36 € d’achats en plus pour économiser 4,99 € de livraison. 3. Un compte à rebours de 10 minutes… même prix le lendemain. Tu tombes dans quel piège ? Écris 1, 2 ou 3 👇',
      '1. Cascos «-70 %» que costaban 109 € el mes anterior. 2. 36 € extra para ahorrar 4,99 € de envío. 3. Una cuenta atrás de 10 minutos… mismo precio al día siguiente. ¿En qué trampa caes? Escribe 1, 2 o 3 👇',
    ),
    hashtags: L(
      '#blackfriday #money #budget #shopping #personalfinance #animation #budgetbattle',
      '#blackfriday #argent #budget #promo #financespersonnelles #animation #budgetbattle',
      '#blackfriday #dinero #presupuesto #ofertas #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms02 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
