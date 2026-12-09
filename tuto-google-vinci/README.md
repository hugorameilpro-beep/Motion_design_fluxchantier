# Tuto « Se connecter avec son adresse Vinci »

Un tuto en motion design pour les utilisateurs de **FluxChantier** : ouvriers, conducteurs de travaux, personnel
Vinci / Dumez. Il montre comment :
1. créer un **compte Google avec son adresse mail Vinci** ;
2. puis se connecter à FluxChantier avec **« Continuer avec Google »**.

Il est en français et s'adresse à des personnes peu à l'aise avec l'informatique, souvent sur chantier : il est
clair, lent et sans jargon.

| Livrable | Format | Fichier |
|---|---|---|
| Vidéo 16:9 | 1920×1080, 30 i/s, H.264, sans audio | [`output/tuto_google_vinci_horizontal.mp4`](output/tuto_google_vinci_horizontal.mp4) |
| Vidéo verticale | 1080×1920, mêmes scènes, autre mise en page | [`output/tuto_google_vinci_vertical.mp4`](output/tuto_google_vinci_vertical.mp4) |

Le temps de chaque scène est dans [`output/timings.json`](output/timings.json) et s'affiche à la fin de chaque rendu.
Le storyboard (une ligne par scène) est dans [`STORYBOARD.md`](STORYBOARD.md).

> ### À faire valider avant diffusion (`a_valider` dans `config.json`)
> 1. **L'écran du code reçu par mail** (étape 5, `textes.fr.etapes[4]`) : il n'en existe pas de capture de référence, il est donc redessiné de façon générique.
> 2. **« Pas de code ? Regardez les indésirables. »** (`textes.fr.bloque.indesirables`).
> 3. **Le contact d'aide** (`contact_aide`) : vide par défaut. La ligne « Besoin d'aide : … » ne s'affiche que s'il est rempli.
>
> **Captures de référence** : le dossier `reference/` (6 captures sur PC) n'était pas présent lors de la
> fabrication. Les captures n'ont donc pas pu être relues. L'ordre des écrans et les libellés viennent de la
> demande. Tous les libellés des maquettes sont dans `config.json` (`textes.fr.maquettes`) : comparez-les aux
> captures et corrigez-les si besoin, puis relancez le rendu.

## Confidentialité

- `reference/` contient des captures avec des données personnelles réelles. Il est dans `.gitignore` et n'est **jamais** commité. Ces captures ne servent qu'à relire l'ordre des écrans et les libellés : elles ne sont jamais reproduites ni affichées.
- Les écrans sont **redessinés et simplifiés** (cartes blanches arrondies, champs, boutons) dans le style FluxChantier.
- **Aucune marque reproduite** :
  - aucun logo Google : « Compte Google » est écrit en texte ;
  - le bouton « Continuer avec Google » porte une simple pastille générique.
- **Données fictives uniquement** :
  - Alex Martin, `alex.martin@vinci-construction.com` ;
  - date de naissance laissée en gabarit « JJ / Mois / AAAA » ;
  - code fictif ;
  - deux autres comptes génériques et grisés, en `example.com` / `example.org`.
- Aucun chantier, aucun nom, aucune adresse réels. La seule URL affichée est `lien_creation` (`accounts.google.com/signup`). La fenêtre FluxChantier n'affiche aucune adresse.

## Identité visuelle

Palette, police et style d'animation repris des tutos PWA FluxChantier (`../tuto-pwa-fluxchantier/`) :

| Couleur | Usage |
|---|---|
| `#0D564A` vert foncé | messages principaux, transition |
| `#149776` émeraude | textes secondaires, pastilles, boutons |
| `#11D7A7` menthe | **anneaux et surlignages uniquement**, jamais en texte sur fond blanc |
| `#A5D657` lime | rubans, bordure de la transition, coche |
| blanc | fond |

