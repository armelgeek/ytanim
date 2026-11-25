import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #24 — « Les frais bancaires ». FORMAT : LE RELEVÉ DE L'ANNÉE (chaque solo se termine sur le ticket
// des frais de l'année). Ouverture au café avec les portefeuilles, rembobinage au 1er janvier. Times in BEATS (112 BPM).
//   Jo  : carte premium en métal 15 €/mois (180) + tenue de compte 3 €/mois (36) + 6 commissions d'intervention à 8 € (48)
//         = 264 €/an. 300 - 264 = 36.
//   Sam : carte classique 4 €/mois (48) + tenue de compte 2 €/mois (24) + retraits hors réseau 3 €/mois (36)
//         + assurance moyens de paiement 2 €/mois (24) = 132 €/an. 300 - 132 = 168.
//   Max : banque en ligne, carte et compte gratuits = 0 €/an. 300.
//   Sur 10 ans : Jo 2 640 €, Sam 1 320 €.

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const JO_FEES = [15 * 12, 3 * 12, 6 * 8]; // 180 / 36 / 48
const JO_TOTAL = JO_FEES.reduce((a, b) => a + b, 0); // 264
const SAM_FEES = [4 * 12, 2 * 12, 3 * 12, 2 * 12]; // 48 / 24 / 36 / 24
const SAM_TOTAL = SAM_FEES.reduce((a, b) => a + b, 0); // 132
const YEARS = 10;
const fr = (v: number) => v.toLocaleString('fr-FR').replace(/\s/g, ' ');
const us = (v: number) => v.toLocaleString('en-US');
const es = (v: number) => v.toLocaleString('es-ES');
const PER_YEAR = L('/year', '/an', '/año');
const perYear = (v: number) => L(`$${us(v)}${PER_YEAR.en}`, `${fr(v)} €${PER_YEAR.fr}`, `${es(v)} €${PER_YEAR.es}`);
const STATEMENT = L('FEES THIS YEAR', 'FRAIS DE L’ANNÉE', 'COMISIONES DEL AÑO');

