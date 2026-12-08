# MÊME SALAIRE — bible de la série et backlog (saison 1)

## Concept
Trois colocataires gagnent **exactement le même salaire** (2 000 € net, 2 000 $ en anglais).
Même silhouette, **seule la couleur change** :

| | Couleur | Rôle | Réflexe |
|---|---|---|---|
| **Jo** | jaune | le flambeur, attachant | « C'est un investissement ! » |
| **Sam** | bleu | « je fais attention »… mais il fuit en petites dépenses | ne voit rien venir |
| **Max** | vert | a une méthode, calme, un peu chambreur | porte la leçon, sans culpabiliser |
| Gris | — | proprio, vendeur, banquier, patron | personnage secondaire |

Arc de saison : **Sam progresse** d'épisode en épisode (il applique enfin une règle vers l'épisode 10, il
rechute, puis il réussit en fin de saison). Jo reste Jo, ses dettes servent de fil rouge comique.

## Format (moteur `src/series/engine`, modèle `src/episodes/ms01-payday.ts`)
- **2D uniquement.** Chaque scène se passe dans un **lieu différent et lié à l'action** : magasin, rue,
  chambre, garage, dentiste, cuisine, bureau, banque, supermarché, restaurant, salon. Le fond de couleur
  ne sert qu'aux leçons.
- 60–75 s, **tout est en temps de la musique** (112 BPM, 1 temps = 0,536 s).
- Ordre des scènes :
  1. Hook le jour J avec les 3 portefeuilles (le moteur affiche automatiquement les soldes de fin), puis rembobinage.
  2. Jingle.
  3. 1 scène commune.
  4. 1 solo par personnage.
  5. 1–2 scènes de leçon.
  6. Gag, puis freeze « À suivre ».
  7. CTA « Commente ta couleur ».
- Une action toutes les 0,5–0,8 s. Pas plus d'une bulle par zone. Pas de texte de plus de 2 lignes.
- **Chiffres exacts** : `expect` dans le script. `node scripts/qa.mjs msNN` refuse l'épisode si l'histoire
  ne tombe pas juste. Toujours ajouter un `disclaimer` (hypothèses, « pas un conseil financier »).
- Production : 3 épisodes par jour × FR + EN. Un compte TikTok par langue. Publier via TikTok Studio,
  programmé jusqu'à 10 jours à l'avance.

## Varier la forme (obligatoire)
Deux épisodes de suite ne doivent jamais avoir la même structure, ni la même ouverture, ni le même lieu
d'ouverture. Formes disponibles (tourner) :
1. **Journal intime** d'un personnage (`diary`), les jours défilent (ép. 1 : le journal de Sam).
2. **Les 3 pièges** : 3 mini-histoires numérotées dans 3 lieux, puis les parades (ép. 2).
3. **Avant / après** (origine d'un personnage, flashback « il y a 2 ans ») (ép. 3 : l'origine de Max).
4. **Histoire d'un seul personnage** sur un mois, ouverture par la fin puis retour en arrière (ép. 4).
5. **Duel** à deux, scène par scène, puis « 1 an plus tard » face à face (ép. 5).
6. **Jeu télévisé** (plateau `studio`) : manches, preuves en flashback, finale (ép. 6).
7. Autres formes à venir :
   - trio comparatif (les trois face au même événement, un solo chacun) ;
   - mauvais conseil puis bon conseil ;
   - interview ;
   - contre-la-montre ;
   - « 24 h dans la vie de… » ;
   - lettre au moi du futur.

L'ouverture se règle avec `hook.set`, `hook.cast` et `hook.style` (`cold` = pas de portefeuilles, `tags`,
`wallets`), plus `rewind` qui reste optionnel. La question finale du CTA se règle avec `cta.question` et `cta.prompt`.

## Temps de lecture (obligatoire)
Chaque texte reste à l'écran au moins `0,6 s + 1 s par 16 caractères`, avec un minimum de 1,4 s, calculé
sur la langue la plus longue. Le moteur allonge automatiquement les bulles et les sous-titres. `qa.mjs`
refuse un épisode dont un texte (bulle, sous-titre, tampon, notification, étiquette) reste trop peu de temps.

