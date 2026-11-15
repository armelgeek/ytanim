import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #23 — « Les courses ». FORMAT : L'HEURE DES COURSES (chacun fait ses courses à un moment différent :
// Max le dimanche matin avec sa liste, Sam à la pause déjeuner, Jo à 19 h 30 le ventre vide). Ouverture : les trois
// avec le ticket de la semaine au-dessus de la tête, rembobinage au dimanche soir. Times in BEATS (112 BPM).
// Même semaine de repas pour les trois :
//   Max : menus + liste = 60 €/semaine.                                   300 - 60 = 240.
//   Sam : la même liste (60 €) + 35 € de « petits trucs » = 95 €.          300 - 95 = 205.
//   Jo  : courses 80 € + plats préparés 20 + snacks 25 + 6 ananas « en promo » 15 = 140 €. 300 - 140 = 160.
//   Par mois (× 4) : 240 / 380 / 560 ; Jo paie 320 € de plus que Max par mois, 3 840 € par an.

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const LIST = 60;
const SAM_EXTRAS = [5, 4, 7, 6, 8, 5];
const SAM_EXTRA = SAM_EXTRAS.reduce((a, b) => a + b, 0); // 35
const SAM_TOTAL = LIST + SAM_EXTRA; // 95
const JO_BUYS = [80, 20, 25, 15];
const JO_TOTAL = JO_BUYS.reduce((a, b) => a + b, 0); // 140
const WEEKS = 4;
const YEAR_GAP = (JO_TOTAL - LIST) * WEEKS * 12; // 3 840
const fr = (v: number) => v.toLocaleString('fr-FR').replace(/\s/g, ' ');
const us = (v: number) => v.toLocaleString('en-US');
const es = (v: number) => v.toLocaleString('es-ES');
const PER_MONTH = L('/month', '/mois', '/mes');
const withMonth = (v: number) => L(`$${us(v)}${PER_MONTH.en}`, `${fr(v)} €${PER_MONTH.fr}`, `${es(v)} €${PER_MONTH.es}`);

