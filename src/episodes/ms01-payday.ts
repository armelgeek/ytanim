import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #1 — « Le jour de paie ». FORMAT : LE JOURNAL DE SAM — on vit le mois à travers le carnet de Sam :
// il ouvre le 18 avec 37 € (« Où sont passés mes 2 000 € ? »), rembobine au jour 1, regarde Jo flamber, fuit sans le voir,
// découvre les 3 pots de Max, puis la règle 50/30/20.
// All times are BEATS (112 BPM = 0.536 s). Money: 2 000 net, rent 650.
//   Jo  : 2000 - 650 - 1435 (8 buys)          = -85   (overdrawn on day 12)
//   Sam : 2000 - 650 - 1313 (9 small leaks)   = 37
//   Max : 2000 - 650 - 400 (savings) - 350 (needs) - 188 (wants) = 412   (+ 400 saved)

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const NEEDS = '#ff9a1f';
const WANTS = '#ff6fae';
const SAVE = C.green;

export const spec: SeriesSpec = {
  id: 'ms01',
  n: 1,
  title: L('Payday', 'Le jour de paie', 'El día de paga'),
  start: {jo: 0, sam: 0, max: 0},
  expect: {jo: -85, sam: 37, max: 412},
  hook: {
    set: 'bedroom',
    cast: ['sam'],
    poses: {sam: 'think'},
    faces: {sam: 'sad'},
    line: L('DEAR DIARY…', 'CHER JOURNAL…', 'QUERIDO DIARIO…'),
    label: L('DAY 18', 'JOUR 18', 'DÍA 18'),
    question: L('Where did my {$2,000} go?', 'Où sont passés mes {2 000 €} ?', '¿Dónde están mis {2.000 €}?'),
    rewind: L('DAY 1', 'JOUR 1', 'DÍA 1'),
  },
  scenes: [
    // ---------------------------------------------------------------- payday + rent
    {
      beats: 16.5,
      set: 'room',
      cast: ['jo', 'max', 'sam'],
      label: L('1ST OF THE MONTH', 'LE 1ER DU MOIS', 'DÍA 1 DEL MES'),
      poses: {jo: 'phone', max: 'phone', sam: 'phone'},
      faces: {jo: 'tired', max: 'neutral', sam: 'tired'},
      wallets: 0.6,
      guest: {in: 8.6, out: 12.4},
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 0, who: 'max', hold: 'phone'},
        {at: 0, who: 'sam', hold: 'phone'},
        {at: 0.6, who: 'jo', money: 2000, pose: 'shock', face: 'shock'},
        {at: 1.0, who: 'sam', money: 2000, pose: 'shock', face: 'shock'},
        {at: 1.4, who: 'max', money: 2000, pose: 'thumbsUp', face: 'smug', hold: null, act: 'nod'},
        {at: 1.8, who: 'jo', hold: null, pose: 'fist', face: 'happy', act: 'jump', say: L('PARTY TIME!', 'C’EST LA FÊTE !', '¡HOY HAY FIESTA!'), len: 2},
        {at: 3.6, who: 'sam', hold: null, pose: 'relaxed', face: 'happy', say: L('Phew… finally.', 'Ouf… enfin.', 'Uf… por fin.'), len: 1.8},
        {at: 3.8, who: 'jo', act: 'dance', actLen: 3.2, pose: 'armsWide', facing: -1},
        {at: 5.2, who: 'max', pose: 'calc', hold: 'calc', calc: '50/30/20', say: L('Me: 50/30/20.', 'Moi : 50/30/20.', 'Yo: 50/30/20.'), len: 2.2},
        {at: 7.4, who: 'jo', pose: 'shrug', face: 'neutral', facing: 1, say: L('The what?', 'La quoi ?', '¿La qué?'), len: 1.6},
        {at: 7.4, who: 'sam', pose: 'shrug', face: 'neutral', say: L('The what?', 'La quoi ?', '¿La qué?'), len: 1.6},
        {at: 7.4, who: 'max', hold: null, pose: 'crossArms', facing: -1},
        {at: 8.8, who: 'jo', pose: 'shock', face: 'shock'},
        {at: 8.8, who: 'sam', pose: 'shock', face: 'shock', facing: 1, x: 695, act: 'tremble'},
        {at: 8.8, who: 'max', pose: 'stand', face: 'neutral', facing: 1},
        {at: 9.8, who: 'guest', pose: 'proud', face: 'angry', say: L('RENT!', 'LE LOYER !', '¡EL ALQUILER!'), len: 2},
        {at: 10.6, who: 'jo', money: -650, pose: 'beg', face: 'sad', act: 'tremble'},
        {at: 11.0, who: 'jo', say: L('NOOO!', 'NOOON !', '¡NOOO!'), len: 1.6},
        {at: 11.0, who: 'sam', money: -650, pose: 'facepalm', face: 'sad'},
        {at: 11.4, who: 'max', money: -650, pose: 'thumbsUp', face: 'smug', act: 'nod'},
        {at: 11.8, who: 'guest', pose: 'thumbsUp', face: 'happy'},
        {at: 12.6, who: 'jo', pose: 'sad'},
        {at: 12.3, who: 'sam', pose: 'stand', facing: -1, x: 780},
        {at: 13.3, who: 'sam', pose: 'sad', face: 'sad'},
      ],
      captions: [{at: 11.8, len: 2.2, text: L('Rent: a {NEED}.', 'Le loyer : un {BESOIN}.', 'El alquiler: una {NECESIDAD}.')}],
      diary: [{at: 0.2, len: 6, who: 'sam', text: L('Day 1. Payday. Everyone is happy.', 'Jour 1. La paie tombe. Tout le monde est content.', 'Día 1. Llega el sueldo. Todos contentos.')}],
    },
    // ---------------------------------------------------------------- Jo: the spree
    {
      beats: 23.5,
      set: 'street',
      cast: ['jo'],
      itemStyle: 'spree',
      day: 1,
      poses: {jo: 'fist'},
      faces: {jo: 'happy'},
      items: [
        {at: 2, icon: 'shoe', label: L('Sneakers', 'Baskets', 'Zapatillas'), price: 140, side: 1, day: 2},
        {at: 4, icon: 'burger', label: L('Takeout x4', 'Livraisons x4', 'Delivery x4'), price: 96, side: -1, day: 3},
        {at: 5.8, icon: 'gamepad', label: L('Video game', 'Jeu vidéo', 'Videojuego'), price: 70, side: 1, day: 4},
        {at: 7.6, icon: 'beer', label: L('Night out', 'Soirée', 'Fiesta'), price: 120, side: -1, day: 5},
        {at: 9.2, icon: 'tv', label: L('4 subscriptions', '4 abonnements', '4 suscripciones'), price: 45, side: 1, day: 7},
        {at: 10.8, icon: 'bill', label: L('Groceries + bills', 'Courses + factures', 'Compra + facturas'), price: 350, side: -1, day: 8},
        {at: 12.4, icon: 'plane', label: L('Weekend trip', 'Week-end', 'Escapada'), price: 300, side: 1, day: 10},
        {at: 14, icon: 'phone', label: L('Gadget on sale', 'Gadget en promo', 'Gadget en oferta'), price: 314, side: -1, day: 12},
      ],
      events: [
        {at: 0, who: 'jo', act: 'dance', actLen: 1.8, say: L('Crazy month!', 'Mois de folie !', '¡Mes de locura!'), len: 1.8},
        {at: 2.4, who: 'jo', say: L('It’s an investment!', 'C’est un investissement !', '¡Es una inversión!'), len: 2.2},
        {at: 7.8, who: 'jo', act: 'dance', actLen: 1.4, say: L('Drinks on me!', 'Tournée générale !', '¡Ronda para todos!'), len: 1.8},
        {at: 12.4, who: 'jo', act: 'jump', amount: 0.8},
        {at: 14.8, who: 'jo', pose: 'shock', face: 'shock', act: 'tremble', actLen: 1.2, facing: 1},
        {at: 16, who: 'jo', pose: 'floor', face: 'sad', act: 'pop', sfx: 'trombone'},
      ],
      stamps: [
        {at: 3.4, until: 5.4, text: L('NOPE.', 'NON.', 'NO.'), x: 830, y: 470, size: 60, rot: 12, fill: false},
        {at: 14.8, text: L('OVERDRAWN', 'DÉCOUVERT', 'EN ROJO'), size: 100, shake: true, stop: true},
      ],
      captions: [
        {at: 10.8, len: 2.4, text: L('Oh right… he also needs to {eat}.', 'Ah oui… il faut aussi {manger}.', 'Ah, sí… también hay que {comer}.')},
      ],
      diary: [{at: 16.2, len: 4.8, who: 'sam', text: L('Day 12. Jo is overdrawn. Me? I’m fine… I think.', 'Jour 12. Jo est à découvert. Moi, ça va… je crois.', 'Día 12. Jo está en números rojos. Yo bien… creo.')}],
    },
    // ---------------------------------------------------------------- Sam: the small leaks
    {
      beats: 22,
      set: 'supermarket',
      cast: ['sam'],
      itemStyle: 'leak',
      day: 2,
      poses: {sam: 'crossArms'},
      items: [
        {at: 2.4, icon: 'bag', label: L('Groceries', 'Courses', 'Compra'), price: 260, day: 3},
        {at: 3.5, icon: 'bill', label: L('Bills', 'Factures', 'Facturas'), price: 160, day: 4},
        {at: 4.6, icon: 'car', label: L('Uber', 'Uber', 'Uber'), price: 65, day: 6},
        {at: 5.7, icon: 'pizza', label: L('Restaurant', 'Resto', 'Restaurante'), price: 120, day: 7},
        {at: 6.8, icon: 'burger', label: L('Takeout', 'Livraisons', 'Delivery'), price: 140, day: 9},
        {at: 7.9, icon: 'coffee', label: L('Coffees', 'Cafés', 'Cafés'), price: 140, day: 11},
        {at: 9.0, icon: 'tv', label: L('Subscriptions', 'Abonnements', 'Suscripciones'), price: 48, day: 13},
        {at: 10.1, icon: 'laptop', label: L('Online buys', 'Achats web', 'Compras web'), price: 320, day: 15},
        {at: 11.2, icon: 'ticket', label: L('Movies', 'Ciné', 'Cine'), price: 60, day: 18},
      ],
      events: [
        {at: 0.2, who: 'sam', say: L('Me? I’m careful.', 'Moi, je fais attention.', 'Yo tengo cuidado.'), len: 2.4, act: 'nod'},
        {at: 2.6, who: 'sam', pose: 'relaxed', face: 'smug'},
        {at: 5, who: 'sam', pose: 'phone', face: 'neutral', hold: 'phone'},
        {at: 8, who: 'sam', pose: 'relaxed', face: 'happy', hold: null, act: 'nod', actLen: 2.5},
        {at: 12, who: 'sam', pose: 'handsOnHead', face: 'shock', act: 'tremble', say: L('BUT I BOUGHT NOTHING!', 'MAIS J’AI RIEN ACHETÉ !', '¡PERO SI NO COMPRÉ NADA!'), len: 2.6},
        {at: 14.6, who: 'sam', pose: 'shrug', face: 'sad'},
      ],
      receipt: {at: 16.2, title: L('THIS MONTH', 'TICKET DU MOIS', 'TICKET DEL MES')},
      question: {at: 14.6, who: 'sam'},
      diary: [{at: 14.6, len: 7, who: 'sam', text: L('Day 18. $1,313 of “small” stuff. How?!', 'Jour 18. 1 313 € de « petits » trucs. Comment ?!', 'Día 18. 1.313 € en «cositas». ¿¡Cómo!?')}],
    },
    // ---------------------------------------------------------------- Max: 3 jars on payday
    {
      beats: 22.5,
      set: 'kitchen',
      cast: ['max'],
      itemStyle: 'quick',
      day: 1,
      poses: {max: 'relaxed'},
      jars: [
        {label: L('NEEDS 50%', 'BESOINS 50 %', 'NECESIDADES 50 %'), budget: 1000, start: 350, color: NEEDS},
        {label: L('WANTS 30%', 'ENVIES 30 %', 'CAPRICHOS 30 %'), budget: 600, start: 600, color: WANTS},
        {label: L('SAVINGS 20%', 'ÉPARGNE 20 %', 'AHORRO 20 %'), budget: 400, start: 0, color: SAVE},
      ],
      transfers: [{at: 2.6, jar: 2, amount: 400}],
      items: [
        {at: 4.4, jar: 0, side: -1, icon: 'bag', label: L('Groceries', 'Courses', 'Compra'), price: 200, day: 3},
        {at: 5.7, jar: 0, side: 1, icon: 'car', label: L('Transport', 'Transport', 'Transporte'), price: 75, day: 5},
        {at: 7.0, jar: 0, side: -1, icon: 'bill', label: L('Bills', 'Factures', 'Facturas'), price: 75, day: 8},
        {at: 9.8, jar: 1, side: 1, icon: 'pizza', label: L('Pizza', 'Pizza', 'Pizza'), price: 25, day: 9},
        {at: 11.1, jar: 1, side: -1, icon: 'ticket', label: L('Movies', 'Ciné', 'Cine'), price: 18, day: 11},
        {at: 12.4, jar: 1, side: 1, icon: 'beer', label: L('Night out', 'Sortie', 'Salida'), price: 45, day: 14},
        {at: 13.7, jar: 1, side: -1, icon: 'shoe', label: L('Clothes', 'Vêtements', 'Ropa'), price: 100, day: 16},
      ],
      events: [
        {at: 0.2, who: 'max', say: L('Payday: 3 jars.', 'Jour de paie : 3 pots.', 'Día de paga: 3 botes.'), len: 2.2},
        {at: 0.6, who: 'max', pose: 'handUp', face: 'happy'},
        {at: 2.6, who: 'max', pose: 'pointUp', face: 'smug', facing: 1},
        {at: 3.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 8.0, who: 'max', pose: 'handUp', face: 'happy', say: L('The rest? I enjoy it!', 'Et le reste ? Je me fais plaisir !', '¿Y el resto? ¡A disfrutar!'), len: 2.6},
        {at: 12.5, who: 'max', act: 'dance', actLen: 1},
        {at: 15.4, who: 'max', pose: 'proud', face: 'smug', say: L('No guilt: it’s planned.', 'Sans culpabilité : c’est prévu.', 'Sin culpa: está previsto.'), len: 2.6},
        {at: 18.4, who: 'sam', enter: 'left', pose: 'shock', face: 'shock'},
        {at: 18.6, who: 'sam', say: L('How do you do it?!', 'Tu fais comment ?!', '¿¡Cómo lo haces!?'), len: 2.6},
        {at: 19.0, who: 'max', pose: 'crossArms', face: 'wink', facing: -1},
      ],
      endDay: {at: 15.6, n: 18},
      diary: [{at: 0.2, len: 5.6, who: 'sam', text: L('Max? He made 3 jars on day 1.', 'Max, lui, a fait 3 pots dès le jour 1.', 'Max hizo 3 botes el día 1.')}],
      stamps: [{at: 3.2, until: 5.6, text: L('FIRST!', 'EN PREMIER !', '¡PRIMERO!'), x: 770, y: 470, size: 44, rot: -14, color: C.gold}],
    },
    // ---------------------------------------------------------------- the lesson: 50/30/20
    {
      beats: 20,
      set: 'stage',
      cast: ['max'],
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      wallets: false,
      title: L('THE 50/30/20 RULE', 'LA RÈGLE 50/30/20', 'LA REGLA 50/30/20'),
      subtitle: L('SALARY: $2,000', 'SALAIRE : 2 000 €', 'SUELDO: 2.000 €'),
      ring: {
        total: 2000,
        segments: [
          {at: 1, pct: 50, label: L('NEEDS', 'BESOINS', 'NECESIDADES'), amount: 1000, color: NEEDS, caption: L('', '', '')},
          {at: 6.8, pct: 30, label: L('WANTS', 'ENVIES', 'CAPRICHOS'), amount: 600, color: WANTS, caption: L('', '', '')},
          {at: 12.6, pct: 20, label: L('SAVINGS', 'ÉPARGNE', 'AHORRO'), amount: 400, color: SAVE, caption: L('', '', '')},
        ],
      },
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.8, who: 'max', pose: 'pointLow', facing: 1},
        {at: 12.6, who: 'max', pose: 'pointLow', facing: -1, face: 'happy'},
        {at: 17.6, who: 'max', pose: 'fist', facing: 1, act: 'jump', amount: 0.6, sfx: 'ding'},
      ],
      captions: [
        {at: 1.2, len: 5.6, text: L('Rent, groceries, transport, bills.', 'Loyer, courses, transport, factures.', 'Alquiler, compra, transporte, facturas.')},
        {at: 7.0, len: 5.6, text: L('Going out, food, shopping, fun.', 'Sorties, resto, shopping, loisirs.', 'Salidas, restaurantes, compras, ocio.')},
        {at: 12.8, len: 7.2, text: L('Savings, investing, emergencies.', 'Épargne, placements, urgences.', 'Ahorro, inversión, emergencias.')},
      ],
    },
    // ---------------------------------------------------------------- pay yourself first
    {
      beats: 18,
      set: 'stage',
      cast: ['sam', 'max'],
      color: 'max',
      split: 'sam',
      pattern: 'grid',
      wallets: false,
      poses: {sam: 'shrug', max: 'crossArms'},
      faces: {sam: 'angry', max: 'smug'},
      events: [
        {at: 0.2, who: 'sam', say: L('I never have anything left!', 'Il me reste jamais rien !', '¡Nunca me sobra nada!'), len: 2.4},
        {at: 2.6, who: 'max', say: L('Of course.', 'Normal.', 'Normal.'), len: 1.6, act: 'nod'},
        {at: 3.4, who: 'sam', pose: 'think', face: 'neutral'},
        {at: 5.0, who: 'max', pose: 'pointUp'},
        {at: 6.8, who: 'sam', pose: 'shock', face: 'shock', act: 'pop'},
        {at: 6.8, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 9.4, who: 'max', pose: 'phone', hold: 'phone', face: 'smug'},
        {at: 9.4, who: 'sam', pose: 'think', face: 'neutral'},
        {at: 14.2, who: 'max', pose: 'fist', hold: null, face: 'happy', act: 'jump', amount: 0.7},
        {at: 14.2, who: 'sam', pose: 'handsOnHead', face: 'shock', act: 'tremble'},
      ],
      cards: [
        {at: 3.4, who: 'sam', text: L('Spends first, saves what’s left', 'Dépense d’abord, épargne ce qui reste', 'Gasta primero, ahorra lo que sobra'), result: L('= $0', '= 0 €', '= 0 €'), good: false},
        {at: 5.0, who: 'max', text: L('Saves first, spends what’s left', 'Épargne d’abord, dépense ce qui reste', 'Ahorra primero, gasta lo que sobra'), result: L('= $400', '= 400 €', '= 400 €'), good: true},
      ],
      stamps: [{at: 6.8, until: 9.4, text: L('SAVE FIRST', 'ÉPARGNE EN PREMIER', 'AHORRA PRIMERO'), x: 500, y: 720, size: 66, rot: -6, color: C.gold}],
      notif: {at: 9.4, len: 4.6, app: L('BANK', 'BANQUE', 'BANCO'), title: L('Automatic transfer', 'Virement automatique', 'Transferencia automática'), body: L('Every 1st: $400 → Savings', 'Chaque 1er : 400 € → Épargne', 'Cada día 1: 400 € → Ahorro')},
      captions: [{at: 9.6, len: 3.2, text: L('Set it up {once}. Then forget it.', 'Programme-le {une fois}. Et oublie.', 'Prográmalo {una vez}. Y olvídate.')}],
      reveal: {at: 14.2, label: L('$400/MONTH', '400 €/MOIS', '400 €/MES'), value: 4800, suffix: L('/YEAR', '/AN', '/AÑO')},
    },
    // ---------------------------------------------------------------- punchline (day 18)
    {
      beats: 13,
      set: 'roomNight',
      cast: ['jo', 'max', 'sam'],
      label: L('THE 18TH', 'LE 18 DU MOIS', 'EL DÍA 18'),
      labelColor: C.gold,
      poses: {jo: 'sad', max: 'crossArms', sam: 'sad'},
      faces: {jo: 'sad', max: 'smug', sam: 'sad'},
      events: [
        {at: 0, who: 'max', facing: -1},
        {at: 0.3, who: 'jo', x: 240},
        {at: 1.3, who: 'jo', pose: 'beg', face: 'sad', say: L('Max… can I borrow $20?', 'Max… tu me prêtes 20 € ?', 'Max… ¿me prestas 20 €?'), len: 2.6},
        {at: 3.9, who: 'sam', pose: 'handUp', face: 'happy', say: L('Me too…', 'Moi aussi…', 'Yo también…'), len: 2},
        {at: 5.8, who: 'max', pose: 'calc', hold: 'calc', calc: '21%', facing: 1},
        {at: 6.4, who: 'max', say: L('Sure. 21% interest.', 'OK. Taux : 21 %.', 'Vale. Interés: 21 %.'), len: 2.6},
        {at: 7.4, who: 'jo', pose: 'shock', face: 'shock', sting: true},
        {at: 7.4, who: 'sam', pose: 'handsOnHead', face: 'shock', act: 'tremble'},
        {at: 8.4, who: 'jo', pose: 'floor', act: 'pop'},
        {at: 8.6, who: 'max', hold: null, pose: 'crossArms', face: 'wink'},
      ],
      diary: [{at: 0.2, len: 6.4, who: 'sam', text: L('Day 18. Next month: 50/30/20. I promise.', 'Jour 18. Le mois prochain : 50/30/20. Promis.', 'Día 18. El mes que viene: 50/30/20. Prometido.')}],
      freeze: {at: 9.6, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('BLACK FRIDAY', 'BLACK FRIDAY', 'BLACK FRIDAY'),
  disclaimer: L(
    'Simplified example: $2,000 net, $650 rent.\nNot financial advice.',
    'Exemple simplifié : 2 000 € net, loyer 650 €.\nPas un conseil financier.',
    'Ejemplo simplificado: 2.000 € netos, alquiler 650 €.\nNo es consejo financiero.',
  ),
  post: {
    title: L('Same salary. Only one still has money on the 18th.', 'Même salaire. Un seul a encore de l’argent le 18.', 'Mismo sueldo. Solo uno tiene dinero el día 18.'),
    caption: L(
      'Jo, Sam and Max earn exactly the same. On the 18th: -$85, $37, $412. The difference? 50/30/20 and saving FIRST. Which one are you? Comment your color 👇',
      'Jo, Sam et Max gagnent exactement pareil. Le 18 : -85 €, 37 €, 412 €. La différence ? 50/30/20 et l’épargne EN PREMIER. Tu es lequel ? Commente ta couleur 👇',
      'Jo, Sam y Max ganan exactamente lo mismo. El día 18: -85 €, 37 €, 412 €. ¿La diferencia? 50/30/20 y ahorrar PRIMERO. ¿Cuál eres tú? Comenta tu color 👇',
    ),
    hashtags: L(
      '#money #budget #503020 #personalfinance #savings #animation #budgetbattle',
      '#argent #budget #503020 #financespersonnelles #épargne #animation #budgetbattle',
      '#dinero #presupuesto #503020 #finanzaspersonales #ahorro #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms01 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
