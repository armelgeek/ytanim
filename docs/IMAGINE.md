# IMAGINE… — série narrée en français (voix clonée)

Situations gênantes du quotidien, racontées à la 2ᵉ personne (« Tu envoies… »), drôles mais avec une vraie leçon.
Code : `src/uistory/`. Modèle : `im01` (Le mauvais destinataire).

## Style (validé sur les planches de référence)

- BD propre : fond blanc, aplats, trait noir d'épaisseur constante (7–8 px à l'écran), **aucune ombre portée**.
- Gros personnages « beans » (`Bean.tsx`, options `flat`, `ext`, `line`, `part`, `item`, IK `reach()`) :
  TOI orange (mèche), SARAH menthe (chignon, cils), LE CHEF lavande (cravate, petits crocs).
- Décor réel et minimal (`Office.tsx`) : open space, bureau avant beige à tiroirs, chaises bleues, bureau du chef au
  fond (papiers, ordinateur), horloge. Effets BD : vibrations, traits de choc, souffle, « … », bulles.
- L'histoire passe par le **jeu** (expressions, regards, gestes) et les **gros plans** du téléphone (`Comic.tsx` :
  pouce qui appuie, coches, menu d'appui long, notification, réglages sur l'ordinateur).
- **Peu d'incrustations** (pas comme Budget Battle) : sous-titres karaoké, une bulle de question, pastilles A/B, une
  petite étiquette de délai par appli. Pas de tampons, de jauges, de bannières ni de loupes géantes.
- Plans, avec une coupe franche sur un mot de la narration :
  - plan large (les 3 personnages) ;
  - plan à deux (TOI + le chef) ;
  - gros plan de TOI (sans les autres) ;
  - insert téléphone (œil de TOI à gauche, pouce en bas à droite) ;
  - « peek » (TOI derrière son téléphone, l'écran face caméra).

## Fabrication

1. Narration : `episodes/imNN.script.ts` (lignes + points de coupe). Ne la changer qu'avec l'accord de l'utilisateur.
2. Mise en scène : `episodes/imNN-*.tsx`. Les battements sont ancrés sur les mots (`TL.word(id, mot)`), avec une liste
   de plans `SHOTS` et l'état des personnages par fenêtre de temps.
3. Planches : `node scripts/still.mjs imNN-fr 0.3s,3s,… --sheet`. Copier la planche avant d'en refaire une (même nom de
   fichier).
4. Voix : `node scripts/uivoice.mjs imNN`. ElevenLabs, environ 1 crédit par caractère, cache par ligne, clé injectée par
   le proxy. Les mp3 de la voix clonée ne sont pas commités.
5. Rendu : `npm run render -- imNN --lang fr`.
