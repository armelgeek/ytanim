# Stratégie : la niche « argent & mindset en stickman »

## Pourquoi cette niche

- **Format prouvé** : les 5 vidéos de référence (90 % / 9 % / 1 %, 1 revenu vs 5, salarié vs propriétaire…)
  appartiennent à un format qui cumule des millions de vues : comparaison visuelle, même point de départ,
  choix différents, résultat chiffré, question finale.
- **Compréhensible sans le son ni la langue** : regardé en muet dans le feed, il marche quand même.
- **Commentaires automatiques** : « Tu es lequel ? 90, 9 ou 1 » donne une réponse en 2 caractères, ce qui fait
  monter les commentaires, donc la distribution.
- **Evergreen + annonceurs premium** : finance perso = CPM parmi les plus élevés (Shorts, affiliation).
- **Production industrialisable** : un épisode = un fichier de données. Claude écrit le script, le moteur
  anime, le son est automatique. Un épisode prend quelques minutes, rendu FR + EN + ES compris.

## Notre avantage (le « ou mieux »)

| Références | ytanim |
|---|---|
| 720×1280 | **1080×1920**, rendu net |
| anglais uniquement | **FR / EN / ES** depuis le même script (marché FR et ES bien moins saturé) |
| chiffres parfois approximatifs | **chiffres calculés** (intérêts composés, amortissement de dette) + hypothèses à l'écran |
| montage manuel | **SFX et musique générés** (aucun droit d'auteur), loudness -14 LUFS |
| 1 vidéo = des heures | 1 vidéo = 1 script de données, avec vérification image par image avant rendu |
| — | barre de progression (rétention), hook auto-dimensionné, safe zones TikTok, cover + légende fournies |

## Recette d'un épisode viral

1. **Hook (0–1,5 s)** : contraste en 2–3 mots. Modèles : « MÊME X, 3 CHOIX », « A vs B », « X €/JOUR PENDANT
   30 ANS », « MÊME DETTE », « COMMENCER À 25 vs À 35 ».
2. **Promesse implicite** : un compteur + une timeline (JOUR → MOIS → AN) font qu'on veut voir la fin.
3. **Rebondissement aux 2/3** : licenciement, imprévu, krach, gros chiffre (banner + shake + boom).
4. **Révélation chiffrée** : l'écart final, en gros, en couleur.
5. **Punchline en 2 lignes** : constat, puis renversement (« L'épargne te protège. / L'investissement te libère. »).
6. **CTA à réponse courte** : « 90, 9 ou 1 ? », « Tu en as combien ? », « Oui ou non ? », « À quel âge ? ».
7. **Fin qui boucle** : l'outro tient environ 3 s. Beaucoup d'utilisateurs revoient la vidéo, ce qui gonfle le
   watch time.

## Publication

- **Un compte par langue** (FR, EN, ES) : ne jamais mélanger les langues sur un même compte.
- **TikTok + Reels + Shorts** avec le même MP4 (sans filigrane). 1 à 2 vidéos par jour et par compte.
- Copier le `.txt` généré (titre, légende avec question, hashtags) et utiliser la `.jpg` comme cover.
- **Commentaire épinglé** qui relance : « Moi je suis 9 % mais je passe à 1 % cette année 👀 ».
- **Séries** : numéroter (« Argent #12 ») et recycler les formats qui marchent avec d'autres chiffres.
- **A/B test de hook** : dupliquer un épisode, ne changer que `hook` et `title`, publier à 48 h d'écart.
- Lire la **rétention à 3 s** : sous 60 %, c'est le hook qu'il faut retravailler. Une chute au milieu signifie
  qu'il manque un rebondissement.

## Musique de fond

Trois options, selon l'objectif :
1. **Notre bande originale** (par défaut). Elle est générée par le code : aucun droit d'auteur, aucun risque de
   son coupé. Les mini-films ont une **musique composée sur leur montage** (`python3 scripts/score.py ep07`) : thème
   naïf → musique qui « se vide » pendant les dépenses → piano triste → tension sur la dette → silence au
   moment du « 0 € » → thème d'espoir qui monte → climax sur la récompense. Sur TikTok, publie-la comme
   **« son original »** : si d'autres la réutilisent, ça te ramène des vues.
2. **Son tendance TikTok** (meilleure portée) : `npm run render -- ep07 --no-music` exporte la vidéo avec
   seulement les bruitages. Ajoute ensuite un son tendance dans l'éditeur TikTok, à faible volume (10–20 %).
   Pour un compte monétisé, prends-le dans la **Commercial Music Library**.
3. **Ta propre musique sous licence** (Epidemic Sound, Artlist, YouTube Audio Library…) :
   `npm run render -- ep07 --music chemin/vers/morceau.mp3`. Elle remplace la nôtre et boucle si besoin.
   ⚠️ Jamais de musique commerciale sans licence : le son serait coupé, ou la vidéo démonétisée.

## Voix off (ElevenLabs) : oui, mais en dernier

Pour les formats de plus d'une minute, une voix off augmente nettement la rétention : on suit une histoire qu'on
*écoute*, même sans regarder l'écran. L'ordre conseillé :
1. Valider l'image et le rythme (version sans voix, sous-titres = futur texte de la voix).
2. Générer la voix avec ElevenLabs (une voix posée, grave, style « storytelling »), une phrase par beat.
3. Caler le montage sur la voix : on ajuste les durées des plans aux phrases, pas l'inverse.
4. Baisser la musique sous la voix (ducking) et garder les sous-titres (80 % des vues sont sans le son).

Côté technique : il faut une clé API ElevenLabs (à mettre en secret d'environnement, jamais dans le code ni
dans le chat). Ce conteneur cloud ne peut pas joindre api.elevenlabs.io (réseau restreint) : la génération
se lance sur ta machine, ou dans un environnement dont la politique réseau autorise ce domaine.

## Monétisation

### TikTok — Creator Rewards Program (le programme qui paie aux vues)
D'après les guides publiés en 2026 (à vérifier dans TikTok Studio, car TikTok ne publie pas de page unique à jour) :
- vidéos de **plus d'une minute** : seules celles-ci rapportent ;
- **10 000 abonnés** et **100 000 vues** sur les 30 derniers jours ;
- **18 ans ou plus**, compte personnel en règle, contenu **original** ;
- programme disponible seulement dans **certains pays** (les listes citent États-Unis, Royaume-Uni, Allemagne,
  France, Japon, Corée du Sud…). Vérifie ton pays dans TikTok Studio.
- Rémunération : uniquement les vues « qualifiées », souvent environ 0,4 à 1 $ pour 1 000 vues selon les retours
  de créateurs (aucun taux officiel).

**Notre stratégie à deux formats :**
1. **Shorts de 15 s** (`ep01`–`ep06`) : volume et portée, pour gagner les abonnés et les vues qui débloquent le
   programme. Ils servent aussi sur Reels et YouTube Shorts.
2. **Mini-films de 60–90 s** (`ep07` : histoire en 3D avec décors, vêtements, émotion) : ce sont eux qui sont
   rémunérés par TikTok. La structure qui retient l'attention : accroche en 3 s, problème qu'on reconnaît,
   descente (chiffres qui tombent), fond du trou (silence), déclic, montage de progression, récompense,
   punchline et question.

### Ailleurs
1. **YouTube Shorts** : partage des revenus (YPP), avec un bon RPM pour la finance perso. Les versions de 60 s
   y passent aussi.
2. **Produits digitaux** : tableur budget, guide « premier ETF », en lien bio.
3. **Affiliation / sponsoring** : banques, apps de budget, courtiers. ⚠️ En France, la promotion de produits
   financiers par des influenceurs est encadrée (loi influenceurs de 2023, règles AMF). Reste éducatif et
   vérifie la conformité avant toute promotion.

## Backlog : 30 idées d'épisodes (format → contraste → punchline)

1. **Livret A vs ETF monde, 20 ans** (columns) : épargne qui dort vs qui travaille. 🇫🇷 très fort en France.
2. **Augmentation de salaire** (columns) : un upgrade son train de vie (voiture, tel, appart), l'autre investit
   l'augmentation.
3. **1 % meilleur chaque jour vs 1 % pire** (custom) : 1,01³⁶⁵ = 37,8 vs 0,99³⁶⁵ = 0,03.
4. **10 pages par jour vs 2 h de scroll** (columns) : livres lus vs heures perdues sur 1 an.
5. **Voiture neuve à crédit vs occasion + investir la différence** (columns, 10 ans).
6. **Abonnements oubliés** (rows) : Netflix, salle de sport, apps… sur 10 ans.
7. **Paris sportifs vs investir 10 €/semaine** (columns).
8. **Paquet de cigarettes/jour vs investi** (columns, 20 ans).
9. **Payer en 4× / BNPL** (columns) : le piège des petites mensualités.
10. **iPhone à crédit vs iPhone payé cash** (columns).
11. **Commencer à 20 vs 30 vs 40** (rows, 3 voies).
12. **Fonds d'urgence vs pas de fonds d'urgence** (columns, 3 imprévus en 1 an).
13. **Frais de gestion 2 % vs 0,2 % sur 30 ans** (columns) : les frais mangent ~40 % du capital.
14. **Inflation : 10 000 € sous le matelas** (custom) : le billet qui rétrécit.
15. **Salarié vs freelance vs entrepreneur** (rows) : licenciement, client perdu, mauvaise année.
16. **Mêmes 24 h : salarié vs système** (custom, horloge jour/nuit).
17. **Loto 2 €/semaine vs investir 2 €/semaine** (columns, 30 ans).
18. **Dette : avalanche vs boule de neige** (columns).
19. **Épargner 10 % / 25 % / 50 %** (rows) : années avant la liberté financière (FIRE).
20. **Bonus de fin d'année : dépensé vs investi** (columns).
21. **Revenu actif vs revenu passif** (custom) : la vidéo YouTube qui paie pendant que tu dors.
22. **Réveil 6 h vs 9 h** (columns) : 1 095 heures par an.
23. **Acheter des actifs vs des passifs** (rows, 90/9/1).
24. **Location vs achat** (columns) : sujet clivant, énormément de commentaires. Chiffrer prudemment.
25. **LOA voiture vs achat d'occasion** (columns).
26. **Investir 100 €/mois dès la naissance de son enfant** (custom, 0 → 18 ans).
27. **Krach boursier : vendre en panique vs garder** (columns, ex. 2008 → 2018).
28. **Rembourser son crédit en avance vs investir** (columns, débat).
29. **Le « petit plaisir » quotidien à 3 €** (rows : café, snack, appli) sur 40 ans.
30. **Même diplôme, 3 carrières** (rows) : salaire + side business + investissement.

> Pour produire : `/short <idée>` dans Claude Code (voir `.claude/skills/short/SKILL.md`).
