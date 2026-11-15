import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #22 — « La prime de 1 000 € ». FORMAT : LA PRIME EN 3 TEMPS (avant, le jour même, 3 mois après).
// Ouverture à froid au bureau, le patron annonce la prime. Times in BEATS (112 BPM).
//   Jo  : dépense 1 000 € (450 + 400 + 150) avant le 25, la prime ne fait que boucher le trou. 300 - 1 000 + 1 000 = 300.
//   Sam : la laisse sur le compte courant ; en 3 mois, 850 € partent en restos, achats en ligne, sorties.
//         300 + 1 000 - 850 = 450.
//   Max : la partage le jour même : 50 % fonds d'urgence (500), 30 % placement (300), 20 % plaisir (200, dépensés
//         sans culpabilité). 300 + 1 000 - 1 000 = 300 sur le compte courant.

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const BONUS = 1000;
const JO_BUYS = [450, 400, 150];
const SAM_LEAKS = [300, 350, 200];
const SAM_GONE = SAM_LEAKS.reduce((a, b) => a + b, 0); // 850
const SPLIT = [0.5, 0.3, 0.2].map((p) => Math.round(BONUS * p)); // 500 / 300 / 200
const fr = (v: number) => v.toLocaleString('fr-FR').replace(/\s/g, ' ');
const us = (v: number) => v.toLocaleString('en-US');
const es = (v: number) => v.toLocaleString('es-ES');
const DAY = L('DEC', 'DÉC.', 'DIC.');
const MONTH = L('MONTH', 'MOIS', 'MES');
const PARTS = [
  {label: L('EMERGENCY 50%', 'URGENCES 50 %', 'EMERGENCIAS 50 %'), color: C.green},
  {label: L('INVESTED 30%', 'PLACEMENT 30 %', 'INVERSIÓN 30 %'), color: C.blue},
  {label: L('FUN 20%', 'PLAISIR 20 %', 'CAPRICHOS 20 %'), color: C.pink},
];

