import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #21 — « Prêter de l'argent ». FORMAT : LES MESSAGES (chaque histoire commence par un message
// « tu peux me prêter… ? » sur le téléphone). Ouverture : les trois dans la rue avec leurs soldes 6 mois plus
// tard, rembobinage au jour du prêt. Times in BEATS (112 BPM).
//   Jo  : prête 300 € à Kevin, sans date ni écrit ; jamais rendus. 400 - 300 = 100.
//   Sam : prête 300 € à son cousin, sans écrit ; le cousin rend 200 (« c'était 200, non ? »). 400 - 300 + 200 = 300.
//   Max : ne prête que ce qu'il peut perdre (100 €), avec un message écrit (montant + date) ; rendu le 30.
//         400 - 100 + 100 = 400.

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const ASK = 300;
const SAM_BACK = 200;
const MAX_LEND = 100;
const fr = (v: number) => v.toLocaleString('fr-FR').replace(/\s/g, ' ');
const amt = (v: number) => L(`${v < 0 ? '-' : ''}$${Math.abs(v)}`, `${v < 0 ? '-' : ''}${fr(Math.abs(v))} €`, `${v < 0 ? '-' : ''}${Math.abs(v)} €`);
const MSG = L('MESSAGES', 'MESSAGES', 'MENSAJES');

