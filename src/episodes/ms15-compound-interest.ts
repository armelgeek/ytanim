import {fvMonthly} from '../lib/finance';
import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #15 — « Les intérêts composés ». FORMAT : AVANCE RAPIDE. Le même placement (200 €/mois à 5 %/an),
// commencé à 25, 35 ou 45 ans ; le calendrier compte les ÂGES et chaque pot grossit par décennie jusqu'à 65 ans.
// Ouverture à froid au restaurant (les 25 ans de Max), sans rembobinage. Times in BEATS (112 BPM).
//   valeur(n mois) = fvMonthly(200, 5 %, n) ; Max 480 mois, Sam 360, Jo 240.
//   Tous les pots ont la même taille maximale (celle de Max) : comparaison honnête.

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const PER_MONTH = 200;
const RATE = 0.05;
const v = (years: number) => Math.round(fvMonthly(PER_MONTH, RATE, years * 12));
const MAX_END = v(40); // 305 204
const SAM_END = v(30); // 166 452
const JO_END = v(20); // 82 207
const GAP = MAX_END - SAM_END; // 10 years ahead
const paid = (years: number) => PER_MONTH * 12 * years;
const fr = (val: number) => val.toLocaleString('fr-FR').replace(/\s/g, ' ');
const us = (val: number) => val.toLocaleString('en-US');
const es = (val: number) => val.toLocaleString('es-ES');
const amt = (val: number) => L(`$${us(val)}`, `${fr(val)} €`, `${es(val)} €`);
const AGE = L('AGE', 'ÂGE', 'EDAD');
const POT = L('INVESTED AT 5%', 'PLACEMENT 5 %', 'INVERSIÓN 5 %');
/** decade-by-decade growth of a pot started at `from`: one transfer per decade, ending at 65 */
const decades = (from: number, t0: number, step: number) => {
  const out = [];
  for (let age = from + 10, k = 0; age <= 65; age += 10, k++) out.push({at: t0 + k * step, jar: 0, amount: v(age - from) - (age - from > 10 ? v(age - from - 10) : 0), day: age, external: true});
  return out;
};
const line = (years: number, end: number) =>
  L(`Paid in: {$${us(paid(years))}}. At 65: {$${us(end)}}.`, `Versé : {${fr(paid(years))} €}. À 65 ans : {${fr(end)} €}.`, `Aportado: {${es(paid(years))} €}. A los 65: {${es(end)} €}.`);

