# Chutes de hauteur, chutes de plain-pied et échafaudages

Trois vidéos de sensibilisation sécurité en motion design, avec **musique de fond et jingles** (aucune voix). Elles sont faites pour être projetées
sur chantier (accueil sécurité, quart d'heure sécurité). Elles s'adressent à des ouvriers, compagnons et
intérimaires, parfois peu francophones : **visuel, clair, direct, sans jargon**.

| Vidéo | Fichier | Durée |
|---|---|---|
| 1. « Chutes de hauteur et de plain-pied : on les évite » | [`output/securite_chutes_horizontal.mp4`](output/securite_chutes_horizontal.mp4) | 149,4 s |
| 2. « Échafaudage fixe : bien le monter, bien l'utiliser » | [`output/securite_echafaudage_fixe_horizontal.mp4`](output/securite_echafaudage_fixe_horizontal.mp4) | 154,5 s |
| 3. « Échafaudage roulant : montage et utilisation » | [`output/securite_echafaudage_roulant_horizontal.mp4`](output/securite_echafaudage_roulant_horizontal.mp4) | 149,1 s |

Format : 1920×1080, 30 i/s, H.264, audio AAC 192 kb/s (stéréo, 48 kHz). Le temps de chaque scène est dans
[`output/timings.json`](output/timings.json) et s'affiche à la fin de chaque rendu.

Le storyboard (une ligne par scène) est dans [`STORYBOARD.md`](STORYBOARD.md).

> ### À faire valider avant diffusion
> Ces formulations dépendent du chantier ou du matériel. Elles sont affichées dans les vidéos, mais portent le
> drapeau `"a_valider": true` dans `config.json` (liste complète plus bas, et à la fin de chaque rendu) :
> 1. **La séquence de montage** des deux tutos (échafaudage fixe et roulant), générique faute de notice : aucun dossier `reference/`, nom du système (`systeme_echafaudage`) vide.
> 2. **Le canal de remontée** : « Chef d'équipe ou responsable sécurité » (`textes.fr.commun.canal_remontee`).
> 3. **« Après intempéries ou modification »** (vidéo fixe, scène « Les contrôles »).
> 4. **La plaque signalétique « hauteur maximale »** (vidéo roulant, scène « Avant de commencer »).
>
> Les accès prévus (échelle ou escalier) et « Chaque jour : feuille à la trappe » sont aussi à faire confirmer.

> **Ces vidéos sont de la sensibilisation, pas une formation au montage.** Les tutos le disent à l'écran : « Montage
> réservé au personnel formé. Suivez la notice du fabricant. » Le fil rouge « Notice du fabricant en priorité. »
> reste affiché pendant tout le montage.

## Audio

Le projet `securite-poussieres/` ne contient **aucun audio** : sa vidéo est muette et son rendu ne fait aucun
mixage. Son mécanisme n'a donc pas pu être repris tel quel. La bande son est **générée par le code**
([`scripts/audio.mjs`](scripts/audio.mjs)), comme la synthèse déjà présente dans le dépôt (`../scripts/audio.py`).
Elle ne contient ni fichier externe ni échantillon, et le rendu n'a pas besoin du réseau.

**Droits** : la musique et les jingles sont des compositions originales synthétisées à chaque rendu. Ils sont libres de droits par construction.

| Élément | Choix |
|---|---|
| Musique de fond | Calme, sur le thème de la prévention : ré majeur, 66 BPM, accords I – vi – IV – V, nappes douces, basse légère, petit arpège. Environ −29 dBFS RMS, soit 13 dB sous les jingles : discrète, elle ne gêne pas la lecture. |
| Jingle d'intro | Arpège de marimba montant, puis un accord de cloche, sur l'arrivée du logo Dumez à l'ouverture (début de la première scène de `output/timings.json`). |
| Jingle de fin | Quatre notes montantes pendant que les cercles se resserrent, puis l'accord résolu quand le logo apparaît, 2,4 s après le début de la dernière scène de `output/timings.json`. |
| Niveaux | Fondu d'entrée de 1,8 s et de sortie de 2,5 s. Niveau constant le reste du temps, y compris sous les jingles (pas d'atténuation automatique). Crête du mixage à −1 dBFS ; le rendu vérifie qu'il n'y a aucun écrêtage après l'encodage AAC. |
| Durée | Exactement celle de la vidéo ; le rendu vérifie que l'image et le son ont la même longueur. |

