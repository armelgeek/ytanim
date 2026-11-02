---
name: serie
description: Produit un ou plusieurs épisodes de la série MÊME SALAIRE (Jo jaune, Sam bleu, Max vert) avec le moteur de série — script en temps musicaux, chiffres exacts, QA image par image, rendu FR + EN, légendes. Utiliser quand l'utilisateur demande « le prochain épisode », « les 3 épisodes du jour », un épisode sur un sujet, ou la suite de la série.
---

# /serie [numéro(s) ou sujet]

Lis `docs/SERIE.md` (bible + backlog) et le modèle `src/episodes/ms01-payday.ts`.

1. **Choisir** : sans argument, prends les prochains épisodes du backlog qui n'existent pas encore dans
   `src/episodes/msNN-*.ts` (3 si on demande « les épisodes du jour »).
2. **Écrire** `src/episodes/msNN-slug.ts` : un `SeriesSpec`. Tout est en **temps de la musique** (1 temps = 0,536 s).
   - Hook : `label` (le jour J), `question`, `rewind`.
   - **Varier la FORME** (voir `docs/SERIE.md`) : pas deux épisodes de suite avec la même structure
     (trio, histoire d'un seul personnage, duel, jeu télé, journal…), ni la même ouverture
     (`hook.set` / `hook.cast` / `hook.style`), ni la même question finale (`cta`).
   - **Temps de lecture** : le moteur allonge les textes, mais il faut prévoir les scènes assez longues ;
     `qa.mjs` refuse tout texte trop bref.
   - **Varier les lieux** : chaque solo se passe dans un décor lié à l'action (`shop`, `street`, `bedroom`,
     `garage`, `clinic`, `kitchen`, `office`, `bank`, `supermarket`, `restaurant`). Le `stage` coloré est
     réservé à la leçon. Deux épisodes de suite ne doivent pas réutiliser les mêmes décors aux mêmes moments.
   - 5 à 7 scènes : `room` / `roomNight` (trio, `guest` gris), décor ou `stage` solo
     (`itemStyle: 'spree' | 'leak' | 'quick'`, `jars`, `transfers`, `receipt`), leçon
     (`ring`, `cards`, `notif`, `reveal`, `stamps`), gag avec `sting` + `freeze`.
   - **Rythme** : une action toutes les 1 à 1,5 temps, une réplique de 2 à 2,6 temps, jamais deux bulles au même endroit.
   - **Chiffres** : calculer avec `src/lib/finance.ts`, renseigner `start` et `expect` (soldes de fin), `disclaimer`.
   - Textes `{en, fr, es}` (currency en $ pour en). `post` : titre, légende avec question, hashtags, `coverAt: 1.6`.
   - Ajouter l'épisode à `src/episodes/index.ts`.
3. **QA** : `npx tsc --noEmit` puis `node scripts/qa.mjs msNN` → doit afficher
   `0 visual issue group(s), 0 money error(s)`. Corriger la mise en scène (positions `x`, poses, timing)
   jusqu'à zéro.
4. **Planche** : `node scripts/still.mjs msNN-fr <8 instants clés> --sheet` et **regarde-la** : texte coupé,
   bulles qui se chevauchent, tampon qui cache un texte, bras devant un visage.
5. **Rendu** : `npm run render -- msNN --lang fr,en`. La musique est générée depuis le script
   (`scripts/series-music.mjs`). Vérifie la durée et la loudness (environ -14 LUFS).
6. **Livrer** les `out/msNN-<lang>/{mp4,jpg,txt}` (SendUserFile) et commiter le script (pas `out/`).
