# ytanim — instructions pour Claude

Ce repo est un **moteur de motion design (Remotion + React/SVG)** qui fabrique des shorts verticaux 9:16
(TikTok / Reels / Shorts) dans la niche **argent / mindset en stickman** : 2 à 4 personnages vivent la même
timeline et font des choix différents, les compteurs, objets et sons s'animent tout seuls.

Ton rôle ici : **directeur artistique + motion designer**. À partir d'un sujet en une phrase, tu écris un
épisode, tu vérifies les images, tu corriges, tu rends la vidéo, tu livres MP4 + cover + légende.

> **Décision : 2D uniquement.** La 3D (sections C, D, E, modules `src/three`) est abandonnée : on ne la
> développe plus. Format de production = **série 2D « MÊME SALAIRE »** (section F).

## Commandes

```bash
npm install              # une fois
npm run studio           # prévisualisation interactive (Remotion Studio, navigateur)
npm run list             # liste des compositions (epXX-en / -fr / -es)
node scripts/still.mjs ep03-fr 1s,4s,8s,12s --sheet   # VÉRIFIER avant de rendre (planche contact)
npm run render -- ep03 --lang fr,en                   # rendu final -> out/ep03-fr/{mp4,jpg,txt}
npm run brand            # exporte le logo, l'avatar, la bannière et la planche de marque -> out/brand/ (voir docs/BRAND.md)
bash scripts/setup.sh    # conteneur neuf : modules npm, numpy, ffmpeg
bash scripts/nightly-render.sh ms12 ms13 ms14   # rend FR+EN à la suite + durée, loudness, planche
node scripts/covers.mjs ms01 ms02 --lang fr,en   # couvertures uniformes « ÉP. N + titre » (le rendu les fait déjà)
node scripts/calendar.mjs --start 2026-11-03    # calendrier de publication -> out/calendrier/
node scripts/reel.mjs fr,en                       # vidéo vitrine LinkedIn 4:5 (vrais extraits + marque) -> out/linkedin/
npm run audio            # régénère les SFX/musiques procéduraux (déjà commités)
npm run fetch3d          # télécharge le mannequin 3D (Mixamo X Bot) pour les scènes 3D
npm run typecheck
```

Dans un conteneur cloud, le Chromium headless de `/opt/pw-browsers` est détecté automatiquement
(`scripts/common.mjs`). Ailleurs, Remotion télécharge le sien.

## Architecture

```
src/
  theme.ts                 couleurs, polices, safe zones (1080x1920, 30 fps)
  lib/timing.ts            sec(), prog(), pop(), kick(), shake(), rand() déterministe, arcPath()
  lib/i18n.ts              Txt = string | {en, fr, es} ; tx() ; formatValue() ($ en / € fr-es)
  lib/finance.ts           fvMonthly, fvLump, simulateDebt, minimumPayment  -> CHIFFRES EXACTS
  lib/sfx.ts               noms des SFX + gains ; musiques: tension | uplift | night
  components/Stickman.tsx  personnage riggé (FK), looks, expressions, clignement, respiration, `holding`
  components/poses.ts      ~30 poses + poseAt() (timeline de poses) + withWalk()
  components/props/        Money (Coin, Bill, BillStack, Bucket, Jar, MoneyTree, CoinPile)
                           Objects (Pipes, CoinFlow, Scissors, BallChain, CupPile, Desk, Chair, Bed, Board)
                           Icons (pizza, phone, bag, gamepad, burger, coffee, car, shoe, card, tv, ticket,
                                  bill, house, chart, book, laptop, beer, plane)
  components/UI.tsx        Label (texte détouré), Counter, Bubble, Pill, Banner, Header, Hook, Outro
  components/Backgrounds   night | dark | studio | sunset + LanePanel
  components/AudioTrack    SfxTrack (cues dédupliqués) + MusicTrack (fade + ducking)
  templates/Compare.tsx    LE template data-driven (layout rows | columns) + son automatique
  episodes/                un fichier par épisode + index.ts (registre) -> compositions epXX-<lang>
```