Le mixage est fait par ffmpeg dans le MP4 final (AAC 192 kb/s). Avec `--sans-audio`, le rendu écrit **aussi**
la version muette, `output/<nom>_muet.mp4`. Ce fichier n'est pas versionné.

## Base technique

Le projet reprend la base de [`../securite-poussieres/`](../securite-poussieres/README.md) :
- moteur GSAP, avec une timeline unique `window.tl` mise en pause ;
- rendu image par image (Playwright + ffmpeg), police Inter, palette Dumez et logo ;
- pictos de style ISO 7010 et cartes hexagonales ;
- l'ouverture et la fin animée du logo ;
- les contrôles partagés de [`../outils-video/`](../outils-video/).

Les règles du logo ne changent pas :
- il n'est ni déformé, ni recoloré, et jamais agrandi au-delà de 1,3 fois (`logos.agrandissement_max`) ;
- à la fin, l'hexagone est dessiné à la taille et à la place exactes de celui du logo, mesurées dans le fichier : le logo apparaît sans saut de taille ;
- ses couleurs sont pleines (`#004489`, `#FA000C`), sans mélange.

**Palette**, uniquement : bleu `#004489`, bleu foncé `#001F3D`, rouge `#FA000C`, blanc. Contrastes :
- blanc sur bleu ;
- blanc sur rouge seulement en très gros caractères gras ;
- texte rouge seulement sur fond blanc ;
- jamais de rouge sur bleu foncé.

**Panneaux** :
- obligation : rond bleu ;
- danger : triangle rouge, avec le pictogramme de chute de hauteur ;
- interdiction : cercle rouge barré ;
- balisage : rouge et blanc.

Le crédit Synapsis est désactivé par défaut (`show_synapsis_credit: false`).

## Règles de lecture

Elles s'appliquent à toutes les scènes et sont vérifiées à chaque rendu.

| Règle | Valeur |
|---|---|
| Idées par écran | Une seule. Au plus **3 blocs de texte** à la fois, **10 mots** au plus pour un message principal, **8 mots** au plus pour une instruction. |
| Taille du texte | **72 px** pour les messages principaux, **56 px** pour les secondaires, jamais moins de **48 px**. Aucun petit texte en bas d'écran. |
| Temps d'affichage | Texte entièrement visible et immobile au moins **max(2,5 s ; 0,5 s par mot + 1 s)**. |
| Étiquettes d'icône | Elles restent au moins **2 s**, puis jusqu'à la fin de la scène. La carte suivante arrive après 2 s, et la scène ne se termine qu'une fois chaque étiquette visible pendant tout son temps de lecture. |
| Ordre | Aucun texte n'apparaît pendant la lecture d'un autre. Pas d'écran vide de plus de 0,5 s. Pause fixe de 0,5 s en fin de scène. |
| Transitions | Toutes identiques : un hexagone bleu qui couvre l'écran puis s'ouvre, en **0,3 s**, sans bande ni tracé résiduel. |

**Pourquoi 149 à 155 s au lieu de 90 à 130 s.** Comme demandé, la lisibilité prime sur la durée. Trois scènes demandent plus de temps que prévu dans le brief :
- **Tutos (50 s)** : 7 étapes de 6 s, plus l'avertissement à lire.
- **« À vous de nous prévenir » (44 s)** : elle contient :
  - quatre étapes, dont « Je préviens » avec le canal (7 mots, 4,5 s) ;
  - cinq exemples ;
  - deux messages forts ;
  - « Ne retirez jamais une protection, même 5 minutes. »
- **« La règle » (26 s)** : elle enchaîne trois écrans (les deux niveaux, le garde-corps, la trémie).

Pour se rapprocher de 130 s, il faudrait retirer du texte. Coupes possibles :

| Coupe possible | Gain |
|---|---|
| Vidéo 1 : les cinq exemples à signaler | ≈ 13 s |
| Vidéo 1 : un seul message fort au lieu de deux | ≈ 4 s |
| Vidéo 1 : la trémie | ≈ 5 s |
| Vidéos 2 et 3 : l'écran « Remonter l'information » | ≈ 12 s |

## Déroulé et temps de chaque scène

Chaque durée inclut la transition vers la scène suivante.

