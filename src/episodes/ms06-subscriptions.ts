import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #6 — « Les abonnements oubliés ». FORMAT : JEU TÉLÉVISÉ « LE PRIX DU GASPILLAGE » (plateau télé),
// Max anime, Jo et Sam sont candidats ; chaque manche a sa « preuve » en flashback. Times in BEATS (112 BPM).
//   Jo : 9 abonnements = 120 €/mois (1 440 €/an) ; 5 jamais utilisés = 77 €/mois = 924 €/an.   400 - 120 = 280
//   Sam: 4 essais gratuits devenus payants = 44 €/mois, aucun utilisé = 528 €/an.               400 - 44 = 356
//   Max: trie une fois par an : 0 € gaspillé.                                                    400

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
  {icon: 'phone', label: L('Photo trial', 'Essai photo', 'Prueba fotos'), price: 7, used: false},
  {icon: 'book', label: L('Course trial', 'Essai cours', 'Prueba curso'), price: 25, used: false},
  {icon: 'laptop', label: L('Storage trial', 'Essai stockage', 'Prueba nube'), price: 3, used: false},
];
const sum = (l: Sub[]) => l.reduce((a, s) => a + s.price, 0);
const wasted = (l: Sub[]) => l.filter((s) => !s.used).reduce((a, s) => a + s.price, 0);
const JO_YEAR = wasted(JO) * 12; // 924
const SAM_YEAR = wasted(SAM) * 12; // 528
const fr = (v: number) => v.toLocaleString('fr-FR').replace(/\s/g, ' ');
const items = (l: Sub[], t0: number, step: number) => l.map((s, k) => ({at: t0 + k * step, icon: s.icon, label: s.label, price: s.price, side: (k % 2 ? -1 : 1) as 1 | -1}));
const SHOW = L('THE PRICE OF WASTE', 'LE PRIX DU GASPILLAGE', 'EL PRECIO DEL DERROCHE');