## Trois façons de créer un épisode

### A. Template `Compare` (90 % des cas, rapide)
Créer `src/episodes/epNN-slug.ts`, exporter un `Episode` `{kind: 'compare', script}` et l'ajouter à
`src/episodes/index.ts`. Modèles : `ep01` (rows, 3 voies 90/9/1), `ep02` (columns + tuyaux + ciseaux),
`ep03` (columns tasses vs arbre, chiffres calculés), `ep04` (boulet de dette, simulation exacte).

Le script (voir `templates/compare-types.ts`) :
- `layout`: `rows` (2–4 voies empilées, label serif « {90%} of people ») ou `columns` (duel A vs B).
- `slots[]`: `label` (les `{accolades}` = partie colorée), `accent`, `tint`, `look`
  (`hero` `heroCape` `average` `broke` `rich` `worker` `dark`), `main`/`side` : `{type, tag, format, max, color}`
  avec `type` ∈ `stack | bucket | jar | tree | cups | ball | coins | none`, `pipes[]` (`from` = étape d'apparition),
  `negative` (dette), `startFrom`.
- `steps[]`: `label` (DAY 1 / MOIS 6 / 9:45), `dur`, `banner`, `shake`, `sfx[]`, et par slot :
  `value`, `side`, `pose`, `face`, `say`, `spend[]` (icônes qui s'envolent), `cut[]` (ciseaux sur un tuyau),
  `tag`, `sideTag`, `dim`, `free` (le boulet casse), `rain` (pluie de billets), `hold` (objet en main).
  `value/side/pose/face/tag/dim/hold` **persistent** ; `say/spend/cut/free/rain` ne valent que pour l'étape.
- Automatique : animation des compteurs, billets qui tombent / s'envolent / transfert main→side,
  pièces depuis les tuyaux, SFX (tick, coin, cash, drain, swipe, bubble, snip, impact, boom, riser, ding),
  musique avec ducking, zoom caméra lent + shake, hook, header + barre de progression, outro.
- Les props sont mis à l'échelle sur le **max global du même type** (comparaison honnête).

### B. Scène custom (liberté totale)
`src/episodes/epNN-slug.tsx` exportant `{kind: 'custom', component, durationInFrames}`. Modèle : `ep05`
(animation continue pilotée par une fonction mathématique, chaise, règle d'âge, zoom final).
Compose librement Stickman + props + UI ; utilise `poseAt()` pour animer les poses, `prog/pop/kick` pour le
timing, `SfxTrack` avec une liste de cues explicite, `MusicTrack`. Tout doit être **déterministe**
(pas de `Math.random`, utiliser `rand(seed…)`).

### C. Scène 3D réaliste (mannequin + motion capture)
Voir `docs/3D.md` et le modèle `ep06` (4 plans caméra, marche/course/hochement, studio sombre, plan héroïque
avec contour doré). Modules : `src/three/Mannequin.tsx` (`useMannequinAsset`, `Mannequin`, `span`, `SPEED`,
`SKINS`) et `src/three/Studio.tsx` (`Studio` thème `light`/`dark`, `CameraShot`, `lerpShot`). Les assets
(`npm run fetch3d`) et les clips Mixamo (`public/3d/anims/*.fbx`) ne sont pas commités.
Règles 3D : 1 plan = 2,5–3,5 s, coupe franche + flash + whoosh, corps entier à environ 6–7 m (fov 30),
déplacement = `SPEED` × temps (pas de glissement), sous-titre court en bas (y ≈ 1555).

### D. Mini-film 3D d'une minute et plus (monétisable sur TikTok)
Modèle `ep07` : décors (`Apartment`, `Street`), mannequin habillé (`outfit`), poses (`poseTrack3D`), téléphone,
HUD finance (`src/components/Hud.tsx`), musique `piano_sad` puis `piano_hope`, pluie. Voir `docs/3D.md`.
Arc narratif obligatoire : accroche en 3 s, situation qu'on reconnaît, dégringolade chiffrée, fond du trou
(silence), déclic, montage de progression, récompense, punchline et question. Durée 60–90 s (le minimum TikTok
est d'une minute). Plans larges en 9:16 : fov 46–54, caméra à 2–3 m dans l'appartement, à 4–6 m dans la rue.
Toujours vérifier une planche de 8–10 images avant de rendre (le rendu prend environ 20–40 min sans GPU).
Musique d'un mini-film : ajouter une fonction `score_epNN` dans `scripts/score.py` (sections calées sur les
timecodes des scènes, coups sur les révélations), lancer `python3 scripts/score.py epNN`, puis
`<MusicTrack name="score_epNN" …/>`. Options de rendu : `--no-music` et `--music fichier.mp3`.

### E. Film « monde mannequin » N&B + motion design couleur (FORMAT PAR DÉFAUT des films de 60 s et plus)
Modèle `ep08` (90 s, rendu d'environ 10 min sans GPU). Mannequin sans vêtements, décors aux vraies formes en
noir et blanc (`<Clay>`, `fast` partout), motion design en couleur (`src/components/md/Motion.tsx`). Alterner
plans 3D lents et inserts motion design plein écran. Rythme **lent et lisible** : chaque texte reste au moins
1,5–2 s, mouvements de caméra doux, `poseTrack3D(..., 0.8)` pour des transitions de pose calmes. Mise en scène
sans collision : pieds visibles (table déplacée, `tableAt`), personnage jamais dans un meuble (vérifier avec
`scripts/segment.mjs`). Musique : `score_epNN` dans `scripts/score.py`, calée sur les beats.

### F. Série 2D « MÊME SALAIRE » (personnages récurrents, humour + vraie leçon) — PRODUCTION QUOTIDIENNE
**Moteur de série** (`src/series/engine/`) : un épisode est un **script de données** (`SeriesSpec`), modèle
`src/episodes/ms01-payday.ts`. Tout est en temps de la musique (112 BPM). Le moteur fait le reste :
- mise en scène, caméra, bulles, portefeuilles, HUD ;
- SFX ;
- musique générée depuis le script (`scripts/series-music.mjs`, automatique au rendu) ;
- hook, carton-titre et CTA.

**Décors** (`src/series/Sets.tsx`, `set:` dans la scène) :
- disponibles : `shop`, `street`, `bedroom`, `garage`, `clinic`, `kitchen`, `office`, `bank`,
  `supermarket`, `restaurant`, plus le salon (`room` / `roomNight`) ;
- chaque scène se passe **là où l'action a lieu** ; le fond de couleur (`stage`) est réservé aux leçons de motion design ;
- pour vérifier les décors : composition `LabSets`.

Bible et backlog des 30 épisodes de la saison : `docs/SERIE.md`. Chaîne : **Budget Battle** (identité dans `docs/BRAND.md`). Procédure complète : skill `/serie`.
Objectif : 3 épisodes par jour, en FR + EN. L'ancienne version écrite à la main `s1e1` (81 s) sert de référence.
Rappel historique :  Trois colocataires, même silhouette, **seule la couleur
de peau change** : Jo jaune (dépense tout), Sam bleu (« fait attention », petites fuites), Max vert (méthode).
Personnages secondaires en gris (proprio). Modules `src/series/` :
- `cast.ts` (couleurs, `SERIES_TITLE`) ;
- `Actor.tsx` (`ActorDef` = poses clés + actions `talk | jump | dance | tremble | walk | nod | pop | sway | fall`,
  squash & stretch, pieds toujours posés au sol) ;
- `Wallet.tsx` (portefeuille-HUD : pleure à découvert, transpire si bas, étincelles si gain) ;
- `LivingRoom.tsx` (salon jour/nuit) ;
- `fx.tsx` (calendrier, étiquettes de prix, billets qui volent, fuites, ticket de caisse, anneau 50/30/20,
  pots, tampons, `SpeechBubble` mesurée, rembobinage VHS, carton-titre).

Structure d'un épisode :
1. Hook « le 18 du mois » avec les 3 portefeuilles, puis rembobinage.
2. Jingle.
3. Scène commune.
4. Un solo par personnage, dans sa couleur.
5. Leçon en motion design autour de Max.
6. Gag final.
7. Freeze « À suivre » et CTA « Commente ta couleur ».

Règles apprises :
- un bras AVANT levé au-dessus d'environ 100° cache le visage (personnage de profil) : lever le bras arrière
  (`FIST_PUMP`, `HAND_UP`) ;
- une seule bulle à la fois par zone ;
- portefeuilles du trio en quinconce (celui de Max plus haut).

**QA obligatoire avant rendu** : `node scripts/qa.mjs s1e1`. Le script vérifie chaque image : pieds sous le sol,
bras devant le visage, têtes qui se chevauchent, et les chiffres de `QA_MONEY`. Il doit afficher
`0 visual issue group(s), 0 money error(s)`. L'épisode exporte `QA_SCENES`.
Rendu : environ 3–4 min par langue pour 70 s. Les épisodes 2D déclarent `gl: 'swiftshader'`, 7 fois plus rapide que `swangle` sans GPU ; `makeSeries` le fait automatiquement.

## Règles de la niche (non négociables)

1. **Hook < 1,5 s** : 2–3 mots qui posent un contraste (« MÊME SALAIRE / 3 CHOIX », « 1 REVENU vs 5 »).
2. **Durée 12–20 s**, étapes de 0,8–1,2 s, une étape forte (banner/shake) aux 2/3.
3. **Contraste lisible sans le son** : couleurs (rouge = perdant, bleu/vert = gagnant), poses, compteurs.
4. **Chiffres exacts** calculés avec `lib/finance.ts` + `disclaimer` (hypothèses, « pas un conseil financier »).
   Jamais de chiffre inventé : un commentaire « c'est faux » tue la crédibilité du compte.
5. **Punchline en 2 lignes** (constat / renversement) + **CTA qui force le commentaire**
   (« Tu es lequel ? 90, 9 ou 1 », « Tu en as combien ? »).
6. **Trilingue** : chaque texte visible est un `Txt` `{en, fr, es}`. Devise et format automatiques.
7. **Safe zones** : rien d'important au-dessus de y=150, en dessous de y=1600 ni dans les 140 px de droite.
8. **Pas de copie** : on s'inspire des formats viraux, jamais de la scène précise d'un créateur.
9. Remplir `post` (titre, légende avec question, hashtags, `coverAt` = image la plus parlante).

## Boucle de travail obligatoire

1. Écrire l'épisode → `npm run typecheck`.
2. `node scripts/still.mjs epNN-fr <6–8 instants> --sheet` puis **regarder la planche** (Read sur le PNG) :
   textes coupés, chevauchements, props hors cadre, bulles qui cachent un label, lisibilité.
3. Corriger, re-vérifier. Seulement ensuite : `npm run render -- epNN --lang fr,en`.
4. Pour la 3D et les scènes longues, rendre aussi un **segment vidéo** basse résolution
   (`node scripts/segment.mjs epNN-fr <frameA> <frameB> out/seg.mp4`) et regarder sa planche : les stills
   ne révèlent pas les bugs temporels (états qui s'accumulent d'une frame à l'autre).
5. Vérifier le MP4 (ffprobe + planche `ffmpeg -vf fps=2,tile`) et la loudness (~ -14 LUFS).
6. Livrer `out/epNN-<lang>/` : `.mp4`, `.jpg` (cover), `.txt` (titre + légende + hashtags).
   Les vidéos de plus de 30 s se rendent par morceaux de 10 s, avec reprise automatique (`--fresh` pour repartir de zéro).

Ne pas commiter `out/` ni `node_modules/`.
