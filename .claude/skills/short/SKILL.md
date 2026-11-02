---
name: short
description: Crée un short viral 9:16 (stickman argent/mindset) de A à Z avec le moteur ytanim — idée, script, vérification visuelle, rendu FR/EN/ES, légende. Utiliser quand l'utilisateur demande une nouvelle vidéo, un nouvel épisode ou donne juste un sujet (« fais-en une sur le Livret A vs ETF »).
---

# /short <sujet ou rien>

Lis d'abord `CLAUDE.md` (architecture + règles de la niche).

1. **Angle** — si aucun sujet n'est donné, pioche dans `docs/STRATEGIE.md` (backlog). Propose 3 angles
   en une ligne chacun (hook + contraste + punchline) et choisis le plus fort (contre-intuitif, chiffrable,
   identifiable). Pas besoin d'attendre une validation sauf si l'utilisateur l'a demandé.
2. **Chiffres** — calcule tout avec `src/lib/finance.ts` (ou une fonction locale exacte) ; note les
   hypothèses dans `disclaimer`.
3. **Format** — template `Compare` (`rows` pour 3 profils 90/9/1, `columns` pour un duel), scène custom
   si l'idée a besoin d'une mise en scène propre (voir `ep05`), ou **3D mocap** (voir `ep06` + `docs/3D.md`)
   pour les sujets mouvement / discipline / sport. 8 à 10 étapes ou 4 plans, 12–20 s.
4. **Écriture** — `src/episodes/epNN-slug.ts(x)` + ajout dans `src/episodes/index.ts`. Textes `{en, fr, es}`.
   Remplis `post` (titre, légende avec question, hashtags par langue, `coverAt`).
5. **Vérification visuelle** — `npm run typecheck` puis
   `node scripts/still.mjs epNN-fr 0.8s,<…>,<fin-1s> --sheet` et lis la planche. Corrige tout texte coupé,
   chevauchement, prop hors cadre. Recommence jusqu'à ce que ce soit propre.
6. **Rendu** — `npm run render -- epNN --lang fr,en` (ajoute `es` si demandé).
7. **Livraison** — donne les chemins `out/epNN-<lang>/epNN-<lang>.mp4`, la cover `.jpg` et le contenu du
   `.txt` (titre + légende + hashtags) prêt à coller. Commite le nouvel épisode (pas `out/`).
