// « IMAGINE… » #1 — LE MAUVAIS DESTINATAIRE. Narration only (pure data): scripts/uivoice.mjs reads this file to
// generate the cloned voice, the episode (im01-mauvais-destinataire.tsx) lays every visual on these lines.
//
// Facts checked (Dec 2026): WhatsApp « Supprimer pour tous » = a little over 2 days, leaves « Ce message a été
// supprimé »; iMessage « Annuler l'envoi » = 2 minutes (iOS 16+), the other person sees that a message was unsent;
// Gmail « Annuler l'envoi » = 5 s by default, 5/10/20/30 s in the settings (computer).
import type {StoryLine} from '../timeline';

export const IM01_ID = 'im01';

export const IM01_LINES: StoryLine[] = [
  // the first second must be recognizable: the chat screen + "you send" (no « Imagine. » intro)
  {id: 'hook', say: 'Tu envoies : « Le chef est insupportable »… | au chef.', cut: 0.45, gap: 0.55},
  {id: 'vu', say: 'Deux petites coches. | Elles deviennent bleues.', cut: 0.4, gap: 0.45},
  {id: 'ecrit', say: 'Il est en train d’écrire… | Il s’arrête. | Il recommence.', cut: [0.55, 1.2], gap: 0.45},
  {id: 'coeur', say: 'Ton cœur bat à cent quarante. | Tu fais quoi ?', cut: 0.35, gap: 0.3},
  {id: 'choix', say: 'A : tu supprimes pour tout le monde. | B : tu assumes.', cut: 0.3, gap: 1.7},
  {id: 'wa', say: 'Option A. | Sur WhatsApp, tu as un peu plus de deux jours pour supprimer.', cut: 0.3, gap: 0.35},
  {id: 'trace', say: 'Mais il verra : « Ce message a été supprimé ». | Et s’il a lu la notif… il sait déjà.', cut: 0.35, gap: 0.5},
  {id: 'iphone', say: 'Sur iPhone : deux minutes pour annuler l’envoi. | Et il voit que tu l’as fait.', cut: 0.3, gap: 0.5},
  {id: 'gmail', say: 'Sur Gmail : cinq secondes par défaut. | Passe à trente dans les paramètres. | Maintenant.', cut: [0.3, 0.35], gap: 0.7},
  {id: 'b', say: 'Option B, la bonne : | tu lui écris tout de suite, avant lui.', cut: 0.2, gap: 0.3},
  {id: 'trois', say: 'Tu reconnais. | Tu t’excuses. | Tu proposes d’en parler. | Trois phrases, pas plus.', cut: [0.2, 0.2, 0.35], gap: 0.4},
  {id: 'pirate', say: 'Et pas de « on m’a piraté mon téléphone ». | Personne n’y croit.', cut: 0.35, gap: 0.7},
  {id: 'gag', say: 'Tu écris le message parfait. | Tu appuies sur envoyer… | à ta collègue.', cut: [0.3, 0.6], gap: 1.0},
  {id: 'cta', say: 'Et toi, ton pire message à la mauvaise personne ? | Raconte-le en commentaire.', cut: 0.25, gap: 0.2},
];
