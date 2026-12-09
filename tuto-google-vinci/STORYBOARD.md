# Storyboard : « Se connecter avec son adresse Vinci »

Un tuto en motion design pour les utilisateurs de FluxChantier (ouvriers, conducteurs de travaux, personnel Vinci /
Dumez) :
1. créer un compte Google avec leur adresse mail Vinci ;
2. puis se connecter à FluxChantier avec « Continuer avec Google ».

Il est en 16:9 (1920×1080), avec une version verticale 1080×1920 qui reprend les mêmes scènes.

**Écran type** : à gauche (en haut en vertical), la pastille numérotée de l'étape, l'instruction en grand et la
barre de progression. À droite (en bas), une maquette simplifiée et redessinée dans le style FluxChantier. Le curseur y
clique, le clavier tape, et un anneau vert entoure le champ ou le bouton à utiliser. Aucun logo Google ni capture
réelle ; les données sont fictives.

**Transition** : la même partout, une vague aux couleurs du logo (vert foncé, bordée de menthe et de lime) qui couvre
puis découvre l'écran en 0,3 s. Chaque scène finit par une pause fixe de 0,5 s.

| # | Scène | Cible | À l'écran |
|---|---|---|---|
| 0 | Ouverture | 3 s | Logo FluxChantier, puis « Se connecter avec son adresse Vinci ». |
| 1 | Accroche | 5 s | « Un compte Google avec votre adresse Vinci. » puis « Une seule fois. » Icône de compte et icône de mail. |
| 2 | Avant de commencer | 5 s | « Votre boîte mail Vinci ouverte. » et « Le code arrive dessus. » Maquette d'une boîte de réception vide. |
| 3 | Étape 1 | 6 s | « Ouvrez la page de création de compte. » La barre d'adresse se tape : `accounts.google.com/signup` (`lien_creation`). |
| 4 | Étape 2 | 6 s | « Écrivez votre prénom et votre nom. » Le clavier tape « Alex » et « Martin », puis clic sur Suivant. Étiquette « Nom : facultatif ». |
| 5 | Étape 3 | 6 s | « Date de naissance et genre. » Champs en gabarit « JJ / Mois / AAAA » et « Genre », puis Suivant. |
| 6 | Étape 4 | 7 s | « Saisissez votre adresse Vinci. » Champ « Adresse e-mail ou numéro de téléphone » tapé avec `alex.martin@vinci-construction.com`, puis Suivant. |
| 7 | Étape 5 (`a_valider`) | 8 s | « Google vous envoie un code par mail. » puis « Recopiez-le. » Mail reçu avec un code fictif, recopié dans le champ, puis Suivant. |
| 8 | Étape 6 | 6 s | « Créez un mot de passe. » avec l'étiquette « Lettres, chiffres, symboles ». Champ masqué, champ de confirmation, case « Afficher le mot de passe ». |
| 9 | Étape 7 | 5 s | « Votre compte Google est créé. » Carte avec « Alex Martin », l'adresse fictive et une coche. |
| 10 | Étape 8 | 10 s | Retour sur FluxChantier. « Cliquez sur Continuer avec Google. » (pastille générique), puis « Choisissez votre compte Vinci. » Deux comptes génériques grisés, la ligne `…@vinci-construction.com` surlignée. |
| 11 | Si ça bloque | 8 s | « Compte déjà existant ? Connectez-vous avec cette adresse. » puis « Pas de code ? Regardez les indésirables. » (`a_valider`), puis « Besoin d'aide : » + `contact_aide`, seulement s'il est rempli (`a_valider`). |
| 12 | Message final | 4 s | « Un compte, une adresse : vous êtes connecté. » |
| 13 | Fin | 4 s | Animation de fin des tutos PWA FluxChantier : le S Synapsis se dessine, avec FluxChantier, sans saut de taille. |

Les durées réelles suivent les règles de lecture et s'affichent à chaque rendu (`output/timings.json`).
