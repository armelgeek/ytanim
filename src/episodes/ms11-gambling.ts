import {fvMonthly} from '../lib/finance';
import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #11 — « Les jeux d'argent ». FORMAT : MATCH COMMENTÉ « JO contre LA MAISON » (coup d'envoi, but,
// prolongations, carton rouge, score final). Sam joue au Loto « pour rêver ». Times in BEATS (112 BPM).
// Chiffres :
//   Jo  : 400 ; paris 20 (perdu) + 20 (gagné, rapporte 30) + 20 (perdu) + 100 (« se refaire », perdu) -> 400 - 160 + 30 = 270
//   Sam : 300 ; 2 grilles par semaine à 2 € (prix d'exemple) -> 16 €/mois -> 284
//   Max : 300 (ne joue pas ; 100 €/mois placés hors compte)
//   Loto 5 numéros sur 49 + 1 sur 10 : C(49,5) × 10 = 19 068 840 combinaisons.
//   À 2 grilles par semaine : 19 068 840 / 104 = ~183 354 ans en moyenne.
//   Paris : avec un taux de retour de 85 % (hypothèse), 20 €/semaine = 1 040 €/an misés -> perte moyenne 156 €/an.
//   100 €/mois placés 10 ans à 5 %/an = fvMonthly(100, 5 %, 120).

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const fr = (v: number) => v.toLocaleString('fr-FR').replace(/\s/g, ' ');
const amt = (v: number) => L(`$${v.toLocaleString('en-US')}`, `${fr(v)} €`, `${v.toLocaleString('es-ES')} €`);
const comb = (n: number, k: number) => {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
};
const ODDS = comb(49, 5) * 10; // 19 068 840
const YEARS = Math.round(ODDS / (2 * 52)); // 183 354
const BET_LOSS = Math.round(20 * 52 * (1 - 0.85)); // 156
const MAX_10Y = Math.round(fvMonthly(100, 0.05, 120)); // 15 528
const WEEK = L('WEEK', 'SEMAINE', 'SEMANA');

