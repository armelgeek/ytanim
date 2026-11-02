import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #6 — « Les abonnements oubliés ». Times in BEATS (112 BPM). Départ : 400 € chacun.
//   Jo : 9 abonnements = 120 €/mois ; 5 jamais utilisés (12 + 9 + 30 + 15 + 11 = 77 €/mois = 924 €/an). 400 - 120 = 280
//   Sam: 4 essais gratuits devenus payants = 44 €/mois, aucun utilisé = 528 €/an. 400 - 44 = 356
//   Max: garde 3 abonnements qu'il utilise (55 €/mois), résilie le reste : 0 € gaspillé. 400 - 55 = 345

const L = (en: string, fr: string, es: string) => ({en, fr, es});
type Sub = {icon: 'tv' | 'headphones' | 'gamepad' | 'shoe' | 'laptop' | 'phone' | 'book'; label: ReturnType<typeof L>; price: number; used: boolean};
const JO: Sub[] = [
  {icon: 'tv', label: L('Streaming 1', 'Streaming 1', 'Streaming 1'), price: 14, used: true},
  {icon: 'tv', label: L('Streaming 2', 'Streaming 2', 'Streaming 2'), price: 12, used: false},
  {icon: 'tv', label: L('Streaming 3', 'Streaming 3', 'Streaming 3'), price: 9, used: false},
  {icon: 'headphones', label: L('Music', 'Musique', 'Música'), price: 11, used: true},
  {icon: 'gamepad', label: L('Games', 'Jeux', 'Juegos'), price: 15, used: true},
  {icon: 'shoe', label: L('Gym (never)', 'Salle (jamais)', 'Gimnasio (nunca)'), price: 30, used: false},
  {icon: 'laptop', label: L('Cloud', 'Cloud', 'Nube'), price: 3, used: true},
  {icon: 'phone', label: L('Dating app', 'Appli rencontre', 'App de citas'), price: 15, used: false},
  {icon: 'book', label: L('Magazine', 'Magazine', 'Revista'), price: 11, used: false},
];
const SAM: Sub[] = [
  {icon: 'laptop', label: L('VPN trial', 'Essai VPN', 'Prueba VPN'), price: 9, used: false},
  {icon: 'phone', label: L('Photo app trial', 'Essai photo', 'Prueba fotos'), price: 7, used: false},
  {icon: 'book', label: L('Course trial', 'Essai cours', 'Prueba curso'), price: 25, used: false},
  {icon: 'laptop', label: L('Storage trial', 'Essai stockage', 'Prueba nube'), price: 3, used: false},
];
const MAX: Sub[] = [
  {icon: 'tv', label: L('Streaming', 'Streaming', 'Streaming'), price: 14, used: true},
  {icon: 'headphones', label: L('Music', 'Musique', 'Música'), price: 11, used: true},
  {icon: 'shoe', label: L('Gym (3×/week)', 'Salle (3×/sem.)', 'Gimnasio (3×/sem.)'), price: 30, used: true},
];
const sum = (l: Sub[]) => l.reduce((a, s) => a + s.price, 0);
const wasted = (l: Sub[]) => l.filter((s) => !s.used).reduce((a, s) => a + s.price, 0);
const JO_YEAR = wasted(JO) * 12; // 924
const SAM_YEAR = wasted(SAM) * 12; // 528
const fr = (v: number) => v.toLocaleString('fr-FR').replace(/\s/g, ' ');
const items = (l: Sub[], t0: number, step: number) => l.map((s, k) => ({at: t0 + k * step, icon: s.icon, label: s.label, price: s.price, side: (k % 2 ? -1 : 1) as 1 | -1}));