- **Police** : Inter, embarquée.
- **Logos** : le logo FluxChantier ouvre la vidéo. La fin reprend l'animation des tutos PWA : le S Synapsis se dessine, avec FluxChantier et Synapsis, **sans aucun changement de taille**.
- **Transition** : la vague aux couleurs du logo des tutos PWA, raccourcie à **0,3 s** (0,15 s pour couvrir l'écran, 0,15 s pour le découvrir) et identique entre toutes les scènes.
- **Gestes** :
  - le curseur de souris glisse puis clique, avec une onde menthe ;
  - un **anneau vert** pulse autour du champ ou du bouton à utiliser ;
  - le texte se tape au clavier, lettre par lettre, avec un curseur clignotant.
- **Repères** : chaque étape a sa **pastille numérotée** (1 à 8) et une **barre de progression** de 8 segments.

## Règles de lecture

Elles sont vérifiées à chaque rendu.

| Règle | Valeur |
|---|---|
| Blocs de texte | 3 au maximum à la fois (2 au plus dans cette vidéo). |
| Longueur | 10 mots au plus pour un message principal, 8 pour une instruction, 6 par ligne. |
| Taille | 72 px pour les messages principaux, 56 px pour les secondaires, jamais moins de 48 px. Les textes des maquettes sont décoratifs : l'instruction est toujours à côté, en grand. |
| Temps | Texte immobile au moins **max(2,5 s ; 0,5 s par mot + 1 s)**. Les étiquettes restent jusqu'à la fin de la scène. |
| Ordre | Aucun texte n'apparaît pendant la lecture d'un autre. Pas d'écran vide de plus de 0,5 s. Pause fixe de 0,5 s en fin de scène. |

**Durée** : 97,8 s au lieu des 60 à 80 s visés. Les temps de lecture imposés allongent surtout l'ouverture
(titre de 6 mots), l'accroche (deux phrases), « Avant de commencer » et « Si ça bloque » (deux phrases longues lues
l'une après l'autre). Pour raccourcir, il faudrait retirer du texte.

## Déroulé et temps de chaque scène

| # | Scène | Début | Durée | À l'écran |
|---|---|---|---|---|
| 0 | Ouverture | 0,0 s | 5,5 s | Logo FluxChantier, « Se connecter avec son adresse Vinci » |
| 1 | Accroche | 5,5 s | 8,5 s | « Un compte Google avec votre adresse Vinci. » puis « Une seule fois. » |
| 2 | Avant de commencer | 13,9 s | 8,0 s | « Votre boîte mail Vinci ouverte. » « Le code arrive dessus. » |
| 3 | Étape 1 : la page de création | 21,9 s | 5,7 s | La barre d'adresse se tape : `lien_creation` |
| 4 | Étape 2 : prénom et nom | 27,5 s | 8,0 s | « Alex » et « Martin » tapés, puis Suivant ; étiquette « Nom : facultatif » |
| 5 | Étape 3 : naissance et genre | 35,5 s | 5,9 s | Gabarit « JJ / Mois / AAAA » et « Genre », puis Suivant |
| 6 | Étape 4 : adresse Vinci | 41,4 s | 5,9 s | « Adresse e-mail ou numéro de téléphone » : adresse fictive tapée, puis Suivant |
| 7 | Étape 5 : le code par mail | 47,3 s | 9,4 s | Mail reçu avec un code fictif, « Recopiez-le. », code tapé, Suivant (`a_valider`) |
| 8 | Étape 6 : mot de passe | 56,7 s | 7,5 s | Mot de passe masqué, confirmation, case « Afficher le mot de passe » ; étiquette « Lettres, chiffres, symboles » |
| 9 | Étape 7 : compte créé | 64,2 s | 4,7 s | Carte « Alex Martin », adresse fictive, coche |
| 10 | Étape 8 : Continuer avec Google | 68,8 s | 9,1 s | Bouton « Continuer avec Google » (pastille générique), puis la liste : 2 comptes grisés, la ligne Vinci surlignée |
| 11 | Si ça bloque | 78,0 s | 10,1 s | Compte déjà existant ; pas de code : indésirables (`a_valider`) ; aide si `contact_aide` est rempli |
| 12 | Message final | 88,1 s | 5,7 s | « Un compte, une adresse : vous êtes connecté. » |
| 13 | Fin (logo) | 93,8 s | 4,0 s | Le S Synapsis se dessine, avec FluxChantier et Synapsis |
| | **Total** | | **97,8 s** | Même durée en vertical (97,8 s). |