export const spec: SeriesSpec = {
  id: 'ms22',
  n: 22,
  title: L('The $1,000 bonus', 'La prime de 1 000 €', 'La paga extra de 1 000 €'),
  start: {jo: 300, sam: 300, max: 300},
  expect: {jo: 300, sam: 300 + BONUS - SAM_GONE, max: 300},
  hook: {
    set: 'office',
    style: 'cold',
    poses: {jo: 'fist', max: 'thumbsUp', sam: 'handUp'},
    faces: {jo: 'happy', max: 'happy', sam: 'happy'},
    line: L(`“A $${us(BONUS)} BONUS!”`, `« UNE PRIME DE ${fr(BONUS)} € ! »`, `«¡UNA PAGA EXTRA DE ${es(BONUS)} €!»`),
    label: L('DECEMBER 1ST', '1ER DÉCEMBRE', '1 DE DICIEMBRE'),
    question: L('Where will it be {in 3 months}?', 'Où sera la prime {dans 3 mois} ?', '¿Dónde estará {en 3 meses}?'),
  },
  scenes: [
    // ---------------------------------------------------------------- the announcement (office, trio + boss)
    {
      beats: 20,
      set: 'office',
      cast: ['jo', 'max', 'sam'],
      label: L('DECEMBER 1ST', '1ER DÉCEMBRE', '1 DE DICIEMBRE'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'relaxed', max: 'relaxed', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'happy', sam: 'happy'},
      guest: {in: 0.2, out: 6.0},
      events: [
        {at: 0.6, who: 'guest', pose: 'handUp', face: 'happy', say: L(`$${us(BONUS)} each, paid on the 25th!`, `${fr(BONUS)} € chacun, versés le 25 !`, `${es(BONUS)} € cada uno, el día 25!`)},
        {at: 5.0, who: 'jo', pose: 'fist', face: 'happy', act: 'jump', amount: 0.5, say: L('I already know what to buy!', 'Je sais déjà quoi acheter !', '¡Ya sé qué comprar!')},
        {at: 9.8, who: 'sam', say: L('I’ll keep it on my account.', 'Moi, je la laisse sur mon compte.', 'Yo la dejo en mi cuenta.')},
        {at: 14.6, who: 'max', facing: -1, pose: 'handUp', face: 'smug', say: L('I’ll cut it in three.', 'Moi, je la coupe en trois.', 'Yo la parto en tres.')},
      ],
    },
    // ---------------------------------------------------------------- Jo: spent before it arrives (shop)
    {
      beats: 20,
      set: 'shop',
      cast: ['jo'],
      itemStyle: 'spree',
      day: 1,
      dayLabel: DAY,
      poses: {jo: 'fist'},
      faces: {jo: 'happy'},
      items: [
        {at: 2.4, icon: 'gamepad', label: L('Console', 'Console', 'Consola'), price: JO_BUYS[0], day: 2, side: 1},
        {at: 4.4, icon: 'plane', label: L('Weekend away', 'Week-end', 'Fin de semana'), price: JO_BUYS[1], day: 5, side: -1},
        {at: 6.4, icon: 'bag', label: L('Gifts', 'Cadeaux', 'Regalos'), price: JO_BUYS[2], day: 9, side: 1},
      ],
      endDay: {at: 9.6, n: 25},
      events: [
        {at: 0.2, who: 'jo', act: 'dance', actLen: 2, say: L('Advance on the bonus!', 'Avance sur la prime !', '¡Adelanto de la paga!')},
        {at: 10.0, who: 'jo', money: BONUS, pose: 'armsWide', face: 'happy', act: 'jump', amount: 0.4},
        {at: 13.4, who: 'jo', pose: 'shrug', face: 'neutral', say: L('…It just filled the hole.', '… Elle a juste bouché le trou.', '… Solo tapó el agujero.')},
      ],
      captions: [{at: 13.8, len: 6, hl: C.red, text: L('Bonus {spent before it arrived}.', 'Prime {dépensée avant d’arriver}.', 'Paga {gastada antes de llegar}.')}],
    },
    // ---------------------------------------------------------------- Sam: left on the account (restaurant)
    {
      beats: 19,
      set: 'restaurant',
      cast: ['sam'],
      itemStyle: 'leak',
      day: 1,
      dayLabel: MONTH,
      poses: {sam: 'relaxed'},
      faces: {sam: 'happy'},
      items: [
        {at: 4.0, icon: 'pizza', label: L('Restaurants', 'Restos', 'Restaurantes'), price: SAM_LEAKS[0], day: 1, side: 1},
        {at: 5.8, icon: 'laptop', label: L('Online buys', 'Achats en ligne', 'Compras online'), price: SAM_LEAKS[1], day: 2, side: -1},
        {at: 7.6, icon: 'ticket', label: L('Nights out', 'Sorties', 'Salidas'), price: SAM_LEAKS[2], day: 3, side: 1},
      ],
      events: [
        {at: 0.2, who: 'sam', money: BONUS, say: L('It stays on my account.', 'Elle reste sur mon compte.', 'Se queda en mi cuenta.')},
        {at: 10.0, who: 'sam', pose: 'handsOnHead', face: 'shock', act: 'tremble', actLen: 1.4, say: L('Where did it go?!', 'Elle est passée où ?!', '¿¡Dónde se fue!?')},
        {at: 16.6, who: 'sam', pose: 'sad', face: 'sad', act: 'nod'},
      ],
      captions: [{at: 11.0, len: 7.4, hl: C.red, text: L(`No plan: {$${SAM_GONE}} evaporated in 3 months.`, `Sans plan : {${SAM_GONE} €} évaporés en 3 mois.`, `Sin plan: {${SAM_GONE} €} evaporados en 3 meses.`)}],
    },
    // ---------------------------------------------------------------- Max: three parts, the same day (bank)
    {
      beats: 19,
      set: 'bank',
      cast: ['max'],
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      jars: PARTS.map((p, k) => ({label: p.label, budget: SPLIT[k], start: 0, color: p.color, account: true})),
      transfers: SPLIT.map((a, k) => ({at: 3.0 + k * 1.6, jar: k, amount: a})),
      items: [{at: 9.6, icon: 'plane', label: L('Weekend, guilt-free', 'Week-end, sans culpabilité', 'Fin de semana, sin culpa'), price: SPLIT[2], side: 1, jar: 2}],
      events: [
        {at: 0.2, who: 'max', money: BONUS, say: L('The 25th: I split it right away.', 'Le 25, je partage tout de suite.', 'El 25 la reparto enseguida.')},
        {at: 5.0, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 9.6, who: 'max', pose: 'fist', face: 'happy', act: 'dance', actLen: 1.6, say: L('And my 20%, I enjoy it!', 'Et mes 20 %, j’en profite !', '¡Y mi 20 %, lo disfruto!')},
        {at: 16.0, who: 'max', pose: 'crossArms', face: 'smug', act: 'nod'},
      ],
    },
    // ---------------------------------------------------------------- the lesson: the bonus in 3 parts (stage)
    {
      beats: 28,
      set: 'stage',
      cast: ['max'],
      pattern: 'rings',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE BONUS IN 3 PARTS', 'LA PRIME EN 3 PARTS', 'LA PAGA EN 3 PARTES'),
      subtitle: L(`BONUS: $${us(BONUS)}`, `PRIME : ${fr(BONUS)} €`, `PAGA: ${es(BONUS)} €`),
      ring: {
        total: BONUS,
        segments: [
          {at: 1, pct: 50, label: L('DEBTS / EMERGENCY', 'DETTES / URGENCES', 'DEUDAS / EMERGENCIAS'), amount: SPLIT[0], color: C.green, caption: L('', '', '')},
          {at: 4.6, pct: 30, label: L('SAVINGS', 'ÉPARGNE', 'AHORRO'), amount: SPLIT[1], color: C.blue, caption: L('', '', '')},
          {at: 8.2, pct: 20, label: L('FUN', 'PLAISIR', 'CAPRICHOS'), amount: SPLIT[2], color: C.pink, caption: L('', '', '')},
        ],
      },
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 4.6, who: 'max', pose: 'pointLow', facing: 1},
        {at: 8.2, who: 'max', pose: 'pointLow', facing: -1, face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', facing: 1, act: 'jump', amount: 0.5},
      ],
      captions: [
        {at: 12.6, len: 7.4, text: L('No debts: 50% to {emergencies}.', 'Sans dettes : 50 % en {urgences}.', 'Sin deudas: 50 % a {emergencias}.')},
        {at: 20.4, len: 7.4, text: L('Split it {the same day}.', 'Partage-la {le jour même}.', 'Repártela {el mismo día}.')},
      ],
    },
    // ---------------------------------------------------------------- the gag (office, next year)
    {
      beats: 17,
      set: 'office',
      cast: ['jo', 'max', 'sam'],
      label: L('ONE YEAR LATER', '1 AN PLUS TARD', '1 AÑO DESPUÉS'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'phone', max: 'relaxed', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'neutral', sam: 'neutral'},
      guest: {in: 0.2},
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 0.6, who: 'guest', pose: 'handUp', face: 'sad', say: L('No bonus this year, sorry.', 'Pas de prime cette année, désolé.', 'Este año no hay paga, lo siento.')},
        {at: 5.4, who: 'jo', hold: null, pose: 'shock', face: 'shock', act: 'tremble', actLen: 1.4, say: L('But I already spent it!', 'Mais je l’ai déjà dépensée !', '¡Pero ya me la gasté!')},
        {at: 10.4, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 10.4, who: 'sam', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 13.4, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('Groceries', 'Les courses', 'La compra'),
  cta: {
    question: L('Your next bonus: what do you do with it?', 'Ta prochaine prime, tu en fais quoi ?', 'Tu próxima paga extra: ¿qué haces con ella?'),
    prompt: L('Give your split in the comments!', 'Donne ton partage en commentaire !', '¡Comparte tu reparto en los comentarios!'),
  },
  disclaimer: L(
    'Made-up example: a $1,000 bonus.\nNot financial advice.',
    'Exemple fictif : une prime de 1 000 €.\nPas un conseil financier.',
    'Ejemplo ficticio: una paga de 1 000 €.\nNo es consejo financiero.',
  ),
  post: {
    title: L(`Same $${us(BONUS)} bonus, 3 months later`, `Même prime de ${fr(BONUS)} €, 3 mois plus tard`, `Misma paga de ${es(BONUS)} €, 3 meses después`),
    caption: L(
      `Jo spent his bonus before it arrived. Sam left it on his account: $${SAM_GONE} gone in 3 months. Max split it the same day: 50% emergency, 30% savings, 20% fun. What do you do with yours? 👇`,
      `Jo a dépensé sa prime avant qu’elle arrive. Sam l’a laissée sur son compte : ${SAM_GONE} € envolés en 3 mois. Max l’a partagée le jour même : 50 % urgences, 30 % épargne, 20 % plaisir. Toi, tu en fais quoi ? 👇`,
      `Jo se gastó la paga antes de que llegara. Sam la dejó en su cuenta: ${SAM_GONE} € volaron en 3 meses. Max la repartió el mismo día: 50 % emergencias, 30 % ahorro, 20 % caprichos. ¿Y tú qué haces con la tuya? 👇`,
    ),
    hashtags: L(
      '#bonus #savings #money #budget #personalfinance #animation #budgetbattle',
      '#prime #épargne #argent #budget #financespersonnelles #animation #budgetbattle',
      '#pagaextra #ahorro #dinero #presupuesto #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms22 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