export const spec: SeriesSpec = {
  id: 'ms24',
  n: 24,
  title: L('Bank fees', 'Les frais bancaires', 'Las comisiones bancarias'),
  start: {jo: 300, sam: 300, max: 300},
  expect: {jo: 300 - JO_TOTAL, sam: 300 - SAM_TOTAL, max: 300},
  hook: {
    set: 'cafe',
    poses: {jo: 'proud', max: 'crossArms', sam: 'shrug'},
    faces: {jo: 'smug', max: 'smug', sam: 'neutral'},
    line: L('THE YEARLY BANK STATEMENT', 'LE RELEVÉ DE L’ANNÉE', 'EL EXTRACTO DEL AÑO'),
    label: L('DECEMBER 31', '31 DÉCEMBRE', '31 DE DICIEMBRE'),
    question: L(`Who paid {$${JO_TOTAL}} to his bank?`, `Qui a payé {${JO_TOTAL} €} à sa banque ?`, `¿Quién pagó {${JO_TOTAL} €} a su banco?`),
    rewind: L('JANUARY 1ST', '1ER JANVIER', '1 DE ENERO'),
  },
  scenes: [
    // ---------------------------------------------------------------- January 1st (café, trio)
    {
      beats: 17,
      set: 'cafe',
      cast: ['jo', 'max', 'sam'],
      label: L('JANUARY 1ST', '1ER JANVIER', '1 DE ENERO'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'proud', max: 'relaxed', sam: 'relaxed'},
      faces: {jo: 'smug', max: 'neutral', sam: 'neutral'},
      events: [
        {at: 0.4, who: 'jo', say: L('My new metal card. Premium!', 'Ma carte en métal. Premium !', 'Mi tarjeta de metal. ¡Premium!')},
        {at: 5.4, who: 'sam', pose: 'shrug', face: 'neutral', say: L('My bank fees? No idea.', 'Mes frais ? Aucune idée.', '¿Mis comisiones? Ni idea.')},
        {at: 10.0, who: 'max', facing: -1, pose: 'handUp', face: 'smug', say: L('I checked mine: zero.', 'J’ai vérifié les miens : zéro.', 'Yo lo miré: cero.')},
        {at: 14.6, who: 'jo', pose: 'shrug', face: 'neutral'},
      ],
    },
    // ---------------------------------------------------------------- Jo: the premium card statement (bedroom, night)
    {
      beats: 20,
      set: 'bedroom',
      night: true,
      cast: ['jo'],
      itemStyle: 'leak',
      poses: {jo: 'phone'},
      faces: {jo: 'happy'},
      items: [
        {at: 3.0, icon: 'card', label: L('Metal card', 'Carte en métal', 'Tarjeta de metal'), price: JO_FEES[0], side: 1},
        {at: 4.6, icon: 'bill', label: L('Account fee', 'Tenue de compte', 'Mantenimiento'), price: JO_FEES[1], side: -1},
        {at: 6.2, icon: 'bill', label: L('6 overdraft fees', '6 commissions d’intervention', '6 comisiones por descubierto'), price: JO_FEES[2], side: 1},
      ],
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 0.2, who: 'jo', say: L('My statement for the year…', 'Mon relevé de l’année…', 'Mi extracto del año…')},
        {at: 8.0, who: 'jo', hold: null, pose: 'shock', face: 'shock', act: 'tremble', actLen: 1.4},
        {at: 16.0, who: 'jo', pose: 'shrug', face: 'neutral'},
      ],
      receipt: {at: 8.4, title: STATEMENT},
      captions: [{at: 9.8, len: 7.6, hl: C.red, text: L(`The premium card alone: {$${JO_FEES[0]}} a year.`, `La carte premium seule : {${JO_FEES[0]} €} par an.`, `Solo la tarjeta premium: {${JO_FEES[0]} €} al año.`)}],
    },
    // ---------------------------------------------------------------- Sam: the small lines nobody reads (street, ATM)
    {
      beats: 20,
      set: 'street',
      cast: ['sam'],
      itemStyle: 'leak',
      poses: {sam: 'relaxed'},
      faces: {sam: 'happy'},
      items: [
        {at: 2.6, icon: 'card', label: L('Classic card', 'Carte classique', 'Tarjeta clásica'), price: SAM_FEES[0], side: 1},
        {at: 3.8, icon: 'bill', label: L('Account fee', 'Tenue de compte', 'Mantenimiento'), price: SAM_FEES[1], side: -1},
        {at: 5.0, icon: 'bill', label: L('ATM fees', 'Retraits', 'Cajeros'), price: SAM_FEES[2], side: 1},
        {at: 6.2, icon: 'ticket', label: L('Card insurance', 'Assurance carte', 'Seguro tarjeta'), price: SAM_FEES[3], side: -1},
      ],
      events: [
        {at: 0.2, who: 'sam', say: L('Just $1 per withdrawal…', 'Juste 1 € par retrait…', 'Solo 1 € por retirada…')},
        {at: 8.0, who: 'sam', pose: 'handsOnHead', face: 'shock', act: 'pop'},
        {at: 16.4, who: 'sam', pose: 'sad', face: 'sad', act: 'nod'},
      ],
      receipt: {at: 8.4, title: STATEMENT},
      captions: [{at: 9.8, len: 7.6, hl: C.red, text: L(`4 small lines: {$${SAM_TOTAL}} a year.`, `4 petites lignes : {${SAM_TOTAL} €} par an.`, `4 líneas pequeñas: {${SAM_TOTAL} €} al año.`)}],
    },
    // ---------------------------------------------------------------- Max: compared, switched, $0 (office)
    {
      beats: 16,
      set: 'office',
      cast: ['max'],
      poses: {max: 'phone'},
      faces: {max: 'happy'},
      events: [
        {at: 0, who: 'max', hold: 'phone'},
        {at: 0.2, who: 'max', say: L('I compared 3 banks. 10 min.', 'J’ai comparé 3 banques. 10 min.', 'Comparé 3 bancos. 10 min.')},
        {at: 9.4, who: 'max', hold: null, pose: 'thumbsUp', face: 'smug', act: 'nod'},
      ],
      notif: {at: 4.6, len: 5.0, app: L('ONLINE BANK', 'BANQUE EN LIGNE', 'BANCO ONLINE'), title: L('Your fees this year', 'Vos frais cette année', 'Tus comisiones este año'), body: L('$0 — card and account free', '0 € — carte et compte gratuits', '0 € — tarjeta y cuenta gratis')},
      stamps: [{at: 9.6, until: 15.6, text: L('$0 FEES', '0 € DE FRAIS', '0 € DE COMISIONES'), x: 760, y: 600, size: 52, rot: -8, color: C.green}],
      captions: [{at: 10.0, len: 5.8, hl: C.green, text: L('The new bank did {the switch} for him.', 'La nouvelle banque a fait {le transfert}.', 'El banco nuevo hizo {el cambio}.')}],
    },
    // ---------------------------------------------------------------- the lesson (stage)
    {
      beats: 28,
      set: 'stage',
      cast: ['max'],
      pattern: 'rays',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('BANK FEES', 'LES FRAIS BANCAIRES', 'LAS COMISIONES'),
      subtitle: L('SAME SALARY, PER YEAR', 'MÊME SALAIRE, PAR AN', 'MISMO SUELDO, AL AÑO'),
      cards: [
        {at: 1, who: 'jo', text: L('Premium card + overdraft', 'Carte premium + découvert', 'Tarjeta premium + descubierto'), result: perYear(JO_TOTAL), good: false},
        {at: 3.6, who: 'sam', text: L('Classic bank, never checked', 'Banque classique, jamais vérifiée', 'Banco clásico, nunca revisado'), result: perYear(SAM_TOTAL), good: false},
        {at: 6.2, who: 'max', text: L('Free online bank', 'Banque en ligne gratuite', 'Banco online gratis'), result: perYear(0), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L(`JO’S FEES IN ${YEARS} YEARS`, `LES FRAIS DE JO EN ${YEARS} ANS`, `LAS COMISIONES DE JO EN ${YEARS} AÑOS`), value: JO_TOTAL * YEARS, suffix: L('', '', '')},
      captions: [
        {at: 12.6, len: 7.4, text: L('Read the {fees line} once a year.', 'Lis la {ligne des frais} une fois par an.', 'Lee la {línea de comisiones} una vez al año.')},
        {at: 20.4, len: 7.4, text: L('Premium card? Only if you {use the perks}.', 'Carte premium ? Si tu {utilises ses avantages}.', '¿Tarjeta premium? Si {usas sus ventajas}.')},
      ],
    },
    // ---------------------------------------------------------------- the gag (flat at night, the coaster)
    {
      beats: 17,
      set: 'roomNight',
      cast: ['jo', 'max', 'sam'],
      wallets: false,
      poses: {jo: 'proud', max: 'relaxed', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'neutral', sam: 'neutral'},
      events: [
        {at: 0.6, who: 'jo', say: L('My metal card is finally useful!', 'Ma carte en métal sert enfin !', '¡Mi tarjeta de metal por fin sirve!')},
        {at: 6.0, who: 'sam', pose: 'shrug', face: 'neutral', say: L('For what?', 'À quoi ?', '¿Para qué?')},
        {at: 9.0, who: 'jo', pose: 'handUp', face: 'smug', say: L('As a coaster!', 'Dessous de verre !', '¡De posavasos!')},
        {at: 12.6, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 12.6, who: 'sam', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 14.8, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('The late paycheck', 'Le salaire en retard', 'El sueldo con retraso'),
  cta: {
    question: L('Your bank fees last year?', 'Tes frais bancaires l’an dernier ?', '¿Tus comisiones del año pasado?'),
    prompt: L('Check your statement and tell us!', 'Regarde ton relevé et dis-nous !', '¡Mira tu extracto y cuéntanos!'),
  },
  disclaimer: L(
    'Made-up example, typical fees.\nNot financial advice.',
    'Exemple fictif, frais courants.\nPas un conseil financier.',
    'Ejemplo ficticio, comisiones habituales.\nNo es consejo financiero.',
  ),
  post: {
    title: L(`Same salary: $0 or $${JO_TOTAL} of bank fees`, `Même salaire : 0 € ou ${JO_TOTAL} € de frais bancaires`, `Mismo sueldo: 0 € o ${JO_TOTAL} € de comisiones`),
    caption: L(
      `Jo: premium metal card + overdraft fees, $${JO_TOTAL} a year. Sam: 4 small lines he never read, $${SAM_TOTAL}. Max: compared 3 banks in 10 minutes, $0. How much did your bank cost you last year? 👇`,
      `Jo : carte premium en métal + commissions, ${JO_TOTAL} € par an. Sam : 4 petites lignes jamais lues, ${SAM_TOTAL} €. Max : 3 banques comparées en 10 minutes, 0 €. Ta banque t’a coûté combien l’an dernier ? 👇`,
      `Jo: tarjeta premium de metal + comisiones, ${JO_TOTAL} € al año. Sam: 4 líneas que nunca leyó, ${SAM_TOTAL} €. Max: comparó 3 bancos en 10 minutos, 0 €. ¿Cuánto te costó tu banco el año pasado? 👇`,
    ),
    hashtags: L(
      '#bankfees #banking #money #budget #personalfinance #animation #budgetbattle',
      '#fraisbancaires #banque #argent #budget #financespersonnelles #animation #budgetbattle',
      '#comisiones #banco #dinero #presupuesto #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms24 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