## Contrôles à chaque rendu

**Lisibilité.** Le contrôle vérifie :
- les mots et le temps d'affichage de chaque texte, comparé au temps requis ;
- 3 blocs au plus à la fois ;
- aucun texte qui apparaît pendant la lecture d'un autre ;
- la taille minimale et la largeur.

Le rendu s'arrête en cas de problème (`--no-strict` pour passer outre).

**Anomalies** :
- dans la page : textes recouverts ou tronqués, hors cadre, chevauchements, débordements, éléments résiduels, animations hors scène ;
- dans le MP4 : écrans presque vides plus de 0,5 s, coupures sèches (sauts autour des transitions), pause de fin de scène qui bouge.

**Planches de contact** dans `output/controle/<format>/` (régénérées à chaque rendu, non versionnées) :
- une image par texte ;
- une image par seconde ;
- 5 images autour de chaque transition.

Ces contrôles sont partagés avec les vidéos sécurité, dans [`../outils-video/`](../outils-video/).

## Modifier les textes

Tout est dans [`config.json`](config.json) :

| Clé | Contenu |
|---|---|
| `textes.fr` | Les textes lus. Un `\n` force un retour à la ligne. Un texte peut être un objet `{ "texte": …, "a_valider": true }`. |
| `textes.fr.maquettes` | Les libellés décoratifs des écrans. |
| `lien_creation` | L'adresse tapée à l'étape 1. |
| `contact_aide.texte` | Le contact d'aide. Vide, la ligne n'est pas affichée. |
| `donnees_fictives` | Le nom, l'adresse, le code et les comptes fictifs. |

## Installation, aperçu, rendu

Il faut **Node.js 18 ou plus récent** et **ffmpeg**. Playwright est figé en 1.63.0, aligné sur le navigateur
installé ; sinon, indiquez un autre Chromium avec `CHROMIUM_PATH`.

```bash
cd tuto-google-vinci
npm install
npm run dev                                # aperçu avec curseur : ?format=horizontal|vertical, &t=12.5
npm run render                             # 16:9
npm run render -- --format vertical        # vertical
npm run render -- --format all             # les deux
npm run lisibilite                         # contrôle de lisibilité seul (+ --format vertical)
npm run controle                           # contrôle d'anomalies seul, sur le MP4 existant
npm run stills -- 12,30.5 --scenes         # images clés dans frames/stills/ + temps des scènes
```

Le rendu est déterministe : la timeline unique `window.tl`, en pause, est avancée image par image à 30 i/s. Chaque
image est capturée, puis ffmpeg assemble le MP4 sans piste audio.

## Organisation

| Chemin | Rôle |
|---|---|
| `config.json` | Textes (`fr`), libellés des maquettes, données fictives, `lien_creation`, `contact_aide`. |
| `src/index.html` | Page unique : `?format=horizontal` ou `vertical`. |
| `src/styles.css` | Palette FluxChantier, textes, panneau d'étape, maquettes, curseur, anneau. |
| `src/js/lib.js` | Textes, ajustement automatique, temps de lecture (repris de securite-chutes). |
| `src/js/ui.js` | Transition en vague, logo S, curseur, clic, anneau, saisie, maquettes. |
| `src/js/scenes.js` | Les 14 scènes et leur mise en page dans les deux formats. |
| `src/js/main.js` | Chargement, timeline unique, rubans du fond, contrôles des textes, aperçu. |
| `scripts/render.mjs` | Rendu, contrôles, planches, `output/timings.json`, liste des points à valider. |
| `output/` | Les MP4 et `timings.json` (versionnés). |
