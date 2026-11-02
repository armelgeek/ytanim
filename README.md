# ytanim : shorts viraux en motion design, écrits par Claude

Moteur **Remotion (React + SVG)** qui transforme un petit script de données en vidéo verticale **1080×1920**
prête à poster sur TikTok, Reels et Shorts. Il cible la niche **argent / mindset en stickman** (« 90 % des gens vs
1 % », « 1 revenu vs 5 », « même dette, 2 stratégies »…).

- 🧍 **Stickman riggé** : cinématique directe, une trentaine de poses, 9 expressions, clignements, respiration,
  écharpe/cape/lunettes/cravate, objet en main.
- 💸 **Props animés** : billets, liasses, seaux, bocal d'épargne, arbre à billets, tuyaux de revenus + ciseaux,
  boulet de dette, tasses de café, une vingtaine d'icônes de dépenses…
- 🎛️ **Template `Compare`** : layout en voies (90/9/1) ou en duel (A vs B). Compteurs, particules, poses,
  bulles, caméra et **sound design automatiques** à partir des chiffres.
- 🎨 **Scènes custom** pour une liberté totale (exemple : `ep05`).
- 🧊 **3D réaliste** : mannequin animé en **motion capture** (marche, course, hochement de tête… et les
  environ 2 500 animations Mixamo : boxe, pompes, danse), studio photo virtuel clair ou sombre, caméra
  cinématique (exemple : `ep06`). Voir [`docs/3D.md`](docs/3D.md).
- 🏙️ **Décors réalistes + mannequin habillé** : appartement (jour, golden hour, nuit) et rue (boutiques,
  banque, distributeur, lampadaires, pluie), avec de vrais vêtements 3D (sweat, jean, t-shirt, jogging, chemise,
  chino) et des poses (assis, téléphone, tête dans les mains…). Ça permet des **mini-films de plus d'une minute**
  pour le programme de rémunération TikTok (exemple : `ep07`).
- 🔊 **Audio 100 % procédural** (16 SFX + 3 musiques, aucun droit d'auteur), normalisé à **-14 LUFS**.
- 🌍 **FR / EN / ES** depuis le même script (devise et format de nombres automatiques).
- 🧮 **Chiffres exacts** : intérêts composés et amortissement de dette sont calculés, pas inventés.
- 📦 Chaque rendu livre le **MP4**, la **cover JPG** et un **TXT** (titre, légende, hashtags).

## Démarrage

```bash
npm install
npm run fetch3d                      # uniquement pour les scènes 3D (ep06)
npm run studio                       # prévisualiser et éditer dans le navigateur
npm run list                         # voir les épisodes
npm run render -- ep01 --lang fr     # rendu -> out/ep01-fr/ep01-fr.mp4 (+ .jpg + .txt)
npm run render -- all --lang fr,en   # tout rendre
node scripts/still.mjs ep03-fr 2s,6s,10s --sheet   # planche d'images pour vérifier sans rendre
```

Musique : `--no-music` (pour ajouter un son tendance TikTok) ou `--music mon-morceau.mp3` (ta musique sous licence).
Les mini-films ont une bande originale composée sur leur montage (`python3 scripts/score.py ep07`).

Prérequis : Node 18+, ffmpeg, Python 3 + numpy (uniquement pour régénérer l'audio : `npm run audio`).

## Épisodes inclus

| id | Format | Sujet |
|---|---|---|
| `ep01` | voies 90/9/1 | Même salaire, 3 choix → 20 ans plus tard |
| `ep02` | duel + tuyaux | 1 revenu vs 5 revenus… puis le licenciement |
| `ep03` | duel | 5 €/jour de café vs 5 €/jour investis (30 ans) |
| `ep04` | duel + boulet | Crédit 5 000 € : paiement minimum (≈ 20 ans) vs 250 €/mois (26 mois) |
| `ep05` | scène custom | Investir de 25 à 35 ans vs de 35 à 65 ans |
| `ep06` | **3D mocap** | Discipline : jour 1 → jour 365 (marche, course, plan héroïque) |
| `ep08` | **film 90 s, monde mannequin N&B + motion design couleur** (format recommandé, rendu ≈ 10 min sans GPU) | Même histoire : compteurs qui roulent, app bancaire qui se vide, carte de crédit, équation, courbe de croissance |
| `ep07` | **mini-film 3D, 77 s** (variante couleur habillée, rendu lent) | « Il gagnait 2 000 € par mois… » : appartement + rue, mannequin habillé, pluie, distributeur, notifications bancaires, 10 % investis → 10 ans plus tard (format TikTok 1 min+, monétisable) |

## Créer une nouvelle vidéo avec Claude

Dans Claude Code, à la racine du repo :

```
/short Livret A vs ETF monde sur 20 ans
```

Claude suit `CLAUDE.md` : choix de l'angle, chiffres calculés, script, planche de vérification, corrections,
rendu FR/EN, puis livraison du MP4, de la cover et de la légende. Le backlog d'idées et la stratégie de
publication sont dans [`docs/STRATEGIE.md`](docs/STRATEGIE.md).

Pour écrire un épisode à la main, copie `src/episodes/ep03-coffee.ts`, change les chiffres et les textes, puis
ajoute-le dans `src/episodes/index.ts`.

## Structure

```
src/theme.ts            design tokens (couleurs, polices, safe zones)
src/lib/                timing, i18n, finance, sfx, fonts
src/components/         Stickman, poses, props/, UI (textes, compteurs, bulles…), fonds, audio
src/templates/Compare   template data-driven
src/episodes/           1 fichier = 1 épisode (+ index.ts)
scripts/                render.mjs, still.mjs, gen_audio.py
public/                 polices (OFL), sfx/*.wav, music/*.mp3 (générés)
docs/STRATEGIE.md       niche, recette virale, publication, monétisation, 30 idées
```

Polices : Lilita One, DM Serif Display, Inter (SIL Open Font License). L'audio est généré par
`scripts/gen_audio.py`.
