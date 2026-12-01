# Storyboard : chutes de hauteur, chutes de plain-pied, échafaudages

Trois vidéos 16:9 sans son, même habillage que les vidéos bruit et poussières. Toutes les scènes suivent les
règles de lecture : une idée par écran, au plus 3 blocs de texte à la fois, et chaque texte reste entièrement
visible au moins max(2,5 s ; 0,5 s par mot + 1 s).

Entre deux scènes, la transition est toujours la même : un hexagone bleu de 0,3 s. Une scène se termine par une
pause fixe de 0,5 s. Les durées ci-dessous sont des cibles ; les durées réelles sont calculées à partir des
textes et affichées à chaque rendu.

## Vidéo 1 : « Chutes de hauteur et de plain-pied : on les évite »

| # | Scène | À l'écran |
|---|---|---|
| 0 | Ouverture (3 s) | Le logo Dumez seul, sur fond blanc. |
| 1 | Accroche (5 s) | Un plancher en hauteur, sans protection. Un compagnon recule en regardant ailleurs, bascule au bord, et l'image se fige. Texte : « Un instant d'inattention suffit. » |
| 2 | Deux types de chutes (8 s) | Écran partagé. À gauche, « Chute de hauteur » : échafaudage, trémie, bord de dalle. À droite, « Chute de plain-pied » : sol encombré, câble, flaque. |
| 3 | Endroits à risque (12 s) | Cinq cartes hexagonales : trémies et réservations, bords de dalle, échafaudages, échelles, escaliers sans rampe. |
| 4 | La règle (12 s) | Deux niveaux : 1) la protection collective d'abord ; 2) le harnais en dernier recours. Puis le garde-corps en coupe (main courante, lisse intermédiaire, plinthe, 1 m à 1,10 m), et la trémie « Fermée : garde-corps ou plancher fixé. » |
| 5 | Plain-pied : les causes (12 s) | Cinq cartes : sol encombré, câbles au sol, sol glissant, mauvais éclairage, précipitation. |
| 6 | Bons réflexes au sol (10 s) | Cinq cartes « Je… » : ranger, dégager, fixer ou lever les câbles, éclairer, signaler et nettoyer. |
| 7 | À vous de nous prévenir (20 s) | Un compagnon arrive devant un balisage tombé. Quatre étapes numérotées : je m'arrête, je ne passe pas, je préviens (canal de `config.json`), la zone est protégée de nouveau. Puis cinq exemples à signaler. Message fort sur fond rouge : « Un doute ? Prévenez-nous, sans hésiter. » puis « Signaler, c'est protéger les autres. » Enfin : « Ne retirez jamais une protection, même 5 minutes. » |
| 8 | Message final (6 s) | Panneau de danger de chute. « Garde-corps, balisage, passages dégagés. » puis « On ne passe pas dans le doute. » Logo. |
| 9 | Fin (4 s) | Des cercles se resserrent et dessinent l'hexagone du logo à sa taille exacte. Le logo apparaît dessus. |

## Vidéo 2 : « Échafaudage fixe : bien le monter, bien l'utiliser »

| # | Scène | À l'écran |
|---|---|---|
| 0 | Ouverture (3 s) | Logo Dumez. |
| 1 | Accroche (5 s) | Un échafaudage complet, un compagnon au travail. « L'échafaudage vous protège… » puis « …s'il est bien monté. » |
| 2 | Qui peut le monter ? (12 s) | « Montage, démontage, modification : personnel formé. » « Sous la direction d'une personne compétente. » « Pas formé ? Vous n'y touchez pas. » Puis la carte « Même système, même fabricant : pas de mélange. » |
| 3 | Avant de commencer (10 s) | Trois cartes : notice du fabricant ou plan de montage, sol stable, pièces en bon état. |
| 4 | Tuto : montage en 7 étapes (45 s) | Avertissement « Montage réservé au personnel formé. Suivez la notice du fabricant. » Ensuite, l'échafaudage se construit pas à pas : calage, cadres et contreventement, planchers et trappe, garde-corps complets, ancrages, charge admissible, vérification. Une pastille numérotée par étape, et le fil rouge « Notice du fabricant en priorité. » Séquence `a_valider`. |
| 5 | Avant de monter dessus (12 s) | Liste en cinq cartes cochées, puis « Anomalie ? Je descends. Je préviens. » |
| 6 | Les interdits (10 s) | Cinq cartes barrées d'un panneau d'interdiction rouge. |
| 7 | Les contrôles (10 s) | Avant la mise en service, chaque jour, au moins tous les 3 mois. « Après intempéries ou modification » est `a_valider`. |
| 8 | Remonter l'information (8 s) | Reprise courte de la vidéo 1 : je m'arrête, je préviens (canal), « Signaler, c'est protéger les autres. » |
| 9 | Message final (5 s) + fin (4 s) | « Échafaudage contrôlé, protections complètes. » Logo, puis la même fin animée. |

## Vidéo 3 : « Échafaudage roulant : montage et utilisation »

| # | Scène | À l'écran |
|---|---|---|
| 0 | Ouverture (3 s) | Logo Dumez. |
| 1 | Accroche (5 s) | Un échafaudage roulant avance, puis penche. « Il roule. » puis « Il bascule aussi. » |
| 2 | Avant de commencer (10 s) | Quatre cartes : notice du fabricant, plaque signalétique (hauteur maximale), sol plan et stable, pièces en bon état et même système. |
| 3 | Tuto : montage en 7 étapes (45 s) | Avertissement, puis la tour se construit : sol plan, roues bloquées, base et stabilisateurs, aplomb, montée par étapes avec les garde-corps d'abord (un plancher environ tous les 2 m), planchers et trappe, vérification. Séquence `a_valider`. |
| 4 | Garde-corps (8 s) | Vue en coupe : main courante (1 m à 1,10 m), lisse intermédiaire, plinthe. Même dessin que dans la vidéo 1. |
| 5 | En service (14 s) | Cinq cartes : roues bloquées, un seul plancher chargé, charge admissible, accès prévu, vent trop fort (seuil donné par la notice). |
| 6 | Déplacer l'échafaudage (10 s) | Grand panneau d'interdiction : « Personne dessus : INTERDIT ». Puis « Rien de non arrimé » et « Roues bloquées de nouveau ». |
| 7 | Vérifications (10 s) | Avant la première utilisation, chaque jour (feuille à la trappe, `a_valider`), au moins tous les 3 mois, anomalie consignée et corrigée avant reprise. |
| 8 | Remonter l'information (8 s) | Même scène courte que dans la vidéo 2. |
| 9 | Message final (5 s) + fin (4 s) | « Roues bloquées, protections complètes. » Logo, puis la fin animée. |

## Éléments partagés (`src/js/commun.js`)

- **Dessins** : le compagnon (debout, qui marche, qui chute, qui lève la main, qui téléphone), le balisage rouge et blanc (posé ou tombé), le garde-corps en coupe, l'échafaudage fixe et l'échafaudage roulant (montés pièce par pièce).
- **Scènes communes** :
  - l'ouverture, le message final et la fin animée du logo ;
  - la grille de cartes hexagonales ;
  - le tuto en 7 étapes ;
  - le garde-corps en coupe ;
  - la scène de remontée, en version longue et en version courte.