export const spec: SeriesSpec = {
  id: 'ms21',
  n: 21,
  title: L('Lending money', 'Prêter de l’argent', 'Prestar dinero'),
  start: {jo: 400, sam: 400, max: 400},
  expect: {jo: 400 - ASK, sam: 400 - ASK + SAM_BACK, max: 400},
  hook: {
    set: 'street',
    poses: {jo: 'kneel', max: 'thumbsUp', sam: 'shrug'},
    faces: {jo: 'sad', max: 'happy', sam: 'neutral'},
    line: L('“I’LL PAY YOU BACK FRIDAY!”', '« JE TE REMBOURSE VENDREDI ! »', '«¡TE LO DEVUELVO EL VIERNES!»'),
    label: L('6 MONTHS LATER', '6 MOIS PLUS TARD', '6 MESES DESPUÉS'),
    question: L('Who got {their money back}?', 'Qui a {revu} son argent ?', '¿Quién {recuperó} su dinero?'),
    rewind: L('THE DAY OF THE LOAN', 'LE JOUR DU PRÊT', 'EL DÍA DEL PRÉSTAMO'),
  },
  scenes: [
    // ---------------------------------------------------------------- Jo: "of course, bro" (bedroom)
    {
      beats: 17,
      set: 'bedroom',
      cast: ['jo'],
      poses: {jo: 'phone'},
      faces: {jo: 'happy'},
      notif: {at: 0.4, len: 6.8, app: MSG, title: L('Kevin', 'Kevin', 'Kevin'), body: L(`Can you lend me $${ASK}? Back Friday 🙏`, `Tu me prêtes ${ASK} € ? Je te rends vendredi 🙏`, `¿Me prestas ${ASK} €? Te lo devuelvo el viernes 🙏`)},
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 7.6, who: 'jo', hold: null, pose: 'thumbsUp', face: 'happy', say: L('Of course, bro!', 'Bien sûr, frérot !', '¡Claro, hermano!')},
        {at: 10.0, who: 'jo', money: -ASK, moneyTo: 'away', pose: 'spendLow', face: 'happy'},
        {at: 13.0, who: 'jo', pose: 'relaxed', face: 'happy', act: 'nod'},
      ],
      captions: [{at: 10.8, len: 6, hl: C.red, text: L('No date, nothing in writing.', '{Pas de date}, rien d’écrit.', '{Sin fecha}, nada por escrito.')}],
    },
    // ---------------------------------------------------------------- Sam: the cousin (kitchen)
    {
      beats: 19,
      set: 'kitchen',
      cast: ['sam'],
      poses: {sam: 'phone'},
      faces: {sam: 'neutral'},
      notif: {at: 0.4, len: 5.8, app: MSG, title: L('Cousin Leo', 'Cousin Léo', 'Primo Leo'), body: L(`Could you advance me $${ASK}?`, `Tu peux m’avancer ${ASK} € ?`, `¿Me adelantas ${ASK} €?`)},
      events: [
        {at: 0, who: 'sam', hold: 'phone'},
        {at: 6.6, who: 'sam', hold: null, money: -ASK, moneyTo: 'away', pose: 'shrug', face: 'neutral', say: L('OK… it’s family.', 'Bon… c’est la famille.', 'Vale… es familia.')},
        {at: 10.4, who: 'sam', money: SAM_BACK, pose: 'shock', face: 'shock', act: 'pop', say: L(`He gave back… $${SAM_BACK}?!`, `Il m’a rendu… ${SAM_BACK} € ?!`, `¿¡Me devolvió… ${SAM_BACK} €!?`)},
        {at: 16.0, who: 'sam', pose: 'sad', face: 'sad', act: 'nod'},
      ],
      captions: [{at: 11.0, len: 7.6, hl: C.red, text: L(`“It was $${SAM_BACK}, right?” {$${ASK - SAM_BACK}} lost and a row.`, `« C’était ${SAM_BACK}, non ? » {${ASK - SAM_BACK} €} perdus et une dispute.`, `«Eran ${SAM_BACK}, ¿no?» {${ASK - SAM_BACK} €} perdidos y una pelea.`)}],
    },
    // ---------------------------------------------------------------- Max: what he can lose, in writing (cafe)
    {
      beats: 18,
      set: 'cafe',
      cast: ['max'],
      poses: {max: 'relaxed'},
      faces: {max: 'neutral'},
      guest: {in: 0.2, out: 13.0},
      events: [
        {at: 0.6, who: 'guest', pose: 'handUp', face: 'happy', say: L(`Lend me $${ASK}?`, `Tu me prêtes ${ASK} € ?`, `¿Me prestas ${ASK} €?`)},
        {at: 3.6, who: 'max', pose: 'handUp', face: 'smug', say: L(`$${MAX_LEND}, not more. We write it down.`, `${MAX_LEND} €, pas plus. On l’écrit.`, `${MAX_LEND} €, no más. Lo escribimos.`)},
        {at: 8.0, who: 'max', money: -MAX_LEND, moneyTo: 'guest', pose: 'spendLow', face: 'neutral'},
        {at: 13.4, who: 'max', money: MAX_LEND, pose: 'thumbsUp', face: 'happy', act: 'nod'},
      ],
      stamps: [{at: 8.4, until: 13.2, text: L(`IN WRITING: $${MAX_LEND} · BACK ON THE 30TH`, `ÉCRIT : ${MAX_LEND} € · RENDU LE 30`, `POR ESCRITO: ${MAX_LEND} € · EL DÍA 30`), y: 1460, size: 52, color: C.gold}],
      captions: [{at: 13.6, len: 4.4, hl: C.green, text: L('Paid back on the 30th.', '{Rendu le 30.}', '{Devuelto el día 30.}')}],
    },
    // ---------------------------------------------------------------- 6 months later: Kevin (street)
    {
      beats: 17,
      set: 'street',
      cast: ['jo'],
      poses: {jo: 'relaxed'},
      faces: {jo: 'happy'},
      guest: {in: 0.2},
      wallets: false,
      events: [
        {at: 0.6, who: 'jo', say: L(`Kevin! My $${ASK}?`, `Kevin ! Mes ${ASK} € ?`, `¡Kevin! ¿Mis ${ASK} €?`)},
        {at: 4.4, who: 'guest', pose: 'shrug', face: 'neutral', say: L(`What $${ASK}?`, `Quels ${ASK} € ?`, `¿Qué ${ASK} €?`)},
        {at: 7.6, who: 'jo', pose: 'kneel', face: 'sad', act: 'pop', sting: true},
      ],
      stamps: [{at: 2.0, until: 6.8, text: L('6 MONTHS LATER', '6 MOIS PLUS TARD', '6 MESES DESPUÉS'), y: 1460, size: 64, color: C.gold}],
      captions: [{at: 8.4, len: 7.4, hl: C.red, text: L(`{$${ASK}} gone… and Kevin isn’t answering anymore.`, `{${ASK} €} envolés… et Kevin ne répond plus.`, `{${ASK} €} volaron… y Kevin ya no contesta.`)}],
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
      title: L('LENDING MONEY', 'PRÊTER DE L’ARGENT', 'PRESTAR DINERO'),
      subtitle: L('SAME REQUEST, 3 WAYS', 'MÊME DEMANDE, 3 FAÇONS', 'MISMA PETICIÓN, 3 MANERAS'),
      cards: [
        {at: 1, who: 'jo', text: L(`$${ASK}, no date, nothing written`, `${ASK} €, sans date ni écrit`, `${ASK} €, sin fecha ni papel`), result: amt(-ASK), good: false},
        {at: 3.6, who: 'sam', text: L(`$${ASK}, nothing written`, `${ASK} €, sans écrit`, `${ASK} €, sin papel`), result: amt(SAM_BACK - ASK), good: false},
        {at: 6.2, who: 'max', text: L(`$${MAX_LEND} max, written + date`, `${MAX_LEND} € max, écrit + date`, `${MAX_LEND} € máx., escrito + fecha`), result: amt(0), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('KEVIN’S FRIENDSHIP COST', 'L’AMITIÉ DE KEVIN A COÛTÉ', 'LA AMISTAD DE KEVIN COSTÓ'), value: ASK, suffix: L('', '', '')},
      captions: [
        {at: 12.6, len: 7.4, text: L('Only lend what you can {afford to lose}.', 'Ne prête que ce que tu peux {te permettre de perdre}.', 'Presta solo lo que {puedas perder}.')},
        {at: 20.4, len: 7.4, text: L('One message with {the amount and the date} is enough.', 'Un message avec {le montant et la date} suffit.', 'Basta un mensaje con {el importe y la fecha}.')},
      ],
    },
    // ---------------------------------------------------------------- the gag (flat, night)
    {
      beats: 17,
      set: 'roomNight',
      cast: ['jo', 'max', 'sam'],
      wallets: false,
      poses: {jo: 'phone', max: 'phone', sam: 'relaxed'},
      faces: {jo: 'smug', max: 'neutral', sam: 'neutral'},
      notif: {at: 0.6, len: 5.6, app: MSG, title: L('Jo', 'Jo', 'Jo'), body: L(`Max, can you lend me $${ASK}? 🙏`, `Max, tu me prêtes ${ASK} € ? 🙏`, `Max, ¿me prestas ${ASK} €? 🙏`)},
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 0, who: 'max', hold: 'phone'},
        {at: 6.8, who: 'max', hold: null, facing: -1, pose: 'shrug', face: 'neutral', say: L('You’re sitting right here.', 'T’es juste à côté.', 'Estás aquí al lado.')},
        {at: 10.2, who: 'jo', hold: null, pose: 'shrug', face: 'happy', say: L('It’s more official.', 'C’est plus officiel.', 'Es más oficial.')},
        {at: 13.2, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 13.2, who: 'sam', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 15.0, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('The $1,000 bonus', 'La prime de 1 000 €', 'La paga extra de 1 000 €'),
  cta: {
    question: L('Does someone owe you money?', 'Quelqu’un te doit de l’argent ?', '¿Alguien te debe dinero?'),
    prompt: L('Tell the story in the comments!', 'Raconte en commentaire !', '¡Cuéntalo en los comentarios!'),
  },
  disclaimer: L(
    'Made-up example and characters.\nNot financial or legal advice.',
    'Exemple et personnages fictifs.\nPas un conseil financier ni juridique.',
    'Ejemplo y personajes ficticios.\nNo es consejo financiero ni legal.',
  ),
  post: {
    title: L(`$${ASK} lent, $${ASK} gone`, `${ASK} € prêtés, ${ASK} € envolés`, `${ASK} € prestados, ${ASK} € volados`),
    caption: L(
      `Jo lent $${ASK} with no date: gone. Sam lent $${ASK} with nothing written: $${SAM_BACK} back and a row. Max lent $${MAX_LEND}, in writing, back on the 30th. Does someone owe you money? 👇`,
      `Jo a prêté ${ASK} € sans date : envolés. Sam a prêté ${ASK} € sans écrit : ${SAM_BACK} € rendus et une dispute. Max a prêté ${MAX_LEND} €, par écrit, rendus le 30. Quelqu’un te doit de l’argent ? 👇`,
      `Jo prestó ${ASK} € sin fecha: volaron. Sam prestó ${ASK} € sin papel: ${SAM_BACK} € devueltos y una pelea. Max prestó ${MAX_LEND} €, por escrito, devueltos el día 30. ¿Alguien te debe dinero? 👇`,
    ),
    hashtags: L(
      '#lendingmoney #friends #money #budget #personalfinance #animation #budgetbattle',
      '#prêterdelargent #amis #argent #budget #financespersonnelles #animation #budgetbattle',
      '#prestardinero #amigos #dinero #presupuesto #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms21 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