## Production automatique (chaque nuit à 01:00, heure de Madagascar)
Une routine relance la session chaque nuit pour produire **3 épisodes, FR + EN** :
1. `bash scripts/setup.sh` (conteneur neuf : modules npm, numpy, ffmpeg).
2. Prendre les 3 prochains sujets **non cochés** du backlog ci-dessous, dans l'ordre. Le fichier suivant est
   `msNN` avec NN = dernier numéro de `src/episodes/ms*.ts` + 1. Quand le backlog est vide, ajouter 10 nouveaux
   sujets (situations du quotidien, leçon chiffrée, gag) avant d'écrire.
3. Pour chacun, skill `/serie` : forme, ouverture, décors et CTA différents de l'épisode précédent ; QA à 0 ;
   planche regardée.
4. `bash scripts/nightly-render.sh msA msB msC`, puis regarder chaque `out/<id>-<lang>/sheet.png`
   (durée ≥ 61 s, loudness ≈ -14 LUFS).
5. Livrer chaque vidéo dès qu'elle est prête avec SendUserFile (mp4 + jpg + txt). Le `.jpg` est la couverture
   uniforme « ÉP. N + titre » (faite par le rendu ; `node scripts/covers.mjs msNN` la refait seule).
6. `node scripts/calendar.mjs` puis envoyer `out/calendrier/calendrier-fr.txt`, `calendrier-en.txt` et
   `calendrier.csv` (dates de publication de tout le stock, heure de Madagascar).
7. Cocher le backlog (✅ + forme entre parenthèses), commiter et pousser.

