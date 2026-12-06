import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #28 — « Les petits plaisirs ». FORMAT : LA SEMAINE EN ACCÉLÉRÉ (chaque solo est une semaine du lundi au
// dimanche, le calendrier défile). Ouverture le dimanche soir dans le salon, le coût des plaisirs de la semaine
// au-dessus de chaque tête, rembobinage au lundi matin. Times in BEATS (112 BPM). Chacun a 300 € pour la semaine.
//   Jo  : tout par impulsion : baskets 70 + écouteurs 40 + livraison 25 + veste 55 + concert 30 + verres 20 = 240 -> 60.
//   Sam : refuse tout du lundi au vendredi, puis craque le samedi soir : manette 50 + colis 70 = 120 -> 180.
//   Max : enveloppe « plaisirs » de 60 € remplie à l'avance, 3 plaisirs prévus : ciné 12 + resto 30 + livre 18 = 60
//         -> 240, l'enveloppe est vide, zéro remords.

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const START = 300;
const JO = [70, 40, 25, 55, 30, 20];
const JO_TOTAL = JO.reduce((a, b) => a + b, 0); // 240
const SAM = [50, 70];
const SAM_TOTAL = SAM.reduce((a, b) => a + b, 0); // 120
const MAX = [12, 30, 18];
const MAX_TOTAL = MAX.reduce((a, b) => a + b, 0); // 60
const TREATS = L('TREATS', 'PLAISIRS', 'CAPRICHOS');