export const spec: SeriesSpec = {
  id: 'ms06',
  n: 6,
  title: L('Forgotten subscriptions', 'Les abonnements oubliés', 'Las suscripciones olvidadas'),
  start: {jo: 400, sam: 400, max: 400},
  expect: {jo: 400 - sum(JO), sam: 400 - sum(SAM), max: 400},
  hook: {
    set: 'studio',
    style: 'cold',
    poses: {jo: 'fist', max: 'handUp', sam: 'armsWide'},
    faces: {jo: 'happy', max: 'happy', sam: 'happy'},
    line: SHOW,
    label: L('TONIGHT: YOUR SUBSCRIPTIONS', 'CE SOIR : VOS ABONNEMENTS', 'ESTA NOCHE: TUS SUSCRIPCIONES'),
    question: L('Who throws away the {most money}?', 'Qui jette le plus {d’argent} ?', '¿Quién tira más {dinero}?'),
  },
  scenes: [
    // ---------------------------------------------------------------- round 1: Jo
    {
      beats: 20,
      set: 'studio',
      cast: ['jo', 'max', 'sam'],
      label: L('ROUND 1: JO', 'MANCHE 1 : JO', 'RONDA 1: JO'),
      labelColor: C.gold,
      wallets: false,
      music: 'party',
      poses: {jo: 'relaxed', max: 'handUp', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'happy', sam: 'happy'},
      events: [
        {at: 0.4, who: 'max', facing: -1, say: L('Jo: how many subscriptions?', 'Jo : combien d’abonnements ?', 'Jo: ¿cuántas suscripciones?')},
        {at: 5.2, who: 'jo', pose: 'shrug', face: 'neutral', say: L('Uh… 3?', 'Euh… 3 ?', 'Eh… ¿3?')},
        {at: 8.2, who: 'max', pose: 'pointUp', face: 'smug', say: L('The answer…', 'La réponse…', 'La respuesta…'), sfx: 'riser'},
        {at: 10.8, who: 'jo', pose: 'shock', face: 'shock', act: 'tremble', actLen: 2},
        {at: 10.8, who: 'sam', pose: 'handsOnHead', face: 'shock'},
        {at: 14.0, who: 'max', pose: 'crossArms', face: 'smug', act: 'nod'},
      ],
      stamps: [{at: 10.8, until: 14.0, text: L('9 SUBSCRIPTIONS!', '9 ABONNEMENTS !', '¡9 SUSCRIPCIONES!'), y: 800, size: 84, shake: true}],
      captions: [{at: 14.2, len: 5.6, hl: C.red, text: L('And Jo only uses {4}.', 'Et Jo n’en utilise que {4}.', 'Y Jo solo usa {4}.')}],
    },
    // ---------------------------------------------------------------- the proof: Jo's statement (bedroom)
    {
      beats: 20,
      set: 'bedroom',
      cast: ['jo'],
      itemStyle: 'quick',
      poses: {jo: 'phone'},
      faces: {jo: 'shock'},
      items: items(JO, 2.0, 1.1),
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 0.2, who: 'jo', say: L('I signed up for all these?!', 'Je les ai tous pris, moi ?!', '¿¡Yo contraté todo esto!?')},
        {at: 1.8, who: 'jo', hold: null},
        {at: 12.4, who: 'jo', pose: 'handsOnHead', face: 'shock', act: 'tremble'},
        {at: 15.4, who: 'jo', pose: 'shrug', face: 'smug', say: L('But I use them… almost.', 'Mais je les utilise… presque.', 'Pero las uso… casi.')},
      ],
      stamps: [{at: 12.4, until: 15.4, text: L(`$${sum(JO)}/MONTH`, `${sum(JO)} €/MOIS`, `${sum(JO)} €/MES`), size: 96, shake: true}],
      captions: [{at: 12.6, len: 4.4, hl: C.red, text: L(`{$${sum(JO)}}/month = {$${(sum(JO) * 12).toLocaleString('en-US')}}/year.`, `{${sum(JO)} €}/mois = {${fr(sum(JO) * 12)} €}/an.`, `{${sum(JO)} €}/mes = {${(sum(JO) * 12).toLocaleString('es-ES')} €}/año.`)}],
    },
    // ---------------------------------------------------------------- round 2: Sam
    {
      beats: 17,
      set: 'studio',
      cast: ['jo', 'max', 'sam'],
      label: L('ROUND 2: SAM', 'MANCHE 2 : SAM', 'RONDA 2: SAM'),
      labelColor: C.gold,
      wallets: false,
      music: 'party',
      poses: {jo: 'sad', max: 'handUp', sam: 'relaxed'},
      faces: {jo: 'sad', max: 'happy', sam: 'smug'},
      events: [
        {at: 0.4, who: 'max', facing: 1, say: L('Sam: your free trials?', 'Sam : tes essais gratuits ?', 'Sam: ¿tus pruebas gratis?')},
        {at: 5.0, who: 'sam', pose: 'handUp', face: 'happy', say: L('Cancelled! Well… I think.', 'Résiliés ! Enfin… je crois.', '¡Canceladas! Bueno… creo.')},
        {at: 9.6, who: 'max', pose: 'handUp', face: 'smug', say: L('Let’s check.', 'Vérifions.', 'Veamos.'), sfx: 'riser'},
        {at: 12.6, who: 'sam', pose: 'shock', face: 'shock', act: 'tremble', actLen: 2},
        {at: 12.6, who: 'jo', pose: 'fist', face: 'happy'},
      ],
      stamps: [{at: 12.6, until: 16.4, text: L('4 PAID TRIALS', '4 ESSAIS PAYANTS', '4 PRUEBAS DE PAGO'), y: 800, size: 84, shake: true}],
    },
    // ---------------------------------------------------------------- the proof: Sam's trials (office)
    {
      beats: 21,
      set: 'office',
      cast: ['sam'],
      itemStyle: 'quick',
      poses: {sam: 'relaxed'},
      faces: {sam: 'shock'},
      items: items(SAM, 5.4, 1.2),
      events: [
        {at: 0.2, who: 'sam', act: 'nod', face: 'happy', say: L('Free trials? No risk.', 'Les essais gratuits ? Sans risque.', '¿Pruebas gratis? Sin riesgo.')},
        {at: 10.4, who: 'sam', pose: 'handsOnHead', face: 'shock', act: 'tremble', say: L('I never used them!', 'Je les ai jamais utilisés !', '¡Nunca las usé!')},
        {at: 15.0, who: 'sam', pose: 'shrug', face: 'sad'},
      ],
      captions: [{at: 15.0, len: 5, hl: C.red, text: L(`{$${sum(SAM)}}/month for nothing = {$${SAM_YEAR}}/year.`, `{${sum(SAM)} €}/mois pour rien = {${SAM_YEAR} €}/an.`, `{${sum(SAM)} €}/mes por nada = {${SAM_YEAR} €}/año.`)}],
    },
    // ---------------------------------------------------------------- the final: wasted per year
    {
      beats: 31,
      set: 'studio',
      cast: ['jo', 'max', 'sam'],
      title: L('FINAL', 'FINALE', 'FINAL'),
      subtitle: L('WASTED PER YEAR', 'GASPILLÉ PAR AN', 'DESPERDICIADO AL AÑO'),
      wallets: false,
      music: 'warm',
      poses: {jo: 'relaxed', max: 'handUp', sam: 'relaxed'},
      faces: {jo: 'neutral', max: 'happy', sam: 'neutral'},
      cards: [
        {at: 1, who: 'jo', text: L('9 subscriptions, 5 never used', '9 abonnements, 5 jamais utilisés', '9 suscripciones, 5 sin usar'), result: L(`-$${JO_YEAR}`, `-${JO_YEAR} €`, `-${JO_YEAR} €`), good: false},
        {at: 3.8, who: 'sam', text: L('4 free trials, forgotten', '4 essais gratuits, oubliés', '4 pruebas gratis, olvidadas'), result: L(`-$${SAM_YEAR}`, `-${SAM_YEAR} €`, `-${SAM_YEAR} €`), good: false},
        {at: 6.6, who: 'max', text: L('Sorts them once a year', 'Fait le tri une fois par an', 'Las revisa una vez al año'), result: L('$0', '0 €', '0 €'), good: true},
      ],
      events: [
        {at: 1, who: 'jo', pose: 'shock', face: 'shock', act: 'pop'},
        {at: 3.8, who: 'sam', pose: 'facepalm', face: 'sad'},
        {at: 9.8, who: 'max', pose: 'thumbsUp', face: 'smug', say: L('Me: $0. I sort them once a year.', 'Moi : 0 €. Je fais le tri chaque année.', 'Yo: 0 €. Las reviso cada año.')},
        {at: 16.0, who: 'jo', pose: 'shrug', face: 'sad', say: L('Did we lose?', 'On a perdu ?', '¿Hemos perdido?')},
        {at: 18.6, who: 'max', act: 'nod'},
      ],
      captions: [
        {at: 18.7, len: 4.6, text: L('Once a year: {list your direct debits}.', '1 fois par an : {liste tes prélèvements}.', '1 vez al año: {revisa tus cargos}.')},
        {at: 24.8, len: 6.2, text: L('Didn’t use it this month? {Cancel}.', 'Pas utilisé ce mois-ci ? {Résilie}.', '¿No lo usaste este mes? {Cancela}.')},
      ],
    },
    // ---------------------------------------------------------------- the last question
    {
      beats: 19,
      set: 'studio',
      cast: ['jo', 'max', 'sam'],
      label: L('ONE LAST THING', 'UNE DERNIÈRE CHOSE', 'UNA ÚLTIMA COSA'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'phone', max: 'crossArms', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'smug', sam: 'neutral'},
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 0.8, who: 'jo', hold: null, pose: 'fist', face: 'happy', act: 'jump', say: L('I got an anti-subscription app!', 'J’ai une appli anti-abonnements !', '¡Tengo una app anti-suscripciones!')},
        {at: 6.2, who: 'max', facing: -1, say: L('How much is it?', 'Elle coûte combien ?', '¿Cuánto cuesta?')},
        {at: 10.0, who: 'jo', pose: 'thumbsUp', face: 'smug', say: L('$4.99 a month.', '4,99 € par mois.', '4,99 € al mes.')},
        {at: 11.4, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 11.4, who: 'sam', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 15.6, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('The $4 coffee', 'Le café à 4 €', 'El café de 4 €'),
  cta: {
    question: L('How many subscriptions do you have?', 'Combien d’abonnements tu as ?', '¿Cuántas suscripciones tienes?'),
    prompt: L('Write your number!', 'Écris ton chiffre !', '¡Escribe tu número!'),
  },
  disclaimer: L(
    'Simplified example, made-up services and prices.\nNot financial advice.',
    'Exemple simplifié, services et prix fictifs.\nPas un conseil financier.',
    'Ejemplo simplificado, servicios y precios ficticios.\nNo es consejo financiero.',
  ),
  post: {
    title: L(`$${JO_YEAR} a year for subscriptions he never uses`, `${JO_YEAR} € par an pour des abonnements jamais utilisés`, `${JO_YEAR} € al año en suscripciones que nunca usa`),
    caption: L(
      `Game show night: Jo has 9 subscriptions, 5 never used ($${JO_YEAR}/year). Sam forgot 4 free trials ($${SAM_YEAR}/year). Max sorts them once a year: $0. How many do you have? Write your number 👇`,
      `Soirée jeu télé : Jo a 9 abonnements, 5 jamais utilisés (${JO_YEAR} €/an). Sam a oublié 4 essais gratuits (${SAM_YEAR} €/an). Max fait le tri une fois par an : 0 €. Et toi, t’en as combien ? Écris ton chiffre 👇`,
      `Noche de concurso: Jo tiene 9 suscripciones, 5 sin usar (${JO_YEAR} €/año). Sam olvidó 4 pruebas gratis (${SAM_YEAR} €/año). Max las revisa una vez al año: 0 €. ¿Cuántas tienes tú? Escribe tu número 👇`,
    ),
    hashtags: L(
      '#subscriptions #money #budget #savings #personalfinance #animation #budgetbattle',
      '#abonnements #argent #budget #économies #financespersonnelles #animation #budgetbattle',
      '#suscripciones #dinero #presupuesto #ahorro #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms06 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
