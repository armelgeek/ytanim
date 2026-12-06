# Lancer Budget Battle depuis une page vide

Objectif des 30 premiers jours : que chaque personne qui arrive sur le profil voie **une série** (pas une vidéo
isolée), enchaîne plusieurs épisodes et s'abonne. Heures données en heure de Madagascar (UTC+3) :
la France est à **-2 h** (heure d'hiver), New York à **-8 h**.

## 0. Les comptes
Un pseudo par compte : **`@budget.battle1`** (anglais, le compte TikTok réel) et **`@budgetbattle_fr`** (français), nom affiché « Budget
Battle » partout. Chaque épisode affiche le pseudo de sa langue sur l'écran de fin (`CHANNEL.handle` dans
`src/series/cast.ts`).

## 1. Jour 0 : préparer les comptes (avant la première vidéo)
- Créer TikTok, YouTube, Instagram (et Facebook) avec le même pseudo. Sur TikTok : **compte personnel**
  (le programme de rémunération n'accepte pas les comptes entreprise).
- Photo de profil, bio, bannière YouTube, lien : tout est dans `out/brand/` et `docs/BRAND.md`.
- 2–3 jours avant de publier, 15–20 min par jour sur le compte : regarder, aimer et commenter des vidéos
  budget / argent / animation **dans la langue du compte**. Le fil apprend la niche du compte (pratique courante,
  sans garantie).
- Interdits : VPN pour changer de pays, achat d'abonnés ou de vues, groupes d'échange de likes. Risque de
  portée bloquée.

## 2. Remplir la page vide
- **Ne jamais démarrer avec une seule vidéo.** Jour 1 : épisodes 1, 2 et 3, à 3–4 h d'écart.
- **Grille cohérente** : même style de couverture pour chaque épisode (numéro + titre), la page ressemble à une
  série qu'on a envie de suivre.
- **Playlist « Saison 1 »** sur YouTube, et sur TikTok si la fonction Playlists est proposée au compte.
- Après 7–10 jours : **épingler les 3 épisodes qui ont le mieux marché** (d'après les statistiques).

## 3. Rythme de publication
- Stock : 11 épisodes prêts + 3 produits chaque nuit.
- Semaines 1–2 : **2 vidéos par jour et par compte**. Le stock grossit d'un épisode par jour, c'est la marge de
  sécurité. Ensuite : 3 par jour si les vues suivent.
- Publier dans l'ordre des numéros (le badge « ÉP. N » est visible dans la vidéo).

| Compte | Créneaux (heure locale du public) | Heure de Madagascar |
|---|---|---|
| FR (France, Belgique, Afrique francophone) | 12:30 · 19:00 · 21:30 | 14:30 · 21:00 · 23:30 |
| EN (États-Unis) | 12:00 · 19:00 · 21:00 (New York) | 20:00 · 03:00 · 05:00 |

- **Calendrier prêt à suivre** : `node scripts/calendar.mjs --start AAAA-MM-JJ` (date du lancement) donne, pour chaque
  compte, la date, l'heure de Madagascar, la vidéo, la couverture, le titre, la légende et les hashtags.
- **Tout programmer une fois par semaine** (30–45 min) : TikTok Studio sur ordinateur (jusqu'à 10 jours
  d'avance), YouTube Studio, Meta Business Suite (Instagram + Facebook). Les créneaux de nuit (EN) passent
  ainsi tout seuls.
- Après 2 semaines : TikTok Studio, statistiques, activité des abonnés. Garder les heures où ils sont là.

## 4. Même vidéo partout
- Le même MP4 (sans filigrane) sur TikTok, YouTube Shorts, Instagram Reels et Facebook Reels. Nos épisodes
  (63–84 s) passent partout.
- Jamais une vidéo re-téléchargée depuis TikTok (avec filigrane) sur Instagram ou YouTube : elle y est moins
  diffusée.
- Légende, question et hashtags : fichier `.txt` de chaque épisode. Couverture : le `.jpg`.

## 5. Chaque vidéo, la première heure
- **Commentaire épinglé** qui relance la question finale : « Moi je suis bleu… et toi ? 🟡🔵🟢 ».
- Répondre à tous les commentaires de la première heure. Répondre **en vidéo** aux meilleurs : ce sont des
  idées d'épisodes.
- Ne jamais supprimer une vidéo qui a fait peu de vues.

## 6. Ce qui est normal au début
Les 10–20 premières vidéos font souvent quelques centaines de vues : la plateforme teste le compte. Regarder :
- **rétention à 3 s** (au-dessus de 60 %, l'accroche marche) ;
- **% regardé jusqu'au bout** et endroit où les gens décrochent ;
- **partages et enregistrements** (meilleur signal qu'un like).

## 7. Coups de pouce (optionnels)
- **TikTok Promote** (si disponible dans ton pays) : environ 10 € sur un épisode qui marche **déjà** seul, 48 h
  après sa sortie, objectif « abonnés » ou « visites du profil ». Jamais sur une vidéo qui ne décolle pas.
- Partager dans des groupes Facebook ou WhatsApp sur le budget, l'argent, la vie en coloc (sans spam).

## 8. Monétisation : vérifier le pays
Les programmes qui paient aux vues (TikTok Creator Rewards, partenariat YouTube) ne sont ouverts qu'à
**certains pays** : c'est le pays du compte qui compte, pas la langue des vidéos. Vérifier dans TikTok Studio et
YouTube Studio avant de compter sur ces revenus. Ne jamais tricher sur le pays (compte banni, gains perdus).
