import {C} from '../theme';
import type {Episode} from './types';

// 90% / 9% / 1% — same salary, three habits. Hypothesis: 400/month saved vs invested at 8%/yr.
// FV(400/month, 8%/yr) : 1y 4 980 · 5y 29 390 · 10y 73 180 · 20y 235 600

export const ep01: Episode = {
  id: 'ep01',
  name: 'Same salary, 3 choices (90/9/1)',
  kind: 'compare',
  post: {
    title: {en: 'Same salary. 3 choices. 20 years later…', fr: 'Même salaire. 3 choix. 20 ans plus tard…', es: 'Mismo sueldo. 3 decisiones. 20 años después…'},
    caption: {
      en: 'Same paycheck, completely different life. Which one are you? Comment 90, 9 or 1 👇',
      fr: 'Même salaire, vie complètement différente. Tu es lequel ? Commente 90, 9 ou 1 👇',
      es: 'Mismo sueldo, vida totalmente distinta. ¿Cuál eres? Comenta 90, 9 o 1 👇',
    },
    hashtags: {
      en: '#money #personalfinance #investing #mindset #financialfreedom #stickman',
      fr: '#argent #financespersonnelles #investir #mindset #libertéfinancière #épargne',
      es: '#dinero #finanzaspersonales #invertir #mentalidad #libertadfinanciera #ahorro',
    },
    coverAt: 12.2,
  },
  script: {
    layout: 'rows',
    bg: 'night',
    music: 'tension',
    hook: {
      words: [
        {text: {en: 'SAME', fr: 'MÊME', es: 'MISMO'}},
        {text: {en: 'SALARY', fr: 'SALAIRE', es: 'SUELDO'}, color: C.gold},
        {text: {en: '3 CHOICES', fr: '3 CHOIX', es: '3 DECISIONES'}, color: C.blueLight},
      ],
    },
    title: {en: 'Same salary · $2,000/month', fr: 'Même salaire · 2 000 €/mois', es: 'Mismo sueldo · 2.000 €/mes'},
    stepDur: 1.0,
    disclaimer: {
      en: 'Hypothesis: 400/month, 8%/yr average return. Not financial advice.',
      fr: 'Hypothèse : 400 €/mois, 8 %/an en moyenne. Pas un conseil financier.',
      es: 'Hipótesis: 400 €/mes, 8 %/año de media. No es consejo financiero.',
    },
    slots: [
      {
        label: {en: '{90%} of people', fr: '{90 %} des gens', es: '{90%} de la gente'},
        accent: C.red,
        tint: '#3d1418',
        look: 'average',
        main: {type: 'stack'},
      },
      {
        label: {en: '{9%} of people', fr: '{9 %} des gens', es: '{9%} de la gente'},
        accent: C.gold,
        tint: '#3b2f10',
        look: 'worker',
        main: {type: 'stack'},
        side: {type: 'jar', tag: {en: 'SAVINGS', fr: 'ÉPARGNE', es: 'AHORRO'}, format: 'money', tagColor: C.gold},
      },
      {
        label: {en: '{1%} of people', fr: '{1 %} des gens', es: '{1%} de la gente'},
        accent: C.blueLight,
        tint: '#0f2147',
        look: 'heroCape',
        main: {type: 'stack'},
        side: {type: 'tree', tag: {en: 'INVESTED', fr: 'INVESTI', es: 'INVERTIDO'}, format: 'money', tagColor: C.blueLight},
      },
    ],
    steps: [
      {
        label: {en: 'PAYDAY', fr: 'JOUR DE PAIE', es: 'DÍA DE PAGO'},
        labelColor: C.green,
        dur: 1.1,
        slots: [{value: 2000, pose: 'cheer'}, {value: 2000, pose: 'thumbsUp'}, {value: 2000, pose: 'stand'}],
      },
      {
        label: {en: 'DAY 1', fr: 'JOUR 1', es: 'DÍA 1'},
        slots: [
          {value: 1300, pose: 'spend', spend: ['phone', 'shoe']},
          {value: 1600, side: 400, pose: 'stand'},
          {value: 1600, side: 400, pose: 'point'},
        ],
      },
      {
        label: {en: 'DAY 15', fr: 'JOUR 15', es: 'DÍA 15'},
        slots: [
          {value: 500, pose: 'throw', spend: ['pizza', 'gamepad', 'beer']},
          {value: 900, pose: 'spend', spend: ['pizza', 'bag']},
          {value: 1000, pose: 'think', spend: ['book']},
        ],
      },
      {
        label: {en: 'DAY 30', fr: 'JOUR 30', es: 'DÍA 30'},
        slots: [
          {value: 0, pose: 'shock', spend: ['ticket', 'burger'], say: {en: 'Already?!', fr: 'Déjà ?!', es: '¿¡Ya!?'}},
          {value: 100, pose: 'stand'},
          {value: 150, pose: 'stand'},
        ],
      },
      {
        label: {en: 'MONTH 6', fr: 'MOIS 6', es: 'MES 6'},
        slots: [
          {value: 0, pose: 'sad', say: {en: 'Next month…', fr: 'Le mois prochain…', es: 'El mes que viene…'}},
          {side: 2400},
          {side: 2480, pose: 'crossArms'},
        ],
      },
      {
        label: {en: 'YEAR 1', fr: 'AN 1', es: 'AÑO 1'},
        slots: [{value: -800, pose: 'tired', spend: ['card']}, {side: 4800, pose: 'thumbsUp'}, {side: 4980, pose: 'proud'}],
      },
      {
        label: {en: 'YEAR 5', fr: 'AN 5', es: 'AÑO 5'},
        slots: [
          {value: -3200, pose: 'kneel', say: {en: 'How?!', fr: 'Comment ?!', es: '¿¡Cómo!?'}},
          {side: 24000},
          {side: 29390, rain: true},
        ],
      },
      {
        label: {en: 'YEAR 10', fr: 'AN 10', es: 'AÑO 10'},
        slots: [{value: -5600, pose: 'floorSit'}, {side: 48000, pose: 'crossArms'}, {side: 73180, pose: 'cheer', rain: true}],
      },
      {
        label: {en: 'YEAR 20', fr: 'AN 20', es: 'AÑO 20'},
        labelColor: C.gold,
        dur: 1.5,
        shake: true,
        slots: [
          {value: -9000, dim: true},
          {side: 96000, say: {en: 'Safe.', fr: 'Tranquille.', es: 'Tranquilo.'}},
          {side: 235600, pose: 'victory', rain: true, say: {en: 'Free.', fr: 'Libre.', es: 'Libre.'}},
        ],
      },
    ],
    outro: {
      lines: [
        {text: {en: 'Saving protects you.', fr: "L'épargne te protège.", es: 'Ahorrar te protege.'}},
        {text: {en: 'Investing frees you.', fr: "L'investissement te libère.", es: 'Invertir te libera.'}, color: C.blueLight},
      ],
      cta: {en: 'Which one are you? 90, 9 or 1?', fr: 'Tu es lequel ? 90, 9 ou 1 ?', es: '¿Cuál eres? ¿90, 9 o 1?'},
      ctaSub: {en: 'Comment below 👇', fr: 'Réponds en commentaire 👇', es: 'Comenta abajo 👇'},
    },
  },
};
