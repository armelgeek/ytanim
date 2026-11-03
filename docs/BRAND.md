# Identité de la chaîne : MÊME SALAIRE / SAME SALARY

La chaîne **est** la série : même nom, mêmes personnages, mêmes couleurs, mêmes polices que les épisodes.
Les fichiers sont générés par le code (`src/brand/Brand.tsx`) : `npm run brand` les exporte dans `out/brand/`.

## Nom

| Langue | Nom de la chaîne | Pseudo conseillé (disponibilité à vérifier) | Variantes si le pseudo est pris |
|---|---|---|---|
| FR | **MÊME SALAIRE** | `@memesalaire` | `@memesalaire.tv`, `@memesalaire_fr`, `@lamemesalaire` |
| EN | **SAME SALARY** | `@samesalary` | `@samesalary.tv`, `@thesamesalary`, `@samesalaryshow` |
| ES (plus tard) | **MISMO SUELDO** | `@mismosueldo` | `@mismosueldo.tv` |

Pourquoi garder ce nom :
- c'est le concept, le hook et le hashtag (`#mêmesalaire`, `#samesalary`), déjà dans chaque épisode (badge, CTA, légendes) ;
- il se comprend sans le son et sans contexte ;
- il ne dépend pas d'un personnage ni d'un sujet : on peut parler de dettes, d'abonnements ou de jeux d'argent.

**Un compte par langue** (FR et EN séparés) : TikTok pousse une vidéo vers le public de sa langue ; mélanger
les deux langues sur un même compte casse les statistiques et le ciblage.

Noms alternatifs (si on veut un nom plus « personnages ») : *Les 3 Colocs / The 3 Roommates*,
*Fin de mois / End of Month*, *Jo, Sam & Max*.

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
| `avatar-coin-1024.png` | variante : pièce « = » et 3 points (icône, filigrane, favicon) |
| `logo-fr.png`, `logo-en.png` | logo + slogan sur fond nuit (2200x700) |
| `logo-fr-transparent.png`, `logo-en-transparent.png` | même logo sans fond (miniatures, montages) |
| `banner-youtube-fr-2560x1440.png`, `banner-youtube-en-...` | bannière YouTube : tout l'important tient dans la zone visible sur ordinateur (bande centrale 2560x423) et le texte dans la zone mobile (1546x423) |
| `brand-board.png` | planche de marque (personnages, couleurs, polices, ton) |

Le logo = **3 points (jaune, vert, bleu) + MÊME SALAIRE** en Lilita One blanc détouré noir.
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
4. Vérifier qu'aucune marque déposée « Même Salaire » n'existe dans la classe 41 (divertissement) avant d'investir
   dans la marque (recherche gratuite sur la base INPI / EUIPO).
