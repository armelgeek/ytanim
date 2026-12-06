# Identité de la chaîne : BUDGET BATTLE

**Nom de la chaîne : BUDGET BATTLE**, le même en français, en anglais et en espagnol (« budget » et « battle » se
comprennent partout). La série à l'intérieur s'appelle **MÊME SALAIRE / SAME SALARY** : c'est le titre affiché dans les
épisodes et le slogan. Les fichiers sont générés par le code (`src/brand/Brand.tsx`) : `npm run brand` les exporte
dans `out/brand/`.

## Nom et pseudos

| Compte | Pseudo | Variantes si pris |
|---|---|---|
| EN | **`@budget.battle1`** (compte TikTok créé, publié via Zernio) | — |
| FR | **`@budgetbattle_fr`** | `@budgetbattlefr` |
| ES (plus tard) | **`@budgetbattle_es`** | `@budgetbattlees` |

Nom affiché « Budget Battle » sur tous les comptes. Le pseudo de chaque langue est affiché sur l'écran de fin des
épisodes : il se règle dans `CHANNEL.handle` (`src/series/cast.ts`).

Prendre le même pseudo sur TikTok, YouTube et Instagram. Hashtag de marque : `#budgetbattle` (déjà dans les
légendes de tous les épisodes).

Pourquoi ce nom :
- le mot **budget** dit tout de suite que la chaîne parle d'argent ;
- **battle** décrit le format : trois colocs, même salaire, qui gère le mieux ? ;
- un seul nom pour toutes les langues : même logo, même bannière, la marque grandit sur tous les comptes à la fois ;
- il se décline : « Budget Battle #12 : la voiture neuve ».

**Un compte par langue** (FR et EN séparés) : TikTok pousse une vidéo vers le public de sa langue ; mélanger
les deux langues sur un même compte casse les statistiques et le ciblage.

## Slogan

- FR : **Même salaire. Pas la même fin de mois.**
- EN : **Same salary. Not the same end of the month.**
- ES : **Mismo sueldo. No el mismo fin de mes.**

## Bio (80 caractères maximum sur TikTok)

- FR (72) : `Même salaire. Pas la même fin de mois. 🟡🔵🟢 Tu es lequel ? 1 épisode/jour`
- EN (76) : `Same salary. Not the same end of the month. 🟡🔵🟢 Which one are you? Daily ep.`
- ES (78) : `Mismo sueldo. No el mismo fin de mes. 🟡🔵🟢 ¿Cuál eres tú? Un episodio cada día.`

YouTube / Instagram (texte long) :
> Trois colocs. Même salaire. Jo dépense tout, Sam « fait attention » et Max a une méthode.
> Chaque jour, une histoire drôle et une vraie leçon d'argent avec des chiffres exacts.
> Exemples simplifiés, pas de conseil financier. Tu es lequel ?

## Logo et fichiers (`out/brand/`)

| Fichier | Usage |
|---|---|
| `avatar-trio-1024.png` | **photo de profil** (TikTok, YouTube, Instagram) : les 3 visages, lisible en rond même à 48 px |
| `avatar-coin-1024.png` | variante : pièce d'or « BB » et 3 points (icône, filigrane, favicon) |
| `logo-fr.png`, `logo-en.png` | logo + slogan sur fond nuit (2200x700) |
| `logo-fr-transparent.png`, `logo-en-transparent.png` | même logo sans fond (miniatures, montages) |
| `banner-youtube-fr-2560x1440.png`, `banner-youtube-en-...` | bannière YouTube : tout l'important tient dans la zone visible sur ordinateur (bande centrale 2560x423) et le texte dans la zone mobile (1546x423) |
| `brand-board.png` | planche de marque (personnages, couleurs, polices, ton) |

Le logo = **3 points (jaune, vert, bleu) + BUDGET (blanc) BATTLE (or)** en Lilita One détouré noir, avec le slogan
dans la langue du compte en dessous.
Les 3 points représentent les 3 colocs : on peut les utiliser seuls (signature, fin de légende 🟡🔵🟢).

## Couleurs

| Rôle | Couleur |
|---|---|
| Fond (nuit) | `#0D0F1A` → `#1B2040` (dégradé radial) |
| Accent (or) | `#FFC532` |
| Perte | `#FF4D4D` |
| Gain | `#3DDC84` |
| Texte | `#FFFFFF`, contour `#14151A` |
| Jo (dépense tout) | `#FFD23F` |
| Sam (« fait attention », fuit) | `#4D8DFF` |
| Max (a une méthode) | `#3DDC84` |

Règle d'or : **seule la couleur de peau change** entre les trois. Les personnages secondaires sont gris.

## Polices

- **Lilita One** : titres, chiffres, logo.
- **Inter Black** : interface, sous-titres, bio.
- **DM Serif** : journal intime, citations.

## Ton

Drôle, jamais moralisateur. Des chiffres exacts (calculés, jamais inventés). Une vraie leçon par épisode.
On finit toujours par une question qui force le commentaire (« Tu es lequel ? »).

## À faire au lancement

1. Vérifier et réserver les pseudos sur TikTok, YouTube et Instagram (même pseudo partout).
2. Photo de profil = `avatar-trio-1024.png`, bannière YouTube, bio ci-dessus.
3. Épingler les 3 meilleurs épisodes (ms01, ms06, ms11) en haut du profil.
4. Vérifier qu'aucune marque déposée « Budget Battle » n'existe dans la classe 41 (divertissement) avant d'investir
   dans la marque (recherche gratuite sur la base INPI / EUIPO).