export const spec: SeriesSpec = {
  id: 'ms28',
  n: 28,
  title: L('Little treats', 'Les petits plaisirs', 'Los pequeños caprichos'),
  start: {jo: START, sam: START, max: START},
  expect: {jo: START - JO_TOTAL, sam: START - SAM_TOTAL, max: START - MAX_TOTAL},
  hook: {
    set: 'roomNight',
    beats: 10,
    line: L('SAME WEEK, SAME CRAVINGS', 'MÊME SEMAINE, MÊMES ENVIES', 'MISMA SEMANA, MISMOS ANTOJOS'),
    label: L('SUNDAY NIGHT', 'DIMANCHE SOIR', 'DOMINGO NOCHE'),
    question: L('Who {really} enjoyed their week?', 'Qui a {vraiment} profité de sa semaine ?', '¿Quién disfrutó {de verdad} su semana?'),
    rewind: L('MONDAY MORNING', 'LUNDI MATIN', 'LUNES POR LA MAÑANA'),
    tags: {
      jo: {label: L('Everything, now', 'Tout, tout de suite', 'Todo, ya'), amount: JO_TOTAL},
      sam: {label: L('Nothing… then all', 'Rien… puis tout', 'Nada… luego todo'), amount: SAM_TOTAL},
      max: {label: L('3 planned treats', '3 plaisirs prévus', '3 caprichos planeados'), amount: MAX_TOTAL},
    },
  },
  scenes: [
    // ---------------------------------------------------------------- Monday morning: three plans (cafe, trio)
    {
      beats: 17,
      set: 'cafe',
      cast: ['jo', 'max', 'sam'],
      label: L('MONDAY', 'LUNDI', 'LUNES'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'relaxed', max: 'relaxed', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'neutral', sam: 'neutral'},
      events: [
        {at: 0.6, who: 'jo', pose: 'fist', face: 'happy', say: L('This week, I treat myself!', 'Cette semaine, je me fais plaisir !', '¡Esta semana me doy caprichos!')},
        {at: 5.4, who: 'sam', pose: 'crossArms', face: 'neutral', say: L('Me? Zero treats. I’m saving.', 'Moi, zéro plaisir. J’économise.', 'Yo, cero caprichos. Ahorro.')},
        {at: 10.0, who: 'max', hold: 'phone', pose: 'phone', face: 'happy', say: L('Me: 3 treats. Planned.', 'Moi : 3 plaisirs. Prévus.', 'Yo: 3 caprichos. Planeados.')},
        {at: 14.4, who: 'max', hold: null, pose: 'thumbsUp', face: 'smug', act: 'nod'},
      ],
    },
    // ---------------------------------------------------------------- Jo: everything on impulse, Monday to Sunday (shop)
    {
      beats: 20,
      set: 'shop',
      cast: ['jo'],
      itemStyle: 'spree',
      day: 1,
      poses: {jo: 'fist'},
      faces: {jo: 'happy'},
      items: [
        {at: 2.4, icon: 'shoe', label: L('Sneakers', 'Baskets', 'Zapatillas'), price: JO[0], day: 1, side: 1},
        {at: 3.6, icon: 'headphones', label: L('Earbuds', 'Écouteurs', 'Auriculares'), price: JO[1], day: 2, side: -1},
        {at: 4.8, icon: 'burger', label: L('Delivery', 'Livraison', 'A domicilio'), price: JO[2], day: 3, side: 1},
        {at: 6.0, icon: 'coat', label: L('Jacket', 'Veste', 'Chaqueta'), price: JO[3], day: 5, side: -1},
        {at: 7.2, icon: 'ticket', label: L('Concert', 'Concert', 'Concierto'), price: JO[4], day: 6, side: 1},
        {at: 8.4, icon: 'beer', label: L('Drinks', 'Verres', 'Copas'), price: JO[5], day: 7, side: -1},
      ],
      endDay: {at: 9.6, n: 7},
      events: [
        {at: 0.2, who: 'jo', act: 'dance', actLen: 2, say: L('I want it? I buy it!', 'Envie ? J’achète !', '¿Lo quiero? ¡Lo compro!')},
        {at: 10.0, who: 'jo', pose: 'shrug', face: 'tired', say: L('Uh… what did I buy on Monday?', 'Euh… j’ai acheté quoi, lundi ?', 'Eh… ¿qué compré el lunes?')},
        {at: 15.4, who: 'jo', pose: 'sad', face: 'sad', act: 'nod'},
      ],
      captions: [{at: 14.6, len: 5.4, hl: C.red, text: L(`{$${JO_TOTAL}} of treats… already forgotten.`, `{${JO_TOTAL} €} de plaisirs… déjà oubliés.`, `{${JO_TOTAL} €} en caprichos… ya olvidados.`)}],
    },
    // ---------------------------------------------------------------- Sam: no to everything… then the Saturday-night binge (bedroom)
    {
      beats: 23,
      set: 'bedroom',
      night: true,
      cast: ['sam'],
      itemStyle: 'spree',
      day: 1,
      poses: {sam: 'crossArms'},
      faces: {sam: 'neutral'},
      items: [
        {at: 10.6, icon: 'gamepad', label: L('Controller', 'Manette', 'Mando'), price: SAM[0], day: 6, side: 1},
        {at: 11.8, icon: 'parcel', label: L('Parcel', 'Colis', 'Paquete'), price: SAM[1], day: 6, side: -1},
      ],
      endDay: {at: 13.6, n: 7},
      events: [
        {at: 0.2, who: 'sam', say: L('Movies? No, I’m saving.', 'Ciné ? Non, j’économise.', '¿Cine? No, ahorro.')},
        {at: 4.8, who: 'sam', day: 3, pose: 'tired', face: 'tired', say: L('Dinner? No… I’m saving.', 'Resto ? Non… j’économise.', '¿Cena? No… ahorro.')},
        {at: 9.4, who: 'sam', day: 6, hold: 'phone', pose: 'phone', face: 'angry'},
        {at: 14.0, who: 'sam', hold: null, pose: 'handsOnHead', face: 'shock', act: 'tremble', actLen: 1.4, say: L(`I cracked… $${SAM_TOTAL} in one go.`, `J’ai craqué… ${SAM_TOTAL} € d’un coup.`, `Me rendí… ${SAM_TOTAL} € de golpe.`)},
        {at: 18.6, who: 'sam', pose: 'sad', face: 'sad'},
      ],
      captions: [{at: 18.2, len: 4.8, hl: C.red, text: L('Zero treats → {a binge}.', 'Zéro plaisir → {craquage}.', 'Cero caprichos → {atracón}.')}],
    },
    // ---------------------------------------------------------------- Max: a treat envelope filled in advance (restaurant)
    {
      beats: 21,
      set: 'restaurant',
      cast: ['max'],
      itemStyle: 'quick',
      day: 1,
      poses: {max: 'relaxed'},
      faces: {max: 'happy'},
      jars: [{label: TREATS, budget: MAX_TOTAL, start: MAX_TOTAL, color: C.pink}],
      items: [
        {at: 3.6, icon: 'ticket', label: L('Movies', 'Ciné', 'Cine'), price: MAX[0], day: 5, jar: 0, side: 1},
        {at: 6.8, icon: 'pizza', label: L('Dinner out', 'Resto', 'Cena fuera'), price: MAX[1], day: 6, jar: 0, side: -1},
        {at: 10.0, icon: 'book', label: L('A book', 'Un livre', 'Un libro'), price: MAX[2], day: 7, jar: 0, side: 1},
      ],
      endDay: {at: 12.2, n: 7},
      events: [
        {at: 0.2, who: 'max', say: L(`$${MAX_TOTAL} for treats: planned!`, `${MAX_TOTAL} € de plaisirs : prévus !`, `${MAX_TOTAL} € de caprichos: ¡planeados!`)},
        {at: 12.6, who: 'max', pose: 'thumbsUp', face: 'happy', act: 'nod', say: L('All spent. Zero guilt.', 'Tout dépensé. Zéro remords.', 'Todo gastado. Cero culpa.')},
      ],
      captions: [{at: 15.8, len: 5.2, hl: C.green, text: L(`{$${MAX_TOTAL}} planned, {$${MAX_TOTAL}} enjoyed.`, `{${MAX_TOTAL} €} prévus, {${MAX_TOTAL} €} savourés.`, `{${MAX_TOTAL} €} planeados, {${MAX_TOTAL} €} gozados.`)}],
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
      title: L('THE FUN BUDGET', 'LE BUDGET PLAISIR', 'EL PRESUPUESTO DE CAPRICHOS'),
      subtitle: L('SAME CRAVINGS, 3 WAYS', 'MÊMES ENVIES, 3 FAÇONS', 'MISMOS ANTOJOS, 3 MANERAS'),
      cards: [
        {at: 1, who: 'jo', text: L('Everything, right now', 'Tout, tout de suite', 'Todo, ya mismo'), result: L(`$${JO_TOTAL}`, `${JO_TOTAL} €`, `${JO_TOTAL} €`), good: false},
        {at: 3.6, who: 'sam', text: L('Nothing, then a binge', 'Rien, puis craquage', 'Nada, luego atracón'), result: L(`$${SAM_TOTAL}`, `${SAM_TOTAL} €`, `${SAM_TOTAL} €`), good: false},
        {at: 6.2, who: 'max', text: L('3 treats, planned', '3 plaisirs, prévus', '3 caprichos, planeados'), result: L(`$${MAX_TOTAL}`, `${MAX_TOTAL} €`, `${MAX_TOTAL} €`), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 10.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      captions: [
        {at: 10.6, len: 7.0, text: L('Planned ahead = {zero guilt}.', 'Prévu à l’avance = {zéro culpabilité}.', 'Planeado = {cero culpa}.')},
        {at: 18.0, len: 7.6, text: L('Fun is {a line in your budget}.', 'Le plaisir, c’est {une ligne du budget}.', 'El capricho es {una línea del presupuesto}.')},
      ],
    },
    // ---------------------------------------------------------------- the gag: Jo plans too (flat)
    {
      beats: 19,
      set: 'room',
      cast: ['jo', 'max', 'sam'],
      label: L('NEXT MONDAY', 'LUNDI SUIVANT', 'EL LUNES SIGUIENTE'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'proud', max: 'relaxed', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'neutral', sam: 'neutral'},
      props: [
        {icon: 'shoe', x: 335, scale: 1.5, from: 11.0},
        {icon: 'shoe', x: 405, scale: 1.5, from: 11.5},
        {icon: 'shoe', x: 370, y: 1340, scale: 1.5, from: 12.0},
      ],
      events: [
        {at: 0.6, who: 'jo', say: L('OK: 3 planned treats for me too!', 'OK : 3 plaisirs prévus, moi aussi !', 'Vale: ¡yo también, 3 caprichos planeados!')},
        {at: 6.0, who: 'max', face: 'happy', say: L('Which ones?', 'Lesquels ?', '¿Cuáles?')},
        {at: 9.0, who: 'jo', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4, say: L('Sneakers, sneakers… and sneakers!', 'Baskets, baskets… et baskets !', 'Zapatillas, zapatillas… ¡y zapatillas!')},
        {at: 14.4, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 14.4, who: 'sam', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 16.6, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('The 6-month check-in', 'Le bilan à 6 mois', 'El balance de 6 meses'),
  cta: {
    question: L('What’s your little treat this week?', 'Ton petit plaisir de la semaine, c’est quoi ?', '¿Cuál es tu capricho de la semana?'),
    prompt: L('Tell us in the comments!', 'Dis-le en commentaire !', '¡Cuéntalo en comentarios!'),
  },
  disclaimer: L('Made-up example and prices.\nNot financial advice.', 'Exemple fictif, prix inventés.\nPas un conseil financier.', 'Ejemplo y precios ficticios.\nNo es consejo financiero.'),
  post: {
    title: L('Treat yourself without guilt: the 3-treat week', 'Se faire plaisir sans culpabiliser : la semaine à 3 plaisirs', 'Darte caprichos sin culpa: la semana de 3 caprichos'),
    caption: L(
      `Jo buys everything he wants: $${JO_TOTAL} in a week… and he has already forgotten half of it. Sam says no to everything, then cracks on Saturday night: $${SAM_TOTAL} in one go. Max plans 3 treats (movies, dinner, a book): $${MAX_TOTAL}, zero guilt. What’s your little treat this week? 👇`,
      `Jo achète tout ce qui lui fait envie : ${JO_TOTAL} € en une semaine… et il a déjà oublié la moitié. Sam se prive de tout, puis craque le samedi soir : ${SAM_TOTAL} € d’un coup. Max prévoit 3 plaisirs (ciné, resto, un livre) : ${MAX_TOTAL} €, zéro remords. Ton petit plaisir de la semaine, c’est quoi ? 👇`,
      `Jo compra todo lo que le apetece: ${JO_TOTAL} € en una semana… y ya ha olvidado la mitad. Sam se lo niega todo y el sábado por la noche cede: ${SAM_TOTAL} € de golpe. Max planea 3 caprichos (cine, cena, un libro): ${MAX_TOTAL} €, cero culpa. ¿Cuál es tu capricho de la semana? 👇`,
    ),
    hashtags: L(
      '#budgeting #treatyourself #moneytips #money #personalfinance #animation #budgetbattle',
      '#budget #plaisir #astucesargent #argent #financespersonnelles #animation #budgetbattle',
      '#presupuesto #caprichos #consejosdinero #dinero #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms28 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