**Vidéo 1 : chutes de hauteur et de plain-pied (149,4 s)**

| # | Scène | Début | Durée |
|---|---|---|---|
| 0 | Ouverture (logo) | 0,0 s | 2,9 s |
| 1 | Accroche : un compagnon recule, bascule au bord d'un plancher, arrêt sur image. « Un instant d'inattention suffit. » | 2,9 s | 6,6 s |
| 2 | Deux types de chutes, écran partagé | 9,5 s | 12,1 s |
| 3 | Les endroits à risque (5 cartes) | 21,6 s | 13,1 s |
| 4 | La règle : protection collective d'abord, harnais en dernier recours ; garde-corps en coupe (main courante, lisse intermédiaire, plinthe, 1 m à 1,10 m) ; trémie fermée | 34,6 s | 25,6 s |
| 5 | Chutes de plain-pied : les causes (5 cartes) | 60,3 s | 13,0 s |
| 6 | Les bons réflexes au sol (5 cartes) | 73,3 s | 16,1 s |
| 7 | À vous de nous prévenir. Balisage tombé, puis 4 étapes numérotées, 5 exemples, deux messages forts et « Ne retirez jamais une protection, même 5 minutes. » | 89,4 s | 43,6 s |
| 8 | Message final + logo | 133,0 s | 9,2 s |
| 9 | Fin animée du logo | 142,2 s | 7,2 s |

**Vidéo 2 : échafaudage fixe (154,5 s)**

| # | Scène | Début | Durée |
|---|---|---|---|
| 0 | Ouverture (logo) | 0,0 s | 2,9 s |
| 1 | Accroche : « L'échafaudage vous protège… s'il est bien monté. » | 2,9 s | 7,2 s |
| 2 | Qui peut le monter ? Personnel formé, personne compétente, « Pas formé ? Vous n'y touchez pas. », même système | 10,0 s | 18,9 s |
| 3 | Avant de commencer (3 cartes) | 28,9 s | 9,2 s |
| 4 | Tuto : le montage en 7 étapes (`a_valider`) | 38,1 s | 50,3 s |
| 5 | Avant de monter dessus (5 cartes cochées + « Anomalie ? Je descends. Je préviens. ») | 88,4 s | 17,2 s |
| 6 | Les interdits (5 cartes barrées) | 105,6 s | 13,3 s |
| 7 | Les contrôles (4 cartes) | 118,9 s | 11,7 s |
| 8 | Remonter l'information | 130,6 s | 12,4 s |
| 9 | Message final + logo | 143,0 s | 4,4 s |
| 10 | Fin animée du logo | 147,3 s | 7,2 s |

**Vidéo 3 : échafaudage roulant (149,1 s)**

| # | Scène | Début | Durée |
|---|---|---|---|
| 0 | Ouverture (logo) | 0,0 s | 2,9 s |
| 1 | Accroche : « Il roule. » puis « Il bascule aussi. » | 2,9 s | 6,5 s |
| 2 | Avant de commencer (4 cartes) | 9,4 s | 12,7 s |
| 3 | Tuto : le montage en 7 étapes, avec « plancher environ tous les 2 m » (`a_valider`) | 22,1 s | 51,6 s |
| 4 | Garde-corps en coupe | 73,7 s | 12,7 s |
| 5 | En service (5 cartes ; vent : « Seuil : la notice ») | 86,3 s | 16,2 s |
| 6 | Déplacer l'échafaudage : « Personne dessus : INTERDIT », rien de non arrimé, roues bloquées de nouveau | 102,5 s | 10,4 s |
| 7 | Vérifications (4 cartes) | 112,9 s | 12,3 s |
| 8 | Remonter l'information | 125,2 s | 12,4 s |
| 9 | Message final + logo | 137,6 s | 4,4 s |
| 10 | Fin animée du logo | 141,9 s | 7,2 s |

## Points à valider (`a_valider`)

Ces formulations dépendent du chantier ou du matériel. Elles portent le drapeau `"a_valider": true` dans
`config.json`, et le rendu les liste à la fin.