export const spec: SeriesSpec = {
  id: 'ms06',
  n: 6,
  title: L('Forgotten subscriptions', 'Les abonnements oubliés', 'Las suscripciones olvidadas'),
  start: {jo: 400, sam: 400, max: 400},
  expect: {jo: 400 - sum(JO), sam: 400 - sum(SAM), max: 400 - sum(MAX)},
  hook: {
    line: L('SAME SALARY.', 'MÊME SALAIRE.', 'MISMO SUELDO.'),
    label: L('WASTED PER YEAR:', 'GASPILLÉ PAR AN :', 'DESPERDICIADO AL AÑO:'),
    question: L('How much do you pay {for nothing}?', 'Combien tu paies {pour rien} ?', '¿Cuánto pagas {por nada}?'),
    rewind: L('BANK STATEMENT DAY', 'LE JOUR DU RELEVÉ', 'EL DÍA DEL EXTRACTO'),
    tags: {
      jo: {label: L('9 subscriptions', '9 abonnements', '9 suscripciones'), amount: JO_YEAR},
      sam: {label: L('4 forgotten trials', '4 essais oubliés', '4 pruebas olvidadas'), amount: SAM_YEAR},
      max: {label: L('Yearly cleanup', 'Tri annuel', 'Limpieza anual'), amount: 0},
    },
  },
  scenes: [
    // ---------------------------------------------------------------- the statement
    {
      beats: 14,
      set: 'room',
      cast: ['jo', 'max', 'sam'],
      label: L('STATEMENT DAY', 'LE RELEVÉ DU MOIS', 'DÍA DEL EXTRACTO'),
      poses: {jo: 'phone', max: 'relaxed', sam: 'phone'},
      faces: {jo: 'neutral', max: 'smug', sam: 'neutral'},
      wallets: false,
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 0, who: 'sam', hold: 'phone'},
        {at: 0.4, who: 'jo', pose: 'shock', face: 'shock', act: 'pop', sfx: 'notif', say: L('My statement… what’s all this?!', 'Mon relevé… c’est quoi ça ?!', 'Mi extracto… ¿¡qué es esto!?'), len: 2.4},
        {at: 3.0, who: 'sam', face: 'happy', say: L('I didn’t sign up for anything…', 'Moi, j’ai rien pris…', 'Yo no contraté nada…'), len: 2.2},
        {at: 5.4, who: 'max', pose: 'handUp', say: L('I know exactly what I pay.', 'Moi, je sais ce que je paie.', 'Yo sé lo que pago.'), len: 2.4},
        {at: 8.0, who: 'jo', hold: null, pose: 'shrug', face: 'shock', say: L('Oh really?!', 'Ah ouais ?!', '¿¡Ah, sí!?'), len: 1.8},
        {at: 8.0, who: 'sam', hold: null, pose: 'shrug', face: 'shock', say: L('Oh really?!', 'Ah ouais ?!', '¿¡Ah, sí!?'), len: 1.8},
        {at: 8.0, who: 'max', facing: -1},
        {at: 9.8, who: 'max', pose: 'crossArms', face: 'smug', act: 'nod', facing: 1},
      ],
      captions: [{at: 10.0, len: 4.0, text: L('Subscriptions: {the invisible leak}.', 'Les abonnements : {la fuite invisible}.', 'Las suscripciones: {la fuga invisible}.')}],
    },
    // ---------------------------------------------------------------- Jo: 9 subscriptions (bedroom)
    {
      beats: 18,
      set: 'bedroom',
      cast: ['jo'],
      itemStyle: 'quick',
      poses: {jo: 'phone'},
      faces: {jo: 'shock'},
      items: items(JO, 1.8, 1.1),
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 0.2, who: 'jo', say: L('Wait… 9 subscriptions?!', 'Attends… 9 abonnements ?!', 'Espera… ¿¡9 suscripciones!?'), len: 1.6},
        {at: 1.6, who: 'jo', hold: null},
        {at: 11.8, who: 'jo', pose: 'handsOnHead', face: 'shock', act: 'tremble'},
        {at: 14.6, who: 'jo', pose: 'shrug', face: 'smug', say: L('But I use them… almost.', 'Mais je les utilise… presque.', 'Pero las uso… casi.'), len: 2.6},
      ],
      stamps: [{at: 11.8, until: 14.4, text: L(`$${sum(JO)}/MONTH`, `${sum(JO)} €/MOIS`, `${sum(JO)} €/MES`), size: 96, shake: true}],
      captions: [{at: 12.0, len: 2.6, hl: C.red, text: L(`{$${sum(JO)}}/month = {$${(sum(JO) * 12).toLocaleString('en-US')}}/year.`, `{${sum(JO)} €}/mois = {${fr(sum(JO) * 12)} €}/an.`, `{${sum(JO)} €}/mes = {${(sum(JO) * 12).toLocaleString('es-ES')} €}/año.`)}],
    },
    // ---------------------------------------------------------------- Sam: forgotten free trials (office)
    {
      beats: 16,
      set: 'office',
      cast: ['sam'],
      itemStyle: 'quick',
      poses: {sam: 'relaxed'},
      faces: {sam: 'shock'},
      items: items(SAM, 3.4, 1.2),
      events: [
        {at: 0.2, who: 'sam', act: 'nod', face: 'happy', say: L('Free trials? Harmless.', 'Les essais gratuits ? Sans risque.', '¿Pruebas gratis? Sin riesgo.'), len: 2.4},
        {at: 2.6, who: 'sam', pose: 'phone', hold: 'phone', face: 'neutral', sfx: 'notif'},
        {at: 3.2, who: 'sam', hold: null, pose: 'shock', face: 'shock'},
        {at: 8.6, who: 'sam', pose: 'handsOnHead', face: 'shock', act: 'tremble', say: L('I never used them!', 'Je les ai jamais utilisés !', '¡Nunca las usé!'), len: 2.4},
        {at: 11.2, who: 'sam', pose: 'shrug', face: 'sad'},
      ],
      captions: [{at: 11.4, len: 4.6, hl: C.red, text: L(`{$${sum(SAM)}}/month for nothing = {$${SAM_YEAR}}/year.`, `{${sum(SAM)} €}/mois pour rien = {${SAM_YEAR} €}/an.`, `{${sum(SAM)} €}/mes por nada = {${SAM_YEAR} €}/año.`)}],
    },
    // ---------------------------------------------------------------- Max: keeps what he uses (kitchen)
    {
      beats: 15,
      set: 'kitchen',
      cast: ['max'],
      itemStyle: 'quick',
      poses: {max: 'relaxed'},
      items: items(MAX, 2.4, 1.2),
      events: [
        {at: 0.2, who: 'max', pose: 'handUp', face: 'happy', say: L('Once a year, I sort them.', 'Une fois par an, je fais le tri.', 'Una vez al año, las reviso.'), len: 2.2},
        {at: 6.4, who: 'max', pose: 'thumbsUp', face: 'smug', say: L('I keep what I use.', 'Je garde ce que j’utilise.', 'Me quedo con lo que uso.'), len: 2.2},
        {at: 9.0, who: 'max', pose: 'fist', face: 'happy', act: 'dance', actLen: 1.4},
        {at: 11.0, who: 'max', pose: 'crossArms', face: 'smug'},
      ],
      stamps: [{at: 6.0, until: 9.4, text: L('2 CANCELLED', '2 RÉSILIÉS', '2 CANCELADAS'), x: 780, y: 1265, size: 52, rot: -8, color: C.gold}],
      captions: [{at: 10.8, len: 4.2, text: L('He pays {only for what he uses}.', 'Il paie {seulement ce qu’il utilise}.', 'Paga {solo lo que usa}.')}],
    },
    // ---------------------------------------------------------------- the lesson
    {
      beats: 19,
      set: 'stage',
      cast: ['max'],
      pattern: 'grid',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('SUBSCRIPTIONS', 'LES ABONNEMENTS', 'SUSCRIPCIONES'),
      subtitle: L('WASTED PER YEAR', 'GASPILLÉ PAR AN', 'DESPERDICIADO AL AÑO'),
      cards: [
        {at: 1, who: 'jo', text: L('9 subscriptions, 5 never used', '9 abonnements, 5 jamais utilisés', '9 suscripciones, 5 sin usar'), result: L(`-$${JO_YEAR}`, `-${JO_YEAR} €`, `-${JO_YEAR} €`), good: false},
        {at: 4.2, who: 'sam', text: L('4 free trials, forgotten', '4 essais gratuits, oubliés', '4 pruebas gratis, olvidadas'), result: L(`-$${SAM_YEAR}`, `-${SAM_YEAR} €`, `-${SAM_YEAR} €`), good: false},
        {at: 7.4, who: 'max', text: L('Keeps only what he uses', 'Garde seulement ce qu’il utilise', 'Se queda solo con lo que usa'), result: L('$0', '0 €', '0 €'), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 7.4, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 14.2, who: 'max', pose: 'fist', act: 'jump', amount: 0.35},
      ],
      captions: [
        {at: 10.4, len: 3.6, text: L('Once a year: {list your direct debits}.', '1 fois par an : {liste tes prélèvements}.', '1 vez al año: {revisa tus cargos}.')},
        {at: 14.2, len: 4.8, text: L('Didn’t use it this month? {Cancel}.', 'Pas utilisé ce mois-ci ? {Résilie}.', '¿No lo usaste este mes? {Cancélalo}.')},
      ],
    },
    // ---------------------------------------------------------------- punchline (night)
    {
      beats: 14,
      set: 'roomNight',
      cast: ['jo', 'max', 'sam'],
      label: L('THAT NIGHT', 'LE SOIR', 'ESA NOCHE'),
      labelColor: C.gold,
      poses: {jo: 'phone', max: 'crossArms', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'smug', sam: 'neutral'},
      wallets: false,
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 0.8, who: 'jo', hold: null, pose: 'fist', face: 'happy', act: 'jump', say: L('I got an app to cut subscriptions!', 'J’ai une appli anti-abonnements !', '¡Tengo una app anti-suscripciones!'), len: 2.6},
        {at: 3.6, who: 'max', facing: -1, say: L('How much is it?', 'Elle coûte combien ?', '¿Cuánto cuesta?'), len: 2},
        {at: 5.8, who: 'jo', pose: 'thumbsUp', face: 'smug', say: L('$4.99 a month.', '4,99 € par mois.', '4,99 € al mes.'), len: 2},
        {at: 7.4, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 7.4, who: 'sam', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 11.2, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('The $4 coffee', 'Le café à 4 €', 'El café de 4 €'),
  disclaimer: L(
    'Simplified example, made-up services and prices.\nNot financial advice.',
    'Exemple simplifié, services et prix fictifs.\nPas un conseil financier.',
    'Ejemplo simplificado, servicios y precios ficticios.\nNo es consejo financiero.',
  ),
  post: {
    title: L(`$${JO_YEAR} a year for subscriptions he never uses`, `${JO_YEAR} € par an pour des abonnements jamais utilisés`, `${JO_YEAR} € al año en suscripciones que nunca usa`),
    caption: L(
      `Jo: 9 subscriptions, 5 never used ($${JO_YEAR}/year). Sam: 4 forgotten free trials ($${SAM_YEAR}/year). Max: a yearly cleanup, $0 wasted. How many do you have? Comment your color 👇`,
      `Jo : 9 abonnements, 5 jamais utilisés (${JO_YEAR} €/an). Sam : 4 essais gratuits oubliés (${SAM_YEAR} €/an). Max : un tri par an, 0 € gaspillé. Et toi, t’en as combien ? Commente ta couleur 👇`,
      `Jo: 9 suscripciones, 5 sin usar (${JO_YEAR} €/año). Sam: 4 pruebas gratis olvidadas (${SAM_YEAR} €/año). Max: una limpieza al año, 0 € desperdiciado. ¿Cuántas tienes tú? Comenta tu color 👇`,
    ),
    hashtags: L(
      '#subscriptions #money #budget #savings #personalfinance #animation #samesalary',
      '#abonnements #argent #budget #économies #financespersonnelles #animation #mêmesalaire',
      '#suscripciones #dinero #presupuesto #ahorro #finanzaspersonales #animacion #mismosueldo',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms06 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
