import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #10 — « Le loyer à 33 % ». FORMAT : CONTRE-LA-MONTRE — 3 visites d'appart en une heure (14 h, 14 h 20,
// 14 h 40, 15 h), un appart par personnage, puis la règle du tiers. Retour du proprio de l'épisode 1 en gag final.
// Ouverture à froid dans la rue. Times in BEATS (112 BPM).
//   Salaire 2 000 € ; 1/3 = 667 €.
//   Jo 900 € (45 %) -> reste 1 100 € | Sam 720 € (36 %) -> reste 1 280 € | Max 640 € (32 %) -> reste 1 360 €
//   Jo vs Max : 260 €/mois = 3 120 €/an.

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const SALARY = 2000;
const RENT = {jo: 900, sam: 720, max: 640};
const pct = (v: number) => Math.round((v / SALARY) * 100);
const fr = (v: number) => v.toLocaleString('fr-FR').replace(/\s/g, ' ');
const amt = (v: number) => L(`$${v.toLocaleString('en-US')}`, `${fr(v)} €`, `${v.toLocaleString('es-ES')} €`);
const DIFF = RENT.jo - RENT.max; // 260
const THIRD = Math.round(SALARY / 3); // 667

export const spec: SeriesSpec = {
  id: 'ms10',
  n: 10,
  title: L('Rent at 33%', 'Le loyer à 33 %', 'El alquiler al 33 %'),
  start: {jo: 0, sam: 0, max: 0},
  expect: {jo: 0, sam: 0, max: 0},
  hook: {
    set: 'street',
    cast: ['jo', 'max'],
    style: 'cold',
    poses: {jo: 'armsWide', max: 'crossArms'},
    faces: {jo: 'happy', max: 'smug'},
    line: L(`$${RENT.jo} OR $${RENT.max}?`, `${RENT.jo} € OU ${RENT.max} € ?`, `¿${RENT.jo} € O ${RENT.max} €?`),
    label: L('SAME SALARY: $2,000', 'MÊME SALAIRE : 2 000 €', 'MISMO SUELDO: 2.000 €'),
    question: L('Which one {would you take}?', 'Lequel {tu prendrais} ?', '¿Cuál {elegirías}?'),
  },
  scenes: [
    // ---------------------------------------------------------------- 2 pm: flat hunting (street, trio)
    {
      beats: 23,
      set: 'street',
      cast: ['jo', 'max', 'sam'],
      label: L('SATURDAY, 2 PM', 'SAMEDI, 14 H', 'SÁBADO, 14:00'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'fist', max: 'crossArms', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'smug', sam: 'neutral'},
      events: [
        {at: 1.0, who: 'jo', act: 'jump', say: L('I want the nicest one!', 'Moi, je veux le plus beau !', '¡Yo quiero el más bonito!')},
        {at: 5.2, who: 'max', pose: 'handUp', say: L('Me: max 1/3 of my salary.', 'Moi : max 1/3 de mon salaire.', 'Yo: máximo 1/3 de mi sueldo.')},
        {at: 9.8, who: 'sam', pose: 'shrug', say: L('Meaning?', 'C’est-à-dire ?', '¿Es decir?')},
        {at: 12.6, who: 'max', pose: 'calc', hold: 'calc', calc: `${THIRD}`, say: L(`$2,000 ÷ 3 = $${THIRD}.`, `2 000 € ÷ 3 = ${THIRD} €.`, `2.000 € ÷ 3 = ${THIRD} €.`)},
        {at: 17.4, who: 'max', hold: null, pose: 'crossArms'},
        {at: 17.4, who: 'jo', pose: 'shrug', face: 'smug', say: L('Pff, party pooper!', 'Pfff, rabat-joie !', '¡Bah, aguafiestas!')},
      ],
    },
    // ---------------------------------------------------------------- 2:20 pm: visit 1 (Jo, the flat with a view)
    {
      beats: 17,
      set: 'room',
      cast: ['jo'],
      label: L('VISIT 1 · 2:20 PM', 'VISITE 1 · 14 H 20', 'VISITA 1 · 14:20'),
      wallets: false,
      poses: {jo: 'relaxed'},
      faces: {jo: 'happy'},
      guest: {in: 0.2},
      events: [
        {at: 1.6, who: 'guest', pose: 'handUp', face: 'happy', say: L(`$${RENT.jo}, with a city view!`, `${RENT.jo} €, vue sur la ville !`, `¡${RENT.jo} €, con vistas!`)},
        {at: 5.6, who: 'jo', pose: 'fist', face: 'happy', act: 'jump', say: L('I’LL TAKE IT!', 'JE PRENDS !', '¡ME LO QUEDO!')},
        {at: 9.0, who: 'jo', act: 'dance', actLen: 2},
      ],
      stamps: [{at: 9.2, text: L(`${pct(RENT.jo)}% OF HIS PAY`, `${pct(RENT.jo)} % DU SALAIRE`, `${pct(RENT.jo)} % DEL SUELDO`), y: 760, size: 76, shake: true}],
      captions: [{at: 9.4, len: 7.6, hl: C.red, text: L(`Left to live on: {$${fr(SALARY - RENT.jo).replace(' ', ',')}}.`, `Reste pour vivre : {${fr(SALARY - RENT.jo)} €}.`, `Le queda para vivir: {${(SALARY - RENT.jo).toLocaleString('es-ES')} €}.`)}],
    },
    // ---------------------------------------------------------------- 2:40 pm: visit 2 (Sam under pressure, bedroom)
    {
      beats: 22,
      set: 'bedroom',
      cast: ['sam'],
      wallets: false,
      poses: {sam: 'relaxed'},
      faces: {sam: 'neutral'},
      guest: {in: 0.2},
      events: [
        {at: 1.6, who: 'guest', pose: 'proud', face: 'smug', say: L(`$${RENT.sam}. 12 other applicants…`, `${RENT.sam} €. 12 autres dossiers…`, `${RENT.sam} €. 12 candidatos más…`)},
        {at: 6.4, who: 'sam', pose: 'think', say: L(`$${RENT.sam}… that’s ${pct(RENT.sam)}%…`, `${RENT.sam} €… c’est ${pct(RENT.sam)} %…`, `${RENT.sam} €… es el ${pct(RENT.sam)} %…`)},
        {at: 10.6, who: 'guest', pose: 'shrug', face: 'neutral', say: L('Decide quickly!', 'Décidez vite !', '¡Decida rápido!')},
        {at: 13.4, who: 'sam', pose: 'shock', face: 'shock', act: 'tremble', actLen: 1.4},
        {at: 15.0, who: 'sam', pose: 'handUp', face: 'sad', say: L('OK, I’ll take it!', 'OK, je prends !', '¡Vale, me lo quedo!')},
      ],
      stamps: [
        {at: 0, until: 3.2, text: L('VISIT 2 · 2:40 PM', 'VISITE 2 · 14 H 40', 'VISITA 2 · 14:40'), y: 470, size: 64, rot: -4, color: C.gold},
        {at: 18.0, text: L(`${pct(RENT.sam)}% OF HIS PAY`, `${pct(RENT.sam)} % DU SALAIRE`, `${pct(RENT.sam)} % DEL SUELDO`), y: 470, size: 72, rot: 4},
      ],
    },
    // ---------------------------------------------------------------- 3 pm: visit 3 (Max, kitchen)
    {
      beats: 18,
      set: 'kitchen',
      cast: ['max'],
      wallets: false,
      poses: {max: 'relaxed'},
      faces: {max: 'neutral'},
      guest: {in: 0.2},
      events: [
        {at: 1.6, who: 'guest', pose: 'handUp', face: 'happy', say: L(`$${RENT.max}. Small but bright.`, `${RENT.max} €. Petit mais lumineux.`, `${RENT.max} €. Pequeño pero luminoso.`)},
        {at: 5.8, who: 'max', pose: 'calc', hold: 'calc', calc: `${pct(RENT.max)}%`, say: L(`$${RENT.max} ÷ $2,000 = ${pct(RENT.max)}%.`, `${RENT.max} € ÷ 2 000 € = ${pct(RENT.max)} %.`, `${RENT.max} € ÷ 2.000 € = ${pct(RENT.max)} %.`)},
        {at: 10.6, who: 'max', hold: null, pose: 'thumbsUp', face: 'happy', say: L('I’ll take it.', 'Je prends.', 'Me lo quedo.')},
      ],
      stamps: [
        {at: 0, until: 3.2, text: L('VISIT 3 · 3 PM', 'VISITE 3 · 15 H', 'VISITA 3 · 15:00'), y: 470, size: 64, rot: 4, color: C.gold},
        {at: 13.0, text: L(`${pct(RENT.max)}%: OK`, `${pct(RENT.max)} % : OK`, `${pct(RENT.max)} %: OK`), y: 470, size: 76, rot: -4, color: C.gold},
      ],
    },
    // ---------------------------------------------------------------- the lesson
    {
      beats: 24,
      set: 'stage',
      cast: ['max'],
      pattern: 'rings',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE ONE-THIRD RULE', 'LA RÈGLE DU TIERS', 'LA REGLA DEL TERCIO'),
      subtitle: L('LEFT TO LIVE ON', 'RESTE POUR VIVRE', 'LO QUE QUEDA PARA VIVIR'),
      cards: [
        {at: 1, who: 'jo', text: L(`Rent $${RENT.jo}, ${pct(RENT.jo)}% of his pay`, `Loyer ${RENT.jo} €, ${pct(RENT.jo)} % du salaire`, `Alquiler ${RENT.jo} €, ${pct(RENT.jo)} % del sueldo`), result: amt(SALARY - RENT.jo), good: false},
        {at: 3.6, who: 'sam', text: L(`Rent $${RENT.sam}, ${pct(RENT.sam)}% of his pay`, `Loyer ${RENT.sam} €, ${pct(RENT.sam)} % du salaire`, `Alquiler ${RENT.sam} €, ${pct(RENT.sam)} % del sueldo`), result: amt(SALARY - RENT.sam), good: false},
        {at: 6.2, who: 'max', text: L(`Rent $${RENT.max}, ${pct(RENT.max)}% of his pay`, `Loyer ${RENT.max} €, ${pct(RENT.max)} % du salaire`, `Alquiler ${RENT.max} €, ${pct(RENT.max)} % del sueldo`), result: amt(SALARY - RENT.max), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 16.0, who: 'max', pose: 'fist', act: 'jump', amount: 0.35},
      ],
      captions: [
        {at: 9.0, len: 7, text: L(`Rule: rent ≤ {1/3} of your pay ($${THIRD}).`, `Règle : loyer ≤ {1/3} du salaire (${THIRD} €).`, `Regla: alquiler ≤ {1/3} del sueldo (${THIRD} €).`)},
        {at: 16.0, len: 8, text: L(`Jo vs Max: {$${DIFF}/month}, {$3,120/year}.`, `Jo vs Max : {${DIFF} €/mois}, soit {${fr(DIFF * 12)} €/an}.`, `Jo vs Max: {${DIFF} €/mes}, o sea {${(DIFF * 12).toLocaleString('es-ES')} €/año}.`)},
      ],
    },
    // ---------------------------------------------------------------- the landlord is back (Jo's new flat)
    {
      beats: 17,
      set: 'room',
      cast: ['jo'],
      label: L('MOVING DAY', 'LE JOUR DU DÉMÉNAGEMENT', 'EL DÍA DE LA MUDANZA'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'armsWide'},
      faces: {jo: 'happy'},
      guest: {in: 0.4},
      events: [
        {at: 2.0, who: 'guest', pose: 'handUp', face: 'smug', say: L('Welcome! Rent is due on the 1st.', 'Bienvenue ! Le loyer, c’est le 1er.', '¡Bienvenido! El alquiler, el día 1.')},
        {at: 6.8, who: 'jo', pose: 'shock', face: 'shock', act: 'pop', say: L('YOU AGAIN?!', 'Encore VOUS ?!', '¿¡USTED OTRA VEZ!?')},
        {at: 10.0, who: 'guest', pose: 'proud', face: 'angry', say: L('RENT!', 'LE LOYER !', '¡EL ALQUILER!')},
        {at: 10.6, who: 'jo', pose: 'kneel', face: 'sad', sting: true},
      ],
      freeze: {at: 13.6, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('Gambling', 'Les jeux d’argent', 'Los juegos de azar'),
  cta: {
    question: L('Your rent: what % of your pay?', 'Ton loyer, c’est combien % de ton salaire ?', 'Tu alquiler: ¿qué % de tu sueldo?'),
    prompt: L('Drop your % in the comments!', 'Donne ton % en commentaire !', '¡Deja tu % en los comentarios!'),
  },
  disclaimer: L(
    'Simplified example: $2,000 net, made-up rents.\nNot financial advice.',
    'Exemple simplifié : 2 000 € net, loyers fictifs.\nPas un conseil financier.',
    'Ejemplo simplificado: 2.000 € netos, alquileres ficticios.\nNo es consejo financiero.',
  ),
  post: {
    title: L(`$${RENT.jo} or $${RENT.max} rent on the same salary?`, `Loyer à ${RENT.jo} € ou ${RENT.max} € avec le même salaire ?`, `¿Alquiler de ${RENT.jo} € o ${RENT.max} € con el mismo sueldo?`),
    caption: L(
      `Same $2,000 salary. Jo: $${RENT.jo} rent (${pct(RENT.jo)}%). Sam: $${RENT.sam} under pressure. Max: $${RENT.max} (${pct(RENT.max)}%). Difference Jo/Max: $3,120 a year. Your rent: what % of your pay? 👇`,
      `Même salaire de 2 000 €. Jo : loyer ${RENT.jo} € (${pct(RENT.jo)} %). Sam : ${RENT.sam} € sous pression. Max : ${RENT.max} € (${pct(RENT.max)} %). Écart Jo/Max : ${fr(DIFF * 12)} € par an. Ton loyer, c’est combien % de ton salaire ? 👇`,
      `Mismo sueldo de 2.000 €. Jo: alquiler de ${RENT.jo} € (${pct(RENT.jo)} %). Sam: ${RENT.sam} € bajo presión. Max: ${RENT.max} € (${pct(RENT.max)} %). Diferencia Jo/Max: ${(DIFF * 12).toLocaleString('es-ES')} € al año. Tu alquiler: ¿qué % de tu sueldo? 👇`,
    ),
    hashtags: L(
      '#rent #apartment #money #budget #personalfinance #animation #budgetbattle',
      '#loyer #appartement #argent #budget #financespersonnelles #animation #budgetbattle',
      '#alquiler #piso #dinero #presupuesto #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms10 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