export const spec: SeriesSpec = {
  id: 'ms23',
  n: 23,
  title: L('Groceries', 'Les courses', 'La compra'),
  start: {jo: 300, sam: 300, max: 300},
  expect: {jo: 300 - JO_TOTAL, sam: 300 - SAM_TOTAL, max: 300 - LIST},
  hook: {
    set: 'supermarket',
    poses: {jo: 'armsWide', max: 'crossArms', sam: 'shrug'},
    faces: {jo: 'happy', max: 'smug', sam: 'neutral'},
    line: L('SAME MEALS ALL WEEK', 'MÊMES REPAS DE LA SEMAINE', 'MISMAS COMIDAS DE LA SEMANA'),
    label: L('THE RECEIPT:', 'LE TICKET :', 'EL TICKET:'),
    question: L('Why such a {gap}?', 'Pourquoi un tel {écart} ?', '¿Por qué tanta {diferencia}?'),
    rewind: L('SUNDAY EVENING', 'DIMANCHE SOIR', 'DOMINGO POR LA NOCHE'),
    tags: {
      jo: {label: L('Hungry', 'Le ventre vide', 'Con hambre'), amount: JO_TOTAL},
      sam: {label: L('“Little things”', '« Petits trucs »', '«Cositas»'), amount: SAM_TOTAL},
      max: {label: L('List + menus', 'Liste + menus', 'Lista + menús'), amount: LIST},
    },
  },
  scenes: [
    // ---------------------------------------------------------------- Sunday evening (flat, trio)
    {
      beats: 17,
      set: 'room',
      cast: ['jo', 'max', 'sam'],
      label: L('SUNDAY EVENING', 'DIMANCHE SOIR', 'DOMINGO POR LA NOCHE'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'relaxed', max: 'calc', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'neutral', sam: 'neutral'},
      events: [
        {at: 0, who: 'max', hold: 'calc', calc: '5 menus'},
        {at: 0.6, who: 'max', say: L('I’m planning the week’s meals.', 'Je fais les menus de la semaine.', 'Hago los menús de la semana.')},
        {at: 5.8, who: 'jo', pose: 'fist', face: 'happy', say: L('Me? I’ll see in the store!', 'Moi, je verrai sur place !', '¡Yo ya veré en la tienda!')},
        {at: 10.2, who: 'sam', pose: 'shrug', face: 'neutral', say: L('Just a few little things.', 'Moi, juste quelques petits trucs.', 'Yo, solo unas cositas.')},
        {at: 14.6, who: 'max', hold: null, pose: 'crossArms', face: 'smug', act: 'nod'},
      ],
    },
    // ---------------------------------------------------------------- Max: Sunday 10 am, with the list (kitchen)
    {
      beats: 16,
      set: 'kitchen',
      cast: ['max'],
      itemStyle: 'quick',
      poses: {max: 'phone'},
      faces: {max: 'happy'},
      items: [{at: 3.0, icon: 'bag', label: L('The week’s list', 'La liste de la semaine', 'La lista de la semana'), price: LIST, side: 1}],
      events: [
        {at: 0, who: 'max', hold: 'phone'},
        {at: 0.2, who: 'max', say: L('5 menus, 1 list. Done.', '5 menus, 1 liste. Fini.', '5 menús, 1 lista. Listo.')},
        {at: 5.0, who: 'max', hold: null, pose: 'thumbsUp', face: 'smug', act: 'nod'},
      ],
      stamps: [{at: 0.4, until: 4.8, text: L('SUNDAY 10 AM', 'DIMANCHE 10 H', 'DOMINGO 10:00'), x: 780, y: 470, size: 46, color: C.gold}],
      captions: [{at: 8.4, len: 7.4, hl: C.green, text: L('List made {after a meal}: nothing unplanned.', 'Liste faite {après le repas} : rien d’imprévu.', 'Lista hecha {después de comer}: nada imprevisto.')}],
    },
    // ---------------------------------------------------------------- Sam: lunch break, "little things" (shop)
    {
      beats: 18,
      set: 'shop',
      cast: ['sam'],
      itemStyle: 'leak',
      poses: {sam: 'relaxed'},
      faces: {sam: 'happy'},
      items: [
        {at: 1.8, icon: 'bag', label: L('The list', 'La liste', 'La lista'), price: LIST, side: 1},
        ...SAM_EXTRAS.map((p, k) => ({at: 4.0 + k * 1.0, icon: (['burger', 'coffee', 'book', 'coffee', 'burger', 'bag'] as const)[k], label: L('Little thing', 'Petit truc', 'Cosita'), price: p, side: (k % 2 ? -1 : 1) as 1 | -1})),
      ],
      events: [
        {at: 0.2, who: 'sam', say: L('Lunch break, quick shop.', 'Pause déj, courses express.', 'Pausa de comer, compra rápida.')},
        {at: 4.0, who: 'sam', pose: 'spendLow', face: 'happy'},
        {at: 10.6, who: 'sam', pose: 'shock', face: 'shock', act: 'pop', say: L(`$${SAM_TOTAL}?! I only took little things!`, `${SAM_TOTAL} € ?! J’ai pris que des petits trucs !`, `¿¡${SAM_TOTAL} €!? ¡Solo cogí cositas!`)},
      ],
      stamps: [{at: 4.0, until: 10.4, text: L('12:30 PM', '12 H 30', '12:30'), x: 780, y: 470, size: 46, color: C.gold}],
    },
    // ---------------------------------------------------------------- Jo: 7:30 pm, hungry (supermarket)
    {
      beats: 20,
      set: 'supermarket',
      cast: ['jo'],
      itemStyle: 'spree',
      poses: {jo: 'fist'},
      faces: {jo: 'happy'},
      items: [
        {at: 2.6, icon: 'bag', label: L('Groceries', 'Courses', 'Compra'), price: JO_BUYS[0], side: 1},
        {at: 4.2, icon: 'pizza', label: L('Ready meals', 'Plats préparés', 'Platos preparados'), price: JO_BUYS[1], side: -1},
        {at: 5.8, icon: 'burger', label: L('Snacks (hungry)', 'Snacks (j’ai faim)', 'Snacks (hambre)'), price: JO_BUYS[2], side: 1},
        {at: 7.4, icon: 'bag', label: L('6 pineapples “on sale”', '6 ananas « en promo »', '6 piñas «en oferta»'), price: JO_BUYS[3], side: -1},
      ],
      events: [
        {at: 0.2, who: 'jo', act: 'dance', actLen: 2, say: L('I’m starving… I want everything!', 'J’ai faim… tout me fait envie !', '¡Tengo hambre… quiero de todo!')},
        {at: 9.0, who: 'jo', pose: 'proud', face: 'smug', act: 'nod'},
        {at: 15.6, who: 'jo', pose: 'shrug', face: 'neutral'},
      ],
      stamps: [{at: 0.4, until: 8.6, text: L('7:30 PM · HUNGRY', '19 H 30 · LE VENTRE VIDE', '19:30 · CON HAMBRE'), x: 760, y: 470, size: 42, color: C.red}],
      captions: [{at: 9.6, len: 7.4, hl: C.red, text: L(`Hunger + deals: {$${JO_TOTAL}} instead of $${LIST}.`, `Faim + promos : {${JO_TOTAL} €} au lieu de ${LIST}.`, `Hambre + ofertas: {${JO_TOTAL} €} en vez de ${LIST}.`)}],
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
      title: L('GROCERIES', 'LES COURSES', 'LA COMPRA'),
      subtitle: L('SAME FRIDGE, PER MONTH', 'LE MÊME FRIGO, PAR MOIS', 'LA MISMA NEVERA, AL MES'),
      cards: [
        {at: 1, who: 'jo', text: L('Hungry + deals', 'Le ventre vide + promos', 'Con hambre + ofertas'), result: withMonth(JO_TOTAL * WEEKS), good: false},
        {at: 3.6, who: 'sam', text: L('List + little things', 'Liste + petits trucs', 'Lista + cositas'), result: withMonth(SAM_TOTAL * WEEKS), good: false},
        {at: 6.2, who: 'max', text: L('Menus + list, after a meal', 'Menus + liste, après le repas', 'Menús + lista, tras comer'), result: withMonth(LIST * WEEKS), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('JO PAYS EXTRA EACH YEAR', 'JO PAIE EN PLUS CHAQUE ANNÉE', 'JO PAGA DE MÁS CADA AÑO'), value: YEAR_GAP, suffix: L('', '', '')},
      captions: [
        {at: 12.6, len: 7.4, text: L('A deal on something {unplanned} is still spending.', 'Une promo sur un produit {pas prévu}, c’est une dépense.', 'Una oferta en algo {no previsto} sigue siendo un gasto.')},
        {at: 20.4, len: 7.4, text: L('Rule: {menus + list}, never on an empty stomach.', 'Règle : {menus + liste}, jamais le ventre vide.', 'Regla: {menús + lista}, nunca con hambre.')},
      ],
    },
    // ---------------------------------------------------------------- the gag (kitchen, the pineapples)
    {
      beats: 17,
      set: 'kitchen',
      cast: ['jo', 'max', 'sam'],
      wallets: false,
      poses: {jo: 'armsWide', max: 'relaxed', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'neutral', sam: 'neutral'},
      events: [
        {at: 0.6, who: 'jo', say: L('Who wants pineapple? I’ve got 6!', 'Qui veut de l’ananas ? J’en ai 6 !', '¿Quién quiere piña? ¡Tengo 6!')},
        {at: 6.0, who: 'max', facing: -1, pose: 'shrug', face: 'neutral', say: L('Why 6?', 'Pourquoi 6 ?', '¿Por qué 6?')},
        {at: 9.0, who: 'jo', pose: 'handUp', face: 'smug', say: L('They were on sale!', 'Ils étaient en promo !', '¡Estaban en oferta!')},
        {at: 12.6, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 12.6, who: 'sam', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 14.8, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('Bank fees', 'Les frais bancaires', 'Las comisiones bancarias'),
  cta: {
    question: L('Your weekly groceries: how much?', 'Tes courses de la semaine : combien ?', 'Tu compra semanal: ¿cuánto?'),
    prompt: L('Give your amount!', 'Donne ton montant !', '¡Dinos tu cifra!'),
  },
  disclaimer: L(
    'Made-up example and prices, 4 weeks a month.\nNot financial advice.',
    'Exemple et prix fictifs, 4 semaines par mois.\nPas un conseil financier.',
    'Ejemplo y precios ficticios, 4 semanas al mes.\nNo es consejo financiero.',
  ),
  post: {
    title: L(`Same meals: $${LIST} or $${JO_TOTAL} a week`, `Mêmes repas : ${LIST} € ou ${JO_TOTAL} € la semaine`, `Mismas comidas: ${LIST} € o ${JO_TOTAL} € a la semana`),
    caption: L(
      `Max: menus + list, $${LIST}. Sam: the same list + “little things”, $${SAM_TOTAL}. Jo: 7:30 pm, hungry, 6 pineapples “on sale”, $${JO_TOTAL}. That’s $${us(YEAR_GAP)} a year. Your weekly groceries? 👇`,
      `Max : menus + liste, ${LIST} €. Sam : la même liste + « petits trucs », ${SAM_TOTAL} €. Jo : 19 h 30, le ventre vide, 6 ananas « en promo », ${JO_TOTAL} €. Soit ${fr(YEAR_GAP)} € par an. Tes courses de la semaine ? 👇`,
      `Max: menús + lista, ${LIST} €. Sam: la misma lista + «cositas», ${SAM_TOTAL} €. Jo: 19:30, con hambre, 6 piñas «en oferta», ${JO_TOTAL} €. Son ${es(YEAR_GAP)} € al año. ¿Tu compra semanal? 👇`,
    ),
    hashtags: L(
      '#groceries #mealplanning #money #budget #personalfinance #animation #budgetbattle',
      '#courses #menudelasemaine #argent #budget #financespersonnelles #animation #budgetbattle',
      '#compra #menusemanal #dinero #presupuesto #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms23 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
