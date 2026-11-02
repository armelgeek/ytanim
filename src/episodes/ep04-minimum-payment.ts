import {balanceAt, minimumPayment, round, simulateDebt} from '../lib/finance';
import {C} from '../theme';
import type {Episode} from './types';

// Same 5 000 credit-card debt at 24% APR.
// Left pays the "minimum" (interest + 1%, at least 25). Right pays a fixed 250/month.
const DEBT = 5000;
const APR = 0.24;
const minSim = simulateDebt(DEBT, APR, minimumPayment(25));
const fixSim = simulateDebt(DEBT, APR, () => 250);
const fixMonths = fixSim.length - 1; // 26
const minMonths = minSim.length - 1; // ~ 220
const minYears = Math.round(minMonths / 12);
const fixInterest = round(fixSim[fixSim.length - 1].interest);
const firstMin = round(minimumPayment(25)(DEBT, (DEBT * APR) / 12)); // 150
const minInterest = round(minSim[minSim.length - 1].interest);

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const bal = (sim: typeof minSim, m: number) => round(balanceAt(sim, m).balance);
const money = (v: number) => ({en: `$${v.toLocaleString('en-US')}`, fr: `${v.toLocaleString('fr-FR').replace(/ /g, ' ')} €`, es: `${v.toLocaleString('es-ES')} €`});
const withMoney = (txt: {en: string; fr: string; es: string}, v: number) => {
  const m = money(v);
  return {en: txt.en.replace('#', m.en), fr: txt.fr.replace('#', m.fr), es: txt.es.replace('#', m.es)};
};

const months = [6, 12, 18, fixMonths, 60, 120, 180, minMonths];

export const ep04: Episode = {
  id: 'ep04',
  name: 'Minimum payment trap (credit card)',
  kind: 'compare',
  post: {
    title: L(`Minimum payment = ${minYears} years of debt`, `Paiement minimum = ${minYears} ans de dette`, `Pago mínimo = ${minYears} años de deuda`),
    caption: L(
      'Same debt. One pays the minimum, one pays a fixed amount. The difference is insane 😳👇',
      'Même dette. L’un paie le minimum, l’autre un montant fixe. La différence est folle 😳👇',
      'Misma deuda. Uno paga el mínimo, el otro una cantidad fija. La diferencia es brutal 😳👇',
    ),
    hashtags: L(
      '#creditcard #debt #debtfree #money #personalfinance #financetips',
      '#crédit #dette #cartedecrédit #argent #financespersonnelles #conseilsargent',
      '#tarjetadecrédito #deuda #dinero #finanzaspersonales #consejosdinero #libredeudas',
    ),
    coverAt: 6.2,
  },
  script: {
    layout: 'columns',
    bg: 'night',
    music: 'night',
    hook: {
      words: [
        {text: L('SAME', 'MÊME', 'MISMA')},
        {text: L('DEBT', 'DETTE', 'DEUDA'), color: C.red},
        {text: L('$5,000 at 24%', '5 000 € à 24 %', '5.000 € al 24 %'), small: true},
      ],
    },
    title: L('$5,000 credit card · 24% APR', 'Crédit 5 000 € · 24 %/an', 'Crédito 5.000 € · 24 %/año'),
    stepDur: 1.0,
    disclaimer: L(
      `Minimum = interest + 1% (min $25). Total interest: $${minInterest.toLocaleString('en-US')} vs $${fixInterest.toLocaleString('en-US')}.`,
      `Minimum = intérêts + 1 % (min 25 €). Intérêts payés : ${minInterest.toLocaleString('fr-FR').replace(/ /g, ' ')} € vs ${fixInterest.toLocaleString('fr-FR').replace(/ /g, ' ')} €.`,
      `Mínimo = intereses + 1 % (mín. 25 €). Intereses pagados: ${minInterest.toLocaleString('es-ES')} € vs ${fixInterest.toLocaleString('es-ES')} €.`,
    ),
    slots: [
      {
        label: L('{Minimum} payment', 'Paiement {minimum}', 'Pago {mínimo}'),
        accent: C.red,
        look: 'average',
        main: {type: 'ball'},
        negative: true,
        startFrom: DEBT,
      },
      {
        label: L('{$250}/month fixed', '{250 €}/mois fixe', '{250 €}/mes fijo'),
        accent: C.blueLight,
        look: 'hero',
        main: {type: 'ball'},
        negative: true,
        startFrom: DEBT,
      },
    ],
    steps: months.map((m, i) => {
      const fixedDone = m >= fixMonths;
      const y = Math.round(m / 12);
      const label = m < 24 || m % 12 !== 0 && m < 36 ? L(`MONTH ${m}`, `MOIS ${m}`, `MES ${m}`) : L(`YEAR ${y}`, `AN ${y}`, `AÑO ${y}`);
      const isFreeStep = m === fixMonths;
      const last = i === months.length - 1;
      return {
        label,
        labelColor: isFreeStep ? C.green : last ? C.gold : undefined,
        dur: isFreeStep ? 1.5 : last ? 1.7 : undefined,
        slots: [
          {
            value: bal(minSim, m),
            pose: (['relaxed', 'stand', 'shrug', 'shock', 'tired', 'sad', 'kneel', 'tired'] as const)[i],
            say:
              i === 0
                ? withMoney(L('Only #/month!', 'Que #/mois !', '¡Solo #/mes!'), firstMin)
                : isFreeStep
                  ? L('Still paying…', 'Je paie encore…', 'Sigo pagando…')
                  : last
                    ? withMoney(L('# in interest?!', '# d’intérêts ?!', '¿# de intereses?!'), minInterest)
                    : undefined,
            free: last ? true : undefined,
          },
          fixedDone
            ? {
                value: 0,
                free: isFreeStep ? true : undefined,
                pose: isFreeStep ? 'cheer' : i === months.length - 1 ? 'victory' : 'relaxed',
                say: isFreeStep ? L('DEBT-FREE!', 'LIBRE !', '¡LIBRE!') : undefined,
              }
            : {value: bal(fixSim, m), pose: i === 0 ? 'stand' : 'push'},
        ],
      };
    }),
    outro: {
      lines: [
        {text: L(`Minimum: ${minYears} years.`, `Minimum : ${minYears} ans.`, `Mínimo: ${minYears} años.`), color: C.red},
        {text: L(`Fixed $250: ${fixMonths} months.`, `250 € fixe : ${fixMonths} mois.`, `250 € fijo: ${fixMonths} meses.`), color: C.green},
      ],
      cta: L('The minimum is a trap.', 'Le minimum est un piège.', 'El mínimo es una trampa.'),
      ctaSub: L('Tag someone who needs this 👇', 'Identifie quelqu’un qui doit voir ça 👇', 'Etiqueta a alguien que lo necesite 👇'),
    },
  },
};
