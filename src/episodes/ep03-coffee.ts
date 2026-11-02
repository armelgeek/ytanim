import {fvMonthly, round} from '../lib/finance';
import {C} from '../theme';
import type {Episode} from './types';

// 5/day on coffee vs 5/day invested (8%/yr average, monthly compounding).
const PER_MONTH = (5 * 365) / 12;
const RATE = 0.08;
const YEARS = [1, 2, 3, 5, 10, 15, 20, 25, 30];
const spent = (y: number) => 5 * 365 * y;
const invested = (y: number) => round(fvMonthly(PER_MONTH, RATE, y * 12));
const FINAL = invested(30); // 226 654

const yr = (y: number) => ({en: `YEAR ${y}`, fr: `AN ${y}`, es: `AÑO ${y}`});

export const ep03: Episode = {
  id: 'ep03',
  name: 'Coffee every day vs invest it',
  kind: 'compare',
  post: {
    title: {en: 'Your daily coffee costs $226,000', fr: 'Ton café quotidien coûte 226 000 €', es: 'Tu café diario cuesta 226.000 €'},
    caption: {
      en: '$5 a day. 30 years. Same money, two very different results. Worth it? ☕👇',
      fr: '5 € par jour. 30 ans. Le même argent, deux résultats très différents. Ça vaut le coup ? ☕👇',
      es: '5 € al día. 30 años. El mismo dinero, dos resultados muy distintos. ¿Vale la pena? ☕👇',
    },
    hashtags: {
      en: '#compoundinterest #investing #money #coffee #personalfinance #wealth',
      fr: '#intérêtscomposés #investir #argent #café #financespersonnelles #épargne',
      es: '#interéscompuesto #invertir #dinero #café #finanzaspersonales #ahorro',
    },
    coverAt: 10.6,
  },
  script: {
    layout: 'columns',
    bg: 'dark',
    music: 'uplift',
    hook: {
      words: [
        {text: {en: '$5 / DAY', fr: '5 € / JOUR', es: '5 € / DÍA'}, color: C.gold},
        {text: {en: 'for 30 years', fr: 'pendant 30 ans', es: 'durante 30 años'}, small: true},
      ],
    },
    title: {en: 'Same $5 every day', fr: 'Les mêmes 5 € chaque jour', es: 'Los mismos 5 € cada día'},
    stepDur: 0.95,
    disclaimer: {
      en: 'Hypothesis: 8%/yr average return, monthly compounding. Not guaranteed, not financial advice.',
      fr: 'Hypothèse : 8 %/an en moyenne, intérêts composés mensuels. Non garanti, pas un conseil financier.',
      es: 'Hipótesis: 8 %/año de media, interés compuesto mensual. No garantizado, no es consejo financiero.',
    },
    slots: [
      {
        label: {en: '{Coffee} every day', fr: '{Café} tous les jours', es: '{Café} cada día'},
        accent: C.orange,
        look: 'average',
        main: {type: 'cups', color: C.red},
      },
      {
        label: {en: '{Invested} every day', fr: '{Investi} tous les jours', es: '{Invertido} cada día'},
        accent: C.blueLight,
        look: 'hero',
        main: {type: 'tree'},
      },
    ],
    steps: YEARS.map((y, i) => {
      const last = i === YEARS.length - 1;
      const leftPose = (['phone', 'relaxed', 'phone', 'relaxed', 'stand', 'phone', 'tired', 'sad', 'shock'] as const)[i];
      const rightPose = (['stand', 'crossArms', 'stand', 'thumbsUp', 'proud', 'stand', 'cheer', 'proud', 'victory'] as const)[i];
      return {
        label: yr(y),
        labelColor: last ? C.gold : undefined,
        dur: last ? 1.6 : undefined,
        shake: last,
        slots: [
          {
            value: spent(y),
            pose: leftPose,
            hold: i < 7 ? ('coffee' as const) : null,
            say: i === 1 ? {en: 'It’s just $5.', fr: 'C’est que 5 €.', es: 'Son solo 5 €.'} : last ? {en: 'Wait… WHAT?', fr: 'Attends… QUOI ?', es: 'Espera… ¿QUÉ?'} : undefined,
          },
          {
            value: invested(y),
            pose: rightPose,
            rain: y >= 20,
            say: i === 4 ? {en: 'Patience.', fr: 'Patience.', es: 'Paciencia.'} : undefined,
          },
        ],
      };
    }),
    outro: {
      lines: [
        {text: {en: 'A coffee costs $5.', fr: 'Un café coûte 5 €.', es: 'Un café cuesta 5 €.'}},
        {
          text: {
            en: `Or $${FINAL.toLocaleString('en-US')}.`,
            fr: `Ou ${FINAL.toLocaleString('fr-FR').replace(/ /g, ' ')} €.`,
            es: `O ${FINAL.toLocaleString('es-ES')} €.`,
          },
          color: C.green,
        },
      ],
      cta: {en: 'Still worth it? ☕', fr: 'Toujours rentable, ton café ? ☕', es: '¿Sigue valiendo la pena? ☕'},
      ctaSub: {en: 'Yes or no in the comments 👇', fr: 'Oui ou non en commentaire 👇', es: 'Sí o no en comentarios 👇'},
    },
  },
};
