import {C} from '../theme';
import type {Episode} from './types';

// 1 income vs 5 incomes. Both start with the same job; one builds extra income streams.
// Then the layoff hits both. Expenses 2 200/month, job 2 500/month.

const pipesLeft = [
  {label: {en: 'JOB', fr: 'EMPLOI', es: 'EMPLEO'}, color: C.steelLight},
  {label: 'FREELANCE', color: C.purple, from: 1},
  {label: 'YOUTUBE', color: C.red, from: 2},
  {label: {en: 'INVESTMENTS', fr: 'PLACEMENTS', es: 'INVERSIONES'}, color: C.green, from: 3},
  {label: {en: 'SHOP', fr: 'BOUTIQUE', es: 'TIENDA'}, color: C.gold, from: 4},
];

export const ep02: Episode = {
  id: 'ep02',
  name: '1 income vs 5 incomes (layoff)',
  kind: 'compare',
  post: {
    title: {en: '1 income vs 5 incomes… then the layoff', fr: '1 revenu vs 5 revenus… puis le licenciement', es: '1 ingreso vs 5 ingresos… y llega el despido'},
    caption: {
      en: 'Same job, same salary. One of them built more pipes. How many incomes do you have? 👇',
      fr: 'Même job, même salaire. Un seul a construit d’autres tuyaux. Tu as combien de revenus ? 👇',
      es: 'Mismo trabajo, mismo sueldo. Solo uno construyó más tuberías. ¿Cuántos ingresos tienes? 👇',
    },
    hashtags: {
      en: '#sidehustle #multipleincomes #money #layoff #financialfreedom #mindset',
      fr: '#revenuspassifs #sidebusiness #argent #licenciement #libertéfinancière #entrepreneur',
      es: '#ingresospasivos #dinero #emprendimiento #despido #libertadfinanciera #mentalidad',
    },
    coverAt: 8.6,
  },
  script: {
    layout: 'columns',
    bg: 'studio',
    music: 'night',
    hook: {
      words: [
        {text: {en: '1 INCOME', fr: '1 REVENU', es: '1 INGRESO'}, color: C.steelLight},
        {text: 'vs', small: true},
        {text: {en: '5 INCOMES', fr: '5 REVENUS', es: '5 INGRESOS'}, color: C.blueLight},
      ],
    },
    title: {en: 'Same job · same salary', fr: 'Même job · même salaire', es: 'Mismo trabajo · mismo sueldo'},
    stepDur: 1.0,
    slots: [
      {
        label: {en: '{5} incomes', fr: '{5} revenus', es: '{5} ingresos'},
        accent: C.blueLight,
        look: 'hero',
        main: {type: 'bucket'},
        pipes: pipesLeft,
      },
      {
        label: {en: '{1} income', fr: '{1} revenu', es: '{1} ingreso'},
        accent: C.steelLight,
        look: 'average',
        main: {type: 'bucket'},
        pipes: [{label: {en: 'JOB', fr: 'EMPLOI', es: 'EMPLEO'}, color: C.steelLight}],
      },
    ],
    steps: [
      {label: {en: 'MONTH 1', fr: 'MOIS 1', es: 'MES 1'}, slots: [{value: 300}, {value: 300, pose: 'relaxed'}]},
      {
        label: {en: 'MONTH 3', fr: 'MOIS 3', es: 'MES 3'},
        slots: [{value: 1100, pose: 'think', say: {en: 'Side project…', fr: 'Projet perso…', es: 'Proyecto…'}}, {value: 900}],
      },
      {
        label: {en: 'MONTH 6', fr: 'MOIS 6', es: 'MES 6'},
        slots: [{value: 3400, pose: 'stand'}, {value: 1800, pose: 'crossArms', say: {en: 'Why bother?', fr: 'À quoi bon ?', es: '¿Para qué?'}}],
      },
      {label: {en: 'MONTH 9', fr: 'MOIS 9', es: 'MES 9'}, slots: [{value: 6900, pose: 'thumbsUp'}, {value: 2700, pose: 'relaxed'}]},
      {label: {en: 'MONTH 12', fr: 'MOIS 12', es: 'MES 12'}, slots: [{value: 11800, pose: 'proud'}, {value: 3600}]},
      {
        label: {en: 'LAYOFF DAY', fr: 'LICENCIEMENT', es: 'DESPIDO'},
        labelColor: C.red,
        dur: 1.5,
        banner: {en: 'LAYOFF', fr: 'VIRÉ', es: 'DESPEDIDO'},
        shake: true,
        slots: [
          {cut: [0], pose: 'stand', say: {en: 'Still 4 left.', fr: 'Il en reste 4.', es: 'Me quedan 4.'}},
          {cut: [0], pose: 'handsOnHead', say: {en: 'WHAT?!', fr: 'QUOI ?!', es: '¿¡QUÉ!?'}},
        ],
      },
      {label: {en: 'MONTH 13', fr: 'MOIS 13', es: 'MES 13'}, slots: [{value: 12900, pose: 'relaxed'}, {value: 1400, pose: 'sad'}]},
      {
        label: {en: 'MONTH 14', fr: 'MOIS 14', es: 'MES 14'},
        slots: [{value: 14000}, {value: 0, pose: 'kneel', say: {en: 'Savings gone…', fr: 'Plus d’épargne…', es: 'Sin ahorros…'}}],
      },
      {
        label: {en: 'MONTH 18', fr: 'MOIS 18', es: 'MES 18'},
        labelColor: C.gold,
        dur: 1.3,
        slots: [{value: 18400, pose: 'cheer'}, {value: 0, pose: 'floorSit', dim: true}],
      },
    ],
    outro: {
      lines: [
        {text: {en: 'One income is a risk.', fr: 'Un seul revenu, c’est un risque.', es: 'Un solo ingreso es un riesgo.'}},
        {text: {en: 'Many incomes are freedom.', fr: 'Plusieurs, c’est la liberté.', es: 'Varios son libertad.'}, color: C.blueLight},
      ],
      cta: {en: 'How many do you have?', fr: 'Tu en as combien ?', es: '¿Cuántos tienes tú?'},
      ctaSub: {en: 'Comment your number 👇', fr: 'Donne ton chiffre en commentaire 👇', es: 'Comenta tu número 👇'},
    },
  },
};