export const spec: SeriesSpec = {
  id: 'ms11',
  n: 11,
  title: L('Gambling', 'Les jeux d’argent', 'Los juegos de azar'),
  start: {jo: 400, sam: 300, max: 300},
  expect: {jo: 400 - 160 + 30, sam: 300 - 16, max: 300},
  hook: {
    set: 'roomNight',
    cast: ['jo'],
    poses: {jo: 'kneel'},
    faces: {jo: 'sad'},
    line: L('JO vs THE HOUSE', 'JO contre LA MAISON', 'JO contra LA CASA'),
    label: L('FINAL SCORE: -$130', 'SCORE FINAL : -130 €', 'RESULTADO FINAL: -130 €'),
    question: L('Who {always} wins?', 'Qui gagne {toujours} ?', '¿Quién gana {siempre}?'),
    rewind: L('KICK-OFF', 'COUP D’ENVOI', 'SAQUE INICIAL'),
  },
  scenes: [
    // ---------------------------------------------------------------- kick-off: the commentators (flat, trio)
    {
      beats: 20,
      set: 'room',
      cast: ['jo', 'max', 'sam'],
      label: L('KICK-OFF', 'COUP D’ENVOI', 'SAQUE INICIAL'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'phone', max: 'crossArms', sam: 'handUp'},
      faces: {jo: 'happy', max: 'smug', sam: 'happy'},
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 0.8, who: 'sam', act: 'jump', amount: 0.5, say: L('And Jo walks onto the pitch!', 'Et Jo entre sur le terrain !', '¡Y Jo salta al campo!')},
        {at: 5.0, who: 'jo', pose: 'fist', face: 'happy', say: L('$20 on the match!', '20 € sur le match !', '¡20 € al partido!')},
        {at: 8.8, who: 'max', pose: 'handUp', facing: -1, say: L('Facing him: the house.', 'Face à lui : la maison.', 'Frente a él: la casa.')},
        {at: 12.8, who: 'max', act: 'nod', say: L('It never loses. On average.', 'Elle ne perd jamais. En moyenne.', 'Nunca pierde. De media.')},
        {at: 17.2, who: 'jo', pose: 'shrug', face: 'smug'},
      ],
    },
    // ---------------------------------------------------------------- weeks 1-2: the goal (bedroom)
    {
      beats: 20,
      set: 'bedroom',
      cast: ['jo'],
      itemStyle: 'quick',
      day: 1,
      dayLabel: WEEK,
      poses: {jo: 'phone'},
      faces: {jo: 'happy'},
      items: [
        {at: 1.6, icon: 'phone', label: L('Bet #1: lost', 'Pari 1 : perdu', 'Apuesta 1: perdida'), price: 20, side: 1, day: 1},
        {at: 5.4, icon: 'phone', label: L('Bet #2', 'Pari 2', 'Apuesta 2'), price: 20, side: -1, day: 2},
      ],
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 2.8, who: 'jo', pose: 'sad', face: 'sad'},
        {at: 7.6, who: 'jo', money: 30, hold: null, pose: 'fist', face: 'happy', act: 'jump', sfx: 'ding', say: L('I WON $30!', 'J’AI GAGNÉ 30 € !', '¡GANÉ 30 €!')},
        {at: 11.4, who: 'jo', act: 'dance', actLen: 2, say: L('I’m too good!', 'Je suis trop fort !', '¡Soy demasiado bueno!')},
      ],
      stamps: [{at: 7.6, until: 11.2, text: L('GOAL!', 'BUT !', '¡GOL!'), y: 470, size: 90, rot: -6, color: C.gold}],
      captions: [{at: 15.0, len: 5, hl: C.red, text: L('Bet {$40}, got back {$30}.', 'Misé {40 €}, récupéré {30 €}.', 'Apostó {40 €}, recuperó {30 €}.')}],
    },
    // ---------------------------------------------------------------- weeks 3-4: extra time (street)
    {
      beats: 22,
      set: 'street',
      cast: ['jo'],
      itemStyle: 'quick',
      day: 3,
      dayLabel: WEEK,
      poses: {jo: 'phone'},
      faces: {jo: 'neutral'},
      items: [
        {at: 1.6, icon: 'phone', label: L('Bet #3: lost', 'Pari 3 : perdu', 'Apuesta 3: perdida'), price: 20, side: 1, day: 3},
        {at: 8.4, icon: 'phone', label: L('Big bet: lost', 'Gros pari : perdu', 'Apuesta grande: perdida'), price: 100, side: -1, day: 4},
      ],
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 2.8, who: 'jo', pose: 'shock', face: 'angry', act: 'tremble', say: L('I’ll win it back: $100!', 'Je me refais : 100 € !', '¡Lo recupero: 100 €!')},
        {at: 8.4, who: 'jo', hold: null, pose: 'spendLow', face: 'neutral'},
        {at: 10.0, who: 'jo', pose: 'shock', face: 'shock', act: 'pop'},
        {at: 11.2, who: 'jo', pose: 'floor', face: 'sad', sfx: 'trombone'},
      ],
      stamps: [{at: 10.0, text: L('RED CARD', 'CARTON ROUGE', 'TARJETA ROJA'), y: 470, size: 90, rot: 6, shake: true, stop: true}],
      captions: [{at: 13.0, len: 9, hl: C.red, text: L('Chasing losses = {losing more}. Total: {-$130}.', 'Se refaire = {perdre plus}. Total : {-130 €}.', 'Recuperar = {perder más}. Total: {-130 €}.')}],
    },
    // ---------------------------------------------------------------- Sam: the lottery "just to dream" (cafe)
    {
      beats: 23.5,
      set: 'cafe',
      cast: ['sam'],
      itemStyle: 'quick',
      day: 1,
      dayLabel: WEEK,
      poses: {sam: 'relaxed'},
      faces: {sam: 'happy'},
      items: [
        {at: 2.4, icon: 'ticket', label: L('2 tickets', '2 grilles', '2 boletos'), price: 4, side: 1, day: 1},
        {at: 3.8, icon: 'ticket', label: L('2 tickets', '2 grilles', '2 boletos'), price: 4, side: -1, day: 2},
        {at: 5.2, icon: 'ticket', label: L('2 tickets', '2 grilles', '2 boletos'), price: 4, side: 1, day: 3},
        {at: 6.6, icon: 'ticket', label: L('2 tickets', '2 grilles', '2 boletos'), price: 4, side: -1, day: 4},
      ],
      events: [
        {at: 0.2, who: 'sam', act: 'nod', say: L('Just a lottery ticket, to dream…', 'Juste un Loto, pour rêver…', 'Solo una lotería, para soñar…')},
        {at: 8.4, who: 'max', enter: 'right', pose: 'crossArms', face: 'smug'},
        {at: 8.8, who: 'max', say: L(`1 chance in ${ODDS.toLocaleString('en-US')}.`, `1 chance sur ${fr(ODDS)}.`, `1 posibilidad entre ${ODDS.toLocaleString('es-ES')}.`)},
        {at: 13.6, who: 'sam', pose: 'shock', face: 'shock', act: 'pop'},
      ],
      captions: [
        {
          at: 13.8,
          len: 9.7,
          hl: C.red,
          text: L(
            `2 tickets a week: {${YEARS.toLocaleString('en-US')} years} on average to win once.`,
            `2 grilles par semaine : {${fr(YEARS)} ans} en moyenne pour gagner une fois.`,
            `2 boletos a la semana: {${YEARS.toLocaleString('es-ES')} años} de media para ganar una vez.`,
          ),
        },
      ],
    },
    // ---------------------------------------------------------------- the lesson
    {
      beats: 25,
      set: 'stage',
      cast: ['max'],
      pattern: 'grid',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE HOUSE ALWAYS WINS', 'LA MAISON GAGNE TOUJOURS', 'LA CASA SIEMPRE GANA'),
      subtitle: L('ON AVERAGE', 'EN MOYENNE', 'DE MEDIA'),
      cards: [
        {at: 1, who: 'jo', text: L('Bets: $20/week, 85% paid back', 'Paris : 20 €/semaine, 85 % reversés', 'Apuestas: 20 €/sem., 85 % devuelto'), result: L(`-$${BET_LOSS}/yr`, `-${BET_LOSS} €/an`, `-${BET_LOSS} €/año`), good: false},
        {at: 3.8, who: 'sam', text: L('2 lottery tickets, every week', '2 grilles de Loto, chaque semaine', '2 boletos, cada semana'), result: L('-$192/yr', '-192 €/an', '-192 €/año'), good: false},
        {at: 6.6, who: 'max', text: L('$100 a month invested, 10 years at 5%', '100 €/mois placés, 10 ans à 5 %', '100 €/mes invertidos, 10 años al 5 %'), result: amt(MAX_10Y), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.6, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 17.0, who: 'max', pose: 'fist', act: 'jump', amount: 0.35},
      ],
      captions: [
        {at: 10.6, len: 6.4, text: L('Gambling is {entertainment}, not income.', 'Le jeu, c’est un {loisir}, pas un revenu.', 'El juego es {ocio}, no un ingreso.')},
        {at: 17.0, len: 8, text: L('Set a budget, and {never chase your losses}.', 'Fixe un budget, et {ne cours jamais après tes pertes}.', 'Fija un presupuesto y {nunca persigas tus pérdidas}.')},
      ],
    },
    // ---------------------------------------------------------------- final whistle (flat, night)
    {
      beats: 16,
      set: 'roomNight',
      cast: ['jo', 'max', 'sam'],
      label: L('FINAL WHISTLE', 'COUP DE SIFFLET FINAL', 'PITIDO FINAL'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'sad', max: 'crossArms', sam: 'relaxed'},
      faces: {jo: 'sad', max: 'smug', sam: 'neutral'},
      events: [
        {at: 0, who: 'max', facing: -1},
        {at: 1.0, who: 'jo', pose: 'handUp', face: 'smug', say: L('Max, I bet $50 you’ll lend me $20.', 'Max, je parie 50 € que tu me prêtes 20 €.', 'Max, apuesto 50 € a que me prestas 20 €.')},
        {at: 7.0, who: 'max', act: 'nod', say: L('Bet lost.', 'Pari perdu.', 'Apuesta perdida.')},
        {at: 9.0, who: 'jo', pose: 'shock', face: 'shock', sting: true},
        {at: 9.0, who: 'sam', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 12.6, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('The new car', 'La voiture neuve', 'El coche nuevo'),
  cta: {
    question: L('Bets, lottery… or never?', 'Paris, Loto… ou jamais ?', '¿Apuestas, lotería… o nunca?'),
    prompt: L('Tell us in the comments!', 'Réponds en commentaire !', '¡Responde en los comentarios!'),
  },
  disclaimer: L(
    'Example: 85% payout, $2 ticket (made-up). 18+ only.\nGambling problem? Free help exists in your country.',
    'Exemple : retour 85 %, grille à 2 € (fictif). Interdit aux -18 ans.\nJoueurs Info Service : 09 74 75 13 13 (gratuit).',
    'Ejemplo: retorno 85 %, boleto de 2 € (ficticio). Solo +18.\n¿Problemas con el juego? Existe ayuda gratuita.',
  ),
  post: {
    title: L('Jo vs the house: who always wins?', 'Jo contre la maison : qui gagne toujours ?', 'Jo contra la casa: ¿quién gana siempre?'),
    caption: L(
      `Jo won $30… then lost $130 trying to win it back. Sam plays the lottery “to dream”: 1 chance in ${ODDS.toLocaleString('en-US')}. Bets, lottery… or never? 👇 (18+, play responsibly)`,
      `Jo a gagné 30 €… puis perdu 130 € en voulant se refaire. Sam joue au Loto « pour rêver » : 1 chance sur ${fr(ODDS)}. Et toi : paris, Loto… ou jamais ? 👇 (interdit aux -18 ans, jouer comporte des risques)`,
      `Jo ganó 30 €… y luego perdió 130 € intentando recuperarlos. Sam juega a la lotería «para soñar»: 1 posibilidad entre ${ODDS.toLocaleString('es-ES')}. ¿Apuestas, lotería… o nunca? 👇 (solo +18, juega con responsabilidad)`,
    ),
    hashtags: L(
      '#gambling #sportsbetting #lottery #money #personalfinance #animation #budgetbattle',
      '#parissportifs #loto #jeuxdargent #argent #financespersonnelles #animation #budgetbattle',
      '#apuestas #loteria #juegosdeazar #dinero #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms11 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