## Backlog saison 1
| # | Titre | Situation | Jo / Sam / Max | Leçon (chiffres) | Gag final |
|---|---|---|---|---|---|
| 1 | Le jour de paie ✅ (journal de Sam) | la paie tombe | tout dépensé / fuites / 3 pots | 50/30/20, épargne en premier, 400 €/mois = 4 800 €/an | « Taux : 21 % » |
| 2 | Black Friday ✅ (3 pièges) | promos partout | achète « -70 % » sur un prix gonflé / remplit le panier pour la livraison gratuite / liste + 24 h | prix barré gonflé ; règle des 24 h ; ce qui était prévu | Jo reçoit son 3e aspirateur |
| 3 | La facture surprise ✅ (origine de Max) | la voiture tombe en panne (600 €) | crédit renouvelable / découvert / fonds d'urgence | coût réel du crédit (`simulateDebt`) ; 3 mois de dépenses de côté | le garagiste : « et les pneus… » |
| 4 | Paiement en 4x ✅ (histoire de Jo) | 5 achats « petits » | fractionne tout / oublie une échéance / paie comptant | 5 × 4x = X €/mois engagés ; frais de retard | Jo paie sa pizza en 4x |
| 5 | L'augmentation ✅ (duel) | +200 €/mois | train de vie +200 / ne voit pas la différence / épargne la moitié | inflation du train de vie ; 100 €/mois sur 5 ans (`fvMonthly`) | le patron : « et la baisse ? » |
| 6 | Les abonnements ✅ (jeu télé) | audit des prélèvements | 9 abonnements / 4 oubliés / en garde 3 | 87 €/mois = 1 044 €/an | Jo s'abonne à une appli… d'économies |
| 7 | Le café à 4 € ✅ (trio) | café tous les matins | 2 par jour / « c'est rien » / thermos + plaisir le vendredi | 4 € × 22 j = 88 €/mois, sans culpabiliser : c'est un choix | Max boit son café du vendredi |
| 8 | « Je le mérite » ✅ (24 h de Jo) | journée pourrie | achat émotionnel / dessert + appli / budget plaisir prévu | dépense émotionnelle vs ligne « envies » | Jo se « mérite » 3 fois par jour |
| 9 | L'addition ✅ (mauvais/bon conseil) | resto entre amis | paie pour tout le monde / paie sa part + le vin des autres / Lydia exacte | partager au réel ; dire non | l'addition arrive : Jo est aux toilettes |
| 10 | Le loyer à 33 % ✅ (contre-la-montre) | chercher un appart | coup de cœur à 45 % / hésite / règle du tiers | loyer ≤ 1/3 du revenu ; ce qui reste à vivre | le proprio reconnaît Jo |
| 11 | La voiture neuve ✅ (ms12, micro-trottoir) | changer de voiture | LOA 389 €/mois / occasion à crédit / occasion comptant | coût total sur 4 ans | Jo garée… sur la place de Max |
| 12 | Crédit « 0 % » ✅ (ms13, téléachat) | électroménager | 0 % + assurance + frais / ok / lit les lignes | TAEG réel | « 0 % de bon sens » |
| 13 | Le fonds d'urgence ✅ (ms14, lettre au moi du futur) | perte de job | panique / découvert / 3 mois de côté | 3 mois de dépenses ; où le placer | Jo crée un fonds d'urgence… dans un jeu vidéo |
| 14 | Les intérêts composés ✅ (ms15, avance rapide) | Max a commencé à 25 ans | commence à 40 / « plus tard » / 200 €/mois depuis 25 | `fvMonthly` 25→65 vs 35→65 | Jo veut commencer… lundi |
| 15 | Le découvert ✅ (ms16, le classement de la banque) | fin de mois | agios / frais d'incident / alerte de solde | coût du découvert sur 1 an | la banque envoie des fleurs à Jo |
| 16 | Noël ✅ (ms17, calendrier de l'Avent) | cadeaux | carte de crédit / dernière minute / budget en novembre | budget cadeaux = X ; épargne mensuelle dédiée | Jo offre à tout le monde… un abonnement |
| 17 | Les vacances ✅ (ms18, de janvier à la rentrée) | été | crédit vacances / épargne à la dernière minute / cagnotte depuis janvier | 1 800 € = 150 €/mois × 12 | Max part, Jo garde son chat |
| 18 | Le téléphone à 1 200 € ✅ (ms19, le live de Jo) | nouveau modèle | 24x / garde l'ancien cassé / reconditionné | coût du 24x ; reconditionné -40 % | Jo filme son unboxing… en 24x |
| 19 | Le cashback ✅ (ms20, le ticket de caisse) | appli de remises | dépense plus pour « gagner » / ok / n'achète que le prévu | 5 % de remise sur un achat inutile = 95 % perdu | Jo « gagne » 3 € en dépensant 60 € |
| 20 | Prêter de l'argent ✅ (ms21, les messages) | un pote demande 300 € | prête et oublie / prête sans écrit / règle claire | prêter ce qu'on peut perdre | le pote… c'est Jo |
| 21 | La prime de 1 000 € ✅ (ms22, la prime en 3 temps) | prime de fin d'année | flambe / laisse dormir / 3 parts | règle 50 (dettes) / 30 (épargne) / 20 (plaisir) | Jo dépense la prime avant de la recevoir |
| 22 | Les courses ✅ (ms23, l'heure des courses) | supermarché | faim + promos / « je prends des petits trucs » / liste + menus | -30 % avec liste ; coût des promos inutiles | Jo achète 6 ananas « en promo » |
| 23 | Les paris sportifs ✅ (fait en ms11 « jeux d'argent », match commenté) | match | parie / « juste 5 € » / regarde le match | espérance négative (marge de l'opérateur) | Jo « est sûr » |
| 24 | Le salaire en retard ✅ (ms25, les 5 jours d’attente) | paie décalée de 5 jours | panique / emprunte à Max / matelas d'un mois | décaler son budget d'un mois | Max prête… avec un contrat |
| 25 | Les frais bancaires ✅ (ms24, le relevé de l’année) | comparer les banques | carte premium inutile / frais cachés / banque en ligne | X €/an économisés | la carte métal de Jo sert de dessous de verre |
| 26 | Le budget en 10 min ✅ (ms26, le chrono) | dimanche soir | « pas le temps » / 3 h sur Excel / 3 chiffres | méthode simple : fixes / variables / épargne | Sam fait un tableur de son tableur |
| 27 | L'objectif ✅ (ms27, le pari) | Sam veut un vélo | crédit / épargne au hasard / objectif daté | 480 € = 40 €/mois × 12 | le vélo de Sam vs la trottinette de Jo |
| 28 | Les petits plaisirs ✅ (ms28, la semaine en accéléré) | une semaine | tout par impulsion / culpabilise / budget plaisir assumé | se faire plaisir SANS stress | Max et ses 3 plaisirs prévus |
| 29 | Le bilan à 6 mois ✅ (ms29, la fête des 6 mois) | anniversaire de coloc | dettes / progrès / 2 400 € | comparatif chiffré | gâteau acheté en 4x |
| 30 | Un an plus tard (final) ✅ (ms30, le plateau du final) | même salaire, 1 an | Jo / Sam / Max | 4 800 € + intérêts, Sam a appris, Jo… | teaser saison 2 |
| 31 | La remontée de Jo ✅ (ms31, 7 mois) | dette de 2 400 $ à 18 % | minimum / 400 $ par mois | 12 ans et 2 639 $ d’intérêts contre 7 mois et 134 $ | « je serai vite fini » |
| 32 | L’assurance auto ✅ (ms32, le renouvellement) | reconduction à 612 $/an | ne jamais comparer / comparer en 20 min | 612 − 384 = 228 $/an, soit 19 $/mois | Jo : « on ne compare jamais » |
| 33 | The gym ✅ (ms33, la carte de salle) | abonnement à 40 $/mois en prélèvement | 2 séances / 8 séances / la carte en dessous de verre | prix ÷ séances : 40 ÷ 2 = 20 $, 40 ÷ 8 = 5 $ | la carte de salle sert de dessous de verre |
| 34 | Free trial ✅ (ms34, l’essai gratuit) | 7 jours gratuits puis 10 $/mois | oublie / alarme au jour 5 / annule | 10 × 12 = 120 $/an | le premier mois gratuit devient payant sans prévenir |
| 35 | The gift ✅ (ms35, cadeau d’anniversaire) | 12 anniversaires par an | 50 $ de dernière minute / budget de 30 $ / cagnotte | 12 × 30 = 360 $/an | Jo offre un cadeau à 150 $ pour un anniversaire fêté en janvier |
| 36 | The fridge ✅ (ms36, le frigo) | 30 $ de nourriture jetée par semaine | tout jeter / inventaire / liste | 30 × 52 = 1 560 $/an | le yaourt qui a pris vie |
| 37 | Side gig ✅ (ms37, le petit boulot) | 40 h pour 600 $ brut, 60 $ de frais | « ça rapporte bien » / taux horaire net | (600 − 60) ÷ 40 = 13,50 $/h | Jo compte ses heures en jours |
| 38 | The scooter ✅ (ms38, la trottinette) | réparation de 400 $ | carte à 24 % / fonds d’urgence / emprunt entre amis | intérêts sur 400 $ à 24 % | la trottinette de Jo a son propre fonds de tiroir |
| 39 | The tip ✅ (ms39, le pourboire) | addition de 60 $ | 25 % / 15 % / montant décidé avant | 15 $ contre 9 $ : 6 $ par repas | Jo paie son pourboire en pièces de 1 centime |
| 40 | The shared pot ✅ (ms40, la cagnotte) | courses et factures à trois | IOU dans le chat / cagnotte fixe | 3 × 200 $ = 600 $ par mois | Jo doit 120 $ à Sam depuis mars |
| 41 | The raise ✅ (ms41, l’augmentation) | +100 $ par mois | tout dépenser / moitié épargnée / virement automatique | fvMonthly(50 $, 5 %, 5 ans) | Jo a dépensé l’augmentation avant le premier bulletin |
| 42 | The savings account ✅ (ms42, compte épargne) | 10 000 $ à 0,01 % contre 4 % | compte courant / compte rémunéré | 400 $ contre 1 $ par an | la banque offre à Jo un stylo |
| 43 | Garage sale ✅ (ms43, vide-grenier) | 8 objets inutilisés | les garder / les vendre / les donner | 240 $ en un samedi | Jo vend le vélo de Max sans demander |
| 44 | Season 2 finale ✅ (ms44, le bilan) | un an après la saison 2 | Jo / Sam / Max | soldes finaux et leçon de la saison | teaser saison 3 |
| 45 | The 50% off trap ✅ (ms45, le piège des 50 %) | saison 3, épisode 1 : une veste à 120 $ en solde | acheter / ne pas acheter | 3 soldes × 60 $ = 180 $ par mois, 2 160 $ par an | « économisé » sur le papier, dépensé pour de vrai |
