// « IMAGINE… » #1 (French narrated series, cloned voice) — see src/uistory/ and docs/IMAGINE.md
import {IM01_FRAMES, Im01, Im01Audio} from '../uistory/episodes/im01-mauvais-destinataire';
import type {Episode} from './types';

export const im01: Episode = {
  kind: 'custom',
  id: 'im01',
  name: 'Imagine #1 — Le mauvais destinataire',
  langs: ['fr'],
  component: Im01,
  audio: Im01Audio,
  durationInFrames: IM01_FRAMES,
  gl: 'swiftshader',
  concurrency: 4,
  post: {
    title: {en: 'You sent it… to the boss', fr: 'Tu envoies ça… au chef 😬', es: 'Lo mandas… al jefe'},
    caption: {
      en: '',
      fr: 'Le message part… dans la mauvaise conversation. Les vrais délais pour l’effacer (WhatsApp : un peu plus de 2 jours, iPhone : 2 min, Gmail : jusqu’à 30 s) et la phrase qui sauve. Et toi, ton pire message à la mauvaise personne ? 👇',
      es: '',
    },
    hashtags: {en: '', fr: '#situationgenante #gênant #imagine #astuce #whatsapp #iphone #travail #humour #apprendresurtiktok', es: ''},
    coverAt: 4.6,
  },
};