| Clé | Texte actuel |
|---|---|
| `systeme_echafaudage` | Nom du système vide. **Aucun dossier `reference/`** n'existe dans le dépôt, donc aucune notice n'a pu être lue : la séquence de montage est générique. Si vous renseignez `nom`, la carte « Notice du fabricant » affiche « Notice : *nom* ». |
| `textes.fr.commun.canal_remontee` | « Chef d'équipe ou responsable sécurité » (canal de remontée, vidéos 1, 2 et 3) |
| `textes.fr.fixe.tuto` | Les 7 étapes du montage de l'échafaudage fixe |
| `textes.fr.fixe.dessus[3]` | « Accès par l'échelle ou l'escalier prévu » |
| `textes.fr.fixe.controles[3]` | « Après intempéries ou modification » |
| `textes.fr.roulant.avant[1]` | « Plaque signalétique : hauteur maximale » |
| `textes.fr.roulant.tuto` | Les 7 étapes du montage de l'échafaudage roulant |
| `textes.fr.roulant.service[3]` | « Accès par l'escalier ou l'échelle prévus » |
| `textes.fr.roulant.verifs[1]` | « Chaque jour : feuille à la trappe » (pancarte d'état de l'échafaudage) |

Si une notice est ajoutée dans `reference/`, elle devient la source prioritaire. Reportez alors le nom du
système et l'ordre des étapes dans `systeme_echafaudage` et `textes.fr.<fixe|roulant>.tuto.etapes` (6 mots au plus
par étape), puis relancez le rendu.

## Règles de contenu

- **Aucun chiffre inventé.** Les seuls chiffres autorisés sont :
  - garde-corps de 1 m à 1,10 m ;
  - plinthe de 10 à 15 cm, affichée car la place le permet (`show_plinthe_hauteur`) ;
  - « tous les 3 mois » ;
  - « environ tous les 2 m » pour le plancher d'un roulant ;
  - « 5 minutes » dans « Ne retirez jamais une protection, même 5 minutes. »
- Aucun rapport hauteur/base, aucune vitesse de vent, aucune charge en kg, aucun nombre d'ancrages : ces valeurs renvoient à **la notice du fabricant**.
- **Statistique** : aucune par défaut. Avec `"show_chiffres": true`, l'accroche de la vidéo 1 ajoute seulement « Les chutes de hauteur sont l'une des premières causes d'accidents du travail mortels (INRS) ».
- **Ton positif** pour la remontée d'information : on remercie de prévenir, on ne culpabilise jamais.

## Modifier les textes

Tous les textes sont dans [`config.json`](config.json), sous `textes.fr`, en quatre blocs : `commun`, `chutes`,
`fixe` et `roulant`. Un `\n` force un retour à la ligne ; une ligne compte au plus 6 mots. Un texte peut être une chaîne, ou un objet
`{ "texte": "…", "a_valider": true }`.

Pour **ajouter une langue**, copiez `textes.fr` sous une autre clé (par exemple `"ro"`) et traduisez-la. Une clé
absente reprend le français. Lancez ensuite `npm run render -- --video all --lang ro` : les fichiers prennent le
suffixe `_ro`. Les durées s'adaptent seules, puisque chaque temps de lecture est calculé à partir du nombre de mots.

## Installation, aperçu, rendu

Il faut **Node.js 18 ou plus récent** et **ffmpeg**.

```bash
cd securite-chutes
npm install                       # GSAP + Playwright 1.63.0
npx playwright install chromium   # seulement si le navigateur de Playwright n'est pas déjà installé
```

Playwright est figé en 1.63.0 pour correspondre au navigateur installé. Avec un autre Chromium, indiquez son
chemin dans `CHROMIUM_PATH`.

Pour installer ffmpeg :
- Linux : `sudo apt install ffmpeg`
- macOS : `brew install ffmpeg`
- Windows : `winget install ffmpeg`

```bash
npm run dev                                        # aperçu avec curseur : ?video=chutes|fixe|roulant, &t=12.5
npm run render -- --video chutes                   # une vidéo
npm run render -- --video all                      # les trois (aussi : --video fixe,roulant)
npm run render -- --video all --sans-audio         # + les versions muettes (output/<nom>_muet.mp4)
npm run lisibilite -- --video fixe                 # contrôle de lisibilité seul + planches
npm run controle -- --video roulant                # contrôle d'anomalies seul (sur le MP4 existant)
npm run stills -- 12,30.5 --video chutes --scenes  # images clés dans frames/stills/ + temps des scènes
```

Le rendu est **déterministe** : la timeline est avancée image par image à 30 i/s, chaque image est capturée,
puis ffmpeg assemble le MP4 et y mixe la bande son (AAC 192 kb/s).