export const spec: SeriesSpec = {
  id: 'ms15',
  n: 15,
  title: L('Compound interest', 'Les intérêts composés', 'El interés compuesto'),
  start: {jo: 300, sam: 300, max: 300},
  expect: {jo: 300, sam: 300, max: 300},
  hook: {
    set: 'restaurant',
    style: 'cold',
    poses: {jo: 'armsWide', max: 'handUp', sam: 'relaxed'},
    faces: {jo: 'happy', max: 'happy', sam: 'happy'},
    line: L('“$200 A MONTH, INVESTED.”', '« 200 € PAR MOIS, PLACÉS. »', '«200 € AL MES, INVERTIDOS.»'),
    label: L('MAX TURNS 25', 'LES 25 ANS DE MAX', 'MAX CUMPLE 25'),
    question: L('Who ends up {richest} at 65?', 'Qui finit {le plus riche} à 65 ans ?', '¿Quién acaba {más rico} a los 65?'),
  },
  scenes: [
    // ---------------------------------------------------------------- the birthday dinner (restaurant, trio)
    {
      beats: 18,
      set: 'restaurant',
      cast: ['jo', 'max', 'sam'],
      label: L('AGE 25', '25 ANS', '25 AÑOS'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'relaxed', max: 'handUp', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'happy', sam: 'happy'},
      events: [
        {at: 0.6, who: 'max', say: L('My gift to me: $200 invested a month.', 'Mon cadeau : 200 € placés par mois.', 'Mi regalo: 200 € invertidos al mes.')},
        {at: 6.0, who: 'jo', pose: 'armsWide', face: 'happy', act: 'dance', actLen: 1.6, say: L('At 25? You’re not old!', 'À 25 ans ? T’es pas vieux !', '¿A los 25? ¡No eres viejo!')},
        {at: 10.8, who: 'sam', pose: 'shrug', face: 'neutral', say: L('Me, I’ll start later.', 'Moi, je commencerai plus tard.', 'Yo empezaré más tarde.')},
        {at: 15.6, who: 'max', pose: 'crossArms', face: 'smug', act: 'nod'},
      ],
    },
    // ---------------------------------------------------------------- Max: from 25 to 65 (bank)
    {
      beats: 20,
      set: 'bank',
      cast: ['max'],
      day: 25,
      dayLabel: AGE,
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      jars: [{label: POT, budget: MAX_END, start: 0, color: C.green, account: true}],
      transfers: decades(25, 3.0, 3.0),
      events: [
        {at: 0.2, who: 'max', say: L('$200 a month. I don’t touch it.', '200 € par mois. Je n’y touche pas.', '200 € al mes. No lo toco.')},
        {at: 6.0, who: 'max', pose: 'crossArms', face: 'smug', act: 'nod'},
        {at: 12.0, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.5},
      ],
      captions: [{at: 13.0, len: 7, hl: C.green, text: line(40, MAX_END)}],
    },
    // ---------------------------------------------------------------- Sam: from 35 to 65 (office)
    {
      beats: 18,
      set: 'office',
      cast: ['sam'],
      day: 35,
      dayLabel: AGE,
      wallets: false,
      poses: {sam: 'handUp'},
      faces: {sam: 'neutral'},
      jars: [{label: POT, budget: MAX_END, start: 0, color: C.green, account: true}],
      transfers: decades(35, 3.4, 3.2),
      events: [
        {at: 0.2, who: 'sam', say: L('35 already. OK, here I go.', 'Déjà 35 ans. Bon, j’y vais.', 'Ya 35 años. Bueno, allá voy.')},
        {at: 10.0, who: 'sam', pose: 'thumbsUp', face: 'happy', act: 'nod'},
      ],
      captions: [{at: 10.6, len: 7, hl: C.gold, text: line(30, SAM_END)}],
    },
    // ---------------------------------------------------------------- Jo: from 45 to 65 (bedroom)
    {
      beats: 17,
      set: 'bedroom',
      cast: ['jo'],
      day: 45,
      dayLabel: AGE,
      wallets: false,
      poses: {jo: 'tired'},
      faces: {jo: 'tired'},
      jars: [{label: POT, budget: MAX_END, start: 0, color: C.green, account: true}],
      transfers: decades(45, 3.4, 3.4),
      events: [
        {at: 0.2, who: 'jo', say: L('45… fine, I’ll start.', '45 ans… bon, je commence.', '45 años… vale, empiezo.')},
        {at: 7.8, who: 'jo', pose: 'shock', face: 'shock', act: 'tremble', actLen: 1.4},
        {at: 13.6, who: 'jo', pose: 'sad', face: 'sad', act: 'nod'},
      ],
      captions: [{at: 8.4, len: 7, hl: C.red, text: line(20, JO_END)}],
    },
    // ---------------------------------------------------------------- the lesson (stage)
    {
      beats: 27,
      set: 'stage',
      cast: ['max'],
      pattern: 'rings',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('COMPOUND INTEREST', 'LES INTÉRÊTS COMPOSÉS', 'EL INTERÉS COMPUESTO'),
      subtitle: L('$200/MONTH AT 5%, UNTIL 65', '200 €/MOIS À 5 %, JUSQU’À 65 ANS', '200 €/MES AL 5 %, HASTA LOS 65'),
      cards: [
        {at: 1, who: 'jo', text: L(`From 45 ($${us(paid(20))} paid in)`, `Depuis 45 ans (${fr(paid(20))} € versés)`, `Desde los 45 (${es(paid(20))} € aportados)`), result: amt(JO_END), good: false},
        {at: 3.6, who: 'sam', text: L(`From 35 ($${us(paid(30))} paid in)`, `Depuis 35 ans (${fr(paid(30))} € versés)`, `Desde los 35 (${es(paid(30))} € aportados)`), result: amt(SAM_END), good: false},
        {at: 6.2, who: 'max', text: L(`From 25 ($${us(paid(40))} paid in)`, `Depuis 25 ans (${fr(paid(40))} € versés)`, `Desde los 25 (${es(paid(40))} € aportados)`), result: amt(MAX_END), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('10 YEARS AHEAD', '10 ANS D’AVANCE', '10 AÑOS DE VENTAJA'), value: GAP, suffix: L('', '', '')},
      captions: [
        {at: 12.6, len: 6.6, text: L(`Only {$${us(paid(40) - paid(30))}} more paid in than Sam.`, `Seulement {${fr(paid(40) - paid(30))} €} versés de plus que Sam.`, `Solo {${es(paid(40) - paid(30))} €} más aportados que Sam.`)},
        {at: 19.6, len: 7, text: L('Best time to start: {now}.', 'Le meilleur moment pour commencer : {maintenant}.', 'El mejor momento para empezar: {ahora}.')},
      ],
    },
    // ---------------------------------------------------------------- the gag (flat, night)
    {
      beats: 16,
      set: 'roomNight',
      cast: ['jo', 'max', 'sam'],
      wallets: false,
      poses: {jo: 'relaxed', max: 'crossArms', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'neutral', sam: 'neutral'},
      events: [
        {at: 0.6, who: 'jo', pose: 'fist', face: 'happy', say: L('That’s it, I’m investing!', 'C’est décidé, j’investis !', '¡Decidido, invierto!')},
        {at: 5.2, who: 'max', facing: -1, pose: 'handUp', face: 'happy', say: L('Great! When?', 'Super ! Quand ?', '¡Genial! ¿Cuándo?')},
        {at: 8.2, who: 'jo', pose: 'shrug', face: 'neutral', say: L('…Monday.', '… Lundi.', '… El lunes.')},
        {at: 11.0, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 11.0, who: 'sam', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 13.4, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('The overdraft', 'Le découvert', 'Los números rojos'),
  cta: {
    question: L('How old were you when you started?', 'Tu as commencé à quel âge ?', '¿A qué edad empezaste?'),
    prompt: L('Type your age!', 'Écris ton âge !', '¡Escribe tu edad!'),
  },
  disclaimer: L(
    'Assumes 5%/year, monthly compounding, no fees or tax,\nnot guaranteed. Not financial advice.',
    'Hypothèse : 5 %/an, intérêts mensuels, sans frais ni\nimpôts, non garanti. Pas un conseil financier.',
    'Hipótesis: 5 %/año, interés mensual, sin comisiones ni\nimpuestos, no garantizado. No es consejo financiero.',
  ),
  post: {
    title: L(`Same $200 a month: $${us(JO_END)} or $${us(MAX_END)}`, `Mêmes 200 € par mois : ${fr(JO_END)} € ou ${fr(MAX_END)} €`, `Mismos 200 € al mes: ${es(JO_END)} € o ${es(MAX_END)} €`),
    caption: L(
      `$200 a month at 5%, until 65. Started at 45: $${us(JO_END)}. At 35: $${us(SAM_END)}. At 25: $${us(MAX_END)}. 10 years earlier = +$${us(GAP)}. How old were you when you started? 👇`,
      `200 € par mois à 5 %, jusqu’à 65 ans. Commencé à 45 ans : ${fr(JO_END)} €. À 35 ans : ${fr(SAM_END)} €. À 25 ans : ${fr(MAX_END)} €. 10 ans plus tôt = +${fr(GAP)} €. Tu as commencé à quel âge ? 👇`,
      `200 € al mes al 5 %, hasta los 65. Empezando a los 45: ${es(JO_END)} €. A los 35: ${es(SAM_END)} €. A los 25: ${es(MAX_END)} €. 10 años antes = +${es(GAP)} €. ¿A qué edad empezaste? 👇`,
    ),
    hashtags: L(
      '#compoundinterest #investing #money #savings #personalfinance #animation #budgetbattle',
      '#intérêtscomposés #investir #argent #épargne #financespersonnelles #animation #budgetbattle',
      '#interescompuesto #invertir #dinero #ahorro #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms15 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