## Contrôles à chaque rendu

**Lisibilité.** Le contrôle vérifie :
- le nombre de mots ;
- le temps pendant lequel chaque texte est entièrement visible et immobile, comparé au temps requis ;
- 3 blocs au plus à la fois ;
- aucun texte qui apparaît pendant la lecture d'un autre ;
- les tailles minimales (48 / 56 / 72 px), 6 mots au plus par ligne, aucun texte plus large que sa zone.

Le rendu s'arrête au moindre problème ; `--no-strict` permet de rendre quand même.

**Anomalies** :
- dans la page :
  - texte recouvert, ligne tronquée, texte hors cadre ;
  - chevauchement de textes, texte qui sort de sa carte ;
  - élément résiduel : autre scène ou morceau de transition encore visible ;
  - animation hors de sa scène.
- dans le MP4 :
  - écran presque vide plus de 0,5 s ;
  - coupure sèche, c'est-à-dire un saut autour d'une transition ;
  - mélange rouge et bleu (violet) ;
  - mouvement pendant la pause de fin de scène.
- dans le son : aucun écrêtage après l'encodage AAC, même durée pour l'image et le son.

Le seul cas déclaré « attendu » est la fin animée : l'hexagone s'y dessine à la taille réelle de celui du logo.

**Planches de contact** dans `output/controle/<vidéo>/` :
- `planche_lecture_*.png` : une image au milieu de la lecture de chaque texte ;
- `planche_video_*.png` : une image toutes les 2 s de la vidéo finie ;
- `rapport.json` : le rapport d'anomalies.

Ce dossier est régénéré à chaque rendu et n'est pas versionné.

**Résultat actuel** : lisibilité OK et aucune anomalie pour les trois vidéos.

## Organisation

| Chemin | Rôle |
|---|---|
| `config.json` | Palette, logos, options (`show_chiffres`, `show_synapsis_credit`, `show_plinthe_hauteur`), système d'échafaudage et **tous les textes**. |
| `src/index.html` | Page unique : `?video=chutes`, `fixe` ou `roulant`, plus `&lang=`. |
| `src/js/lib.js` | Textes, ajustement, temps de lecture, motif hexagonal et transition de 0,3 s (repris de securite-poussieres). |
| `src/js/pictos.js` | Panneaux d'obligation, de danger et d'interdiction, et les icônes. |
| `src/js/commun.js` | Éléments mis en commun : <ul><li>dessins : compagnon, balisage, garde-corps, échafaudages fixe et roulant ;</li><li>scènes : ouverture, grilles de cartes, tuto, garde-corps, remontée longue et courte, message final, fin.</li></ul> |
| `src/js/chutes.js`, `fixe.js`, `roulant.js` | Les scènes propres à chaque vidéo et l'ordre des scènes. |
| `src/js/main.js` | Chargement, timeline unique, contrôles des textes, aperçu. |
| `scripts/render.mjs` | Rendu, contrôles, planches, `output/timings.json`, liste des points à valider. |
| `output/` | Les trois MP4 et `timings.json` (versionnés). |

## Sources

- **INRS** :
  - dossier « Chutes de hauteur » (prévention, priorité aux protections collectives) ;
  - dossier « Chutes de plain-pied » ;
  - pages et brochures sur les échafaudages (fixes et roulants : montage, utilisation, vérifications).
- **Code du travail** :
  - article R4323-59 (priorité aux protections collectives) ;
  - articles R4323-69 à R4323-80 (échafaudages : montage, démontage et modification par du personnel formé, sous la direction d'une personne compétente, notice du fabricant ou plan de montage, garde-corps, planchers, charge admissible) ;
  - articles R4534-4 et R4534-6 (bâtiment et génie civil : protection contre les chutes).
- **Arrêté du 21 décembre 2004** relatif aux vérifications des échafaudages (avant mise en service, état de conservation journalier, vérification au moins tous les 3 mois).
- **Recommandation CNAM R457** : prévention des risques liés au montage, au démontage et à l'utilisation des échafaudages roulants.
- **Normes** :
  - NF EN 12810 : échafaudages de façade à composants préfabriqués ;
  - NF EN 12811 : équipements temporaires de chantier, échafaudages ;
  - NF EN 1004 : échafaudages roulants de service.
