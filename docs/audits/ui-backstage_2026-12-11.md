# Audit complet UI et UX de Backstage

11 décembre 2026 · Branche `main` · Révision `cdc1f9f`

## Décision

**Refondre l’accueil et la navigation, puis faire évoluer le catalogue et les fiches par étapes.** Les grilles Films, Séries et Documentaires reposent déjà sur une base commune. Le travail du 8 décembre a compacté les filtres, rétabli l’ouverture des cartes au clavier et aligné la position de l’action principale sur les fiches Films et Séries. La refonte doit porter en priorité sur le premier écran et les transitions entre recherche, lecture, demandes et suivi personnel.

L’objectif est une expérience de streaming reconnaissable par ses affiches au premier plan, ses rayons courts et sa reprise directe, avec le violet et l’identité de Backstage. Aujourd’hui, la reprise des colocataires retombe sur une fiche et affiche un message de synchronisation. Sur mobile, une carte de gestion vide repousse « Choisir un film » sous la ligne de flottaison. La recherche d’en-tête change de périmètre selon le dernier rayon et ses filtres. En parallèle, la Watchlist accepte des titres hors serveur que son filtre ne peut ensuite retrouver.

| Option | Effet attendu | Décision |
|---|---|---|
| Retouches de couleurs, boutons et animations | Affine la présentation. Le premier écran et l’enchaînement recherche → fiche → lecture gardent leurs frictions. | Gain limité |
| Refonte progressive du frontend | Transforme l’accueil, stabilise les destinations, puis réutilise la grille et les comportements existants. | **Retenue** |
| Réécriture globale | Reprend les intégrations, comptes, règles d’accès et catalogues avec une charge de régression élevée. | Hors du besoin UI |

## Ce qu’on verrait dans la version cible

| Écran | Composition cible | Comportement attendu |
|---|---|---|
| Accueil, profil avec une reprise | Une mise en avant facultative avec fond ciné, titre, durée restante si connue et **Reprendre**. Puis « Continuer à regarder » pour les autres programmes et un rayon de titres disponibles. | Une mise en avant statique. Si le fond manque ou qu’aucun titre ne s’y prête, la première rangée remonte. Le rayon « Nouveaux sur le serveur » utilise une date d’arrivée fiable quand elle existe. |
| Accueil, premier usage | « À regarder maintenant » avec affiches et « Choisir un film » au premier écran. Recommandations et listes pertinentes plus bas. | La page offre une action même avec zéro reprise. Les locations et les demandes restent accessibles dans « Mes demandes et locations », avec un signal à l’accueil seulement en cas d’événement utile. |
| Bibliothèque | Grille commune, affiches 2:3, titres sur deux lignes, barre courte. Les rayons éditoriaux appartiennent à l’accueil, la grille sert à parcourir ou filtrer toute la collection. | Disponible, accès via location immédiate ou série partielle apparaissent quand cette information change le geste suivant. « En route » reste accessible et affiche sa progression. |
| Recherche | Entrée globale stable. Résultats regroupés par « À regarder », « En route » et « À demander », avec le type de média et l’action cohérente. | Le local s’affiche immédiatement, TMDB arrive ensuite avec un état propre. La recherche dans le catalogue actif reste disponible comme filtre de cette vue. |
| Fiche | Titre et métadonnées affichés une fois, synopsis accessible tôt, **Lire**, **Reprendre**, **Louer** ou **Demander** à la même place. | Pour une série, le prochain épisode et la disponibilité par saison précèdent le casting. Sur mobile, l’action reste accessible avec la barre système. La fiche de secours garde l’affiche et réduit la hauteur du bandeau. |
| Espace personnel | Journal privé, « Ma liste » et Favoris personnels, lien distinct vers les Listes partagées. | Un titre hors disque peut rester dans Ma liste et dans le Journal selon les actions de l’utilisateur. Le statut sur le serveur et l’état personnel restent indépendants. |
| Notifications | Une notification de disponibilité donne une action explicite « Voir la fiche ». | L’utilisateur retrouve le bon titre, et la fiche affiche l’accès réel pour son compte au moment du clic. |
| Administration | Un espace de gestion à densité adaptée, accessible depuis le compte sur toutes les largeurs. Les états de chargement sont propres à chaque rubrique. | Les onglets utilisateurs, stockage, sauvegardes et activités restent utilisables quand une autre intégration est indisponible. |

### Direction artistique et interactions

- **Palette.** Fond anthracite, surface légèrement relevée, texte blanc cassé, violet Backstage sur l’action et le focus. Garder le clair avec la même hiérarchie. Préférence « Système / Clair / Sombre » persistante et appliquée dès l’ouverture.
- **Typographie.** Une sans-serif lisible pour la navigation, les actions et les fiches. Réserver la serif déjà présente aux grands titres éditoriaux, si elle contribue à l’identité.
- **Images.** 16:9 pour une mise en avant ou une reprise, 2:3 pour une affiche. Dégradé local derrière le texte, images responsives, secours uniforme sans dépendance distante. Préserver la place de l’image au chargement.
- **Mouvement.** Environ 150–220 ms pour le survol et l’ouverture, évitables selon la préférence de mouvement réduit. Sur mobile, les gestes essentiels restent disponibles sans survol. Le clavier accède aux actions, la fiche se ferme avec Échap ou Retour et la carte retrouve son focus.
- **Vocabulaire.** « À demander », « En recherche », « Téléchargement », « Indexation », « Disponible » et « Lecture momentanément indisponible » décrivent l’étape. « Seerr », « Jellyfin » et les détails d’erreur technique restent utiles lorsqu’un diagnostic ou une configuration est nécessaire.

### Navigation proposée

| Bureau | Mobile | Destination |
|---|---|---|
| Accueil | Accueil | Reprendre, regarder maintenant, choisir un film. |
| Bibliothèque avec Films, Séries et Documentaires accessibles depuis la barre | Bibliothèque, puis Films, Séries et Documentaires sous le titre | Parcourir, filtrer, trier et suivre « En route » par collection. |
| Champ ou bouton Rechercher | Recherche dans la barre basse | Résultats globaux, indépendants du dernier rayon. |
| Carnet | Carnet | Ma liste, Favoris et Journal privé, puis accès clairement nommé aux Listes partagées. |
| Profil et notifications | Profil et notifications en haut | Compte, réglages, demandes et locations, administration selon le rôle. |

Ce regroupement est une hypothèse de conception à valider sur deux tâches de navigation. Un coloc doit trouver Documentaires puis une location prête à partir du premier écran. Un utilisateur qui revient sur un onglet Films doit retrouver ses filtres et sa position.

## Constats prioritaires

| Sujet | Ce qui se passe dans la version auditée | Incidence sur la refonte |
|---|---|---|
| **Reprendre** | Le clic colocataire ouvre la fiche avec un message de synchronisation car son index de disponibilité n’est pas chargé. Côté admin, le lancement ne propage pas systématiquement la saison et l’épisode affichés. | Employer le parcours d’autorisation déjà prévu par la lecture et propager la cible précise. Rejouer film et épisode pour les deux rôles. |
| **Recherche** | Le champ hérite de la collection, des filtres et de leurs changements. Les suggestions locales attendent la réponse distante. Une ancienne suggestion peut rester utilisable pendant une nouvelle recherche. | Distinguer recherche globale et filtre local. Gérer les deux sources et ignorer les résultats obsolètes, y compris au clavier. |
| **Ma liste** | L’API sauvegarde un résultat TMDB sans disponibilité serveur, et le filtre Watchlist hérite de la sélection du catalogue suivi. | Exposer la liste personnelle depuis les données utilisateur, avec une fiche et un statut adaptés à chaque titre. |
| **Accueil** | « Continuer à regarder », puis locations ou demandes, puis découverte et activité. Avec seulement deux reprises, le bureau a beaucoup d’espace libre, et une location vide occupe le premier écran mobile. | Faire monter les titres lisibles et le choix d’un film, donner une place compacte aux événements de gestion. |
| **Fiche** | Le secours visuel répète titre et crédits, le synopsis descend sous le suivi et la note. Le JSX affiche littéralement des séquences telles que `\u00b7` sur certaines lignes. | Donner un titre à la page, un bloc d’action et le synopsis avant le suivi. Corriger le texte et mutualiser les secours. |
| **Chargement** | L’accueil attend les recommandations et, pour l’admin, les demandes externes avant de livrer son bloc principal. Une barrière commune attend plusieurs appels pour l’admin. | Charger la reprise et la navigation d’abord, puis les blocs externes indépendamment. Déclencher les I/O lourdes à l’ouverture de la rubrique qui les utilise. |
| **Thème et cohérence** | Le thème repart en clair et plusieurs classes conditionnelles suivent le thème système. Les images, états d’import et actions de suivi changent d’une surface à l’autre. | Appliquer une préférence unique et réutiliser les composants de média et d’état, à mesure que les écrans évoluent. |
| **Lisibilité** | Des combinaisons cibles sont sous 4,5:1 pour le petit texte. Le cyan de la note publique sur blanc est autour de 2,43:1. | Donner aux liens, métadonnées et états des couleurs de texte dédiées pour chaque thème et vérifier aussi le focus. |

Les preuves, gravités et verdicts sont détaillés dans les six axes. La vue d’ensemble garde les sujets qui changent l’ordre des lots.

## Plan de réalisation

Chaque lot vise une livraison indépendante avec une vérification par parcours. **S** correspond à une intervention courte, **M** à environ une demi-journée et **L** à un chantier plus long. Les critères chiffrés sont des cibles de conception.

| Lot | Périmètre | Critère de sortie | Effort |
|---|---|---|---|
| **1. Rétablir la reprise et les états** | Corriger l’accès colocataire et la cible épisode. Consolider l’état de lecture et les messages d’échec. Traiter les courses de sélection et les réponses obsolètes qui ouvrent le mauvais contenu. | Un clic reprend le film ou le bon épisode sur un compte lié. Compte non lié, location expirée et synchronisation indisponible donnent chacun un état actionnable. | M à L |
| **2. Définir le socle visuel** | Thème persistant, couleurs et focus, affiche et fond de secours, styles des boutons et états. Extraire les éléments partagés à l’occasion de leur usage. | Clair et sombre cohérents avec l’OS dans les quatre combinaisons. À 390 px, les actions principales restent utilisables et les animations suivent le réglage de mouvement réduit. | M à L |
| **3. Refaire l’accueil** | Reprise, rayons courts et jouables, traitement du premier usage, accès visible à « Choisir un film ». Chargement local avant recommandation ou demandes. | À 390 × 844, un titre jouable ou « Choisir un film » est exploitable au premier écran. Avec trois reprises ou un service externe lent, l’accueil montre quand même les éléments prêts. | L |
| **4. Réorganiser navigation et recherche** | Accueil, Bibliothèque et espace personnel avec accès cohérent sur bureau et mobile. Recherche globale locale et distante, sources et retours indépendants. | Chercher un film, une série ou un documentaire depuis n’importe quel rayon retrouve le même titre. Entrée, Échap et Retour restent cohérents. Les filtres de grille sont retrouvés au retour. | L |
| **5. Aligner les fiches et les statuts** | Hiérarchie film/série/TMDB, états communs, synopsis, épisodes, bouton principal, notification vers une fiche. | Depuis une grille, la recherche ou une notification, une même situation de disponibilité présente la même action. Une série partielle expose précisément les épisodes disponibles. | L |
| **6. Rendre le suivi personnel accessible** | Ma liste, favoris et Journal accessibles, Listes partagées identifiables, demandes et locations dans un espace dédié. | Un titre TMDB ajouté à Ma liste est retrouvable. Un film vu et sur le disque apparaît en Bibliothèque et au Journal, puis reste au Journal après retrait du disque. | L |
| **7. Accélérer la gestion et consolider** | Chargement administration par onglet, mise à jour par fiche et rafraîchissement du catalogue protégé contre les anciennes réponses. Nettoyer les variantes remplacées. | Une panne d’intégration laisse les autres rubriques fonctionnelles. Les principaux parcours navigateur passent sur les deux profils et sur mobile. | L |
| **8. Enrichir le choix du soir** | Démarrer par une seule expérimentation avancée parmi les idées ci-dessous. | Mesurer le nombre de gestes jusqu’à un titre réellement jouable, puis décider sur usage. | M à L |

### Cas à vérifier sur la future interface

| État du titre pour ce profil | Action principale | Où il reste visible |
|---|---|---|
| Disponible et autorisé, sans progression | Lire | Bibliothèque, résultats, rayons de titres jouables. |
| Disponible et autorisé, avec progression | Reprendre, avec la cible film ou épisode | Même périmètre et rangée Continuer. |
| Disponible, accès via location immédiate | Louer pour regarder | Bibliothèque et résultats, avec l’étape de location explicite. |
| Demande en cours ou fichier en indexation | Voir l’état | En route, résultats et demandes personnelles. |
| Hors serveur et sans demande | Demander ou Louer selon le profil | Résultats distants et Ma liste s’il a été enregistré. |
| Vu et ensuite retiré du disque | Voir la fiche ou demander à nouveau selon le profil | Journal et autres listes où il a été enregistré. |

Pour les médias déjà suivis, le bouton doit être calculé depuis l’accès du profil, la disponibilité du fichier ou de l’épisode, puis la progression. Ce calcul garde les protections de la route de lecture, dont le contrôle de location et le compte Jellyfin associé. Les aperçus et les rayons doivent aussi tolérer l’expiration d’une location entre le rendu et le clic.

## Idées à tester après le socle

| Idée | Expérience | Données et limite |
|---|---|---|
| **Trois choix pour ce soir** | Un clic affiche trois titres jouables, avec une raison courte et la durée connue. Une option permet de renouveler la sélection. | Exploiter disponibilité et historique. Vérifier l’accès du compte pour distinguer lecture directe et location immédiate. Garder le questionnaire de sélection personnalisé comme option. |
| **Épisode suivant à l’accueil** | Après un épisode terminé, une série peut rester dans « Continuer » grâce au prochain épisode jouable. | Réutiliser la logique de progression et de cible déjà disponible dans la fiche série, avec validation de la disponibilité de l’épisode. |
| **Soirée coloc prête à lancer** | Filtrer le vote sur les titres réellement disponibles, puis ouvrir le titre gagnant avec l’action qu’autorise le compte. | Le vote existe déjà. Relier sa provenance `server` à la disponibilité et aux droits de lecture avant de promettre une séance. |
| **Retirer de « Continuer »** | Retirer un titre de la rangée et pouvoir annuler. Il peut revenir après une nouvelle lecture. | Ajouter une préférence par profil, appliquée avant la limite des reprises. La progression et le Journal suivent leurs règles habituelles. |
| **Locations à regarder avant échéance** | Une courte rangée remonte uniquement les titres disponibles qui expirent bientôt. Une date et une action suffisent. | Le tableau actuel possède déjà les dates et états (`DashboardHome.jsx:153–179`, `rentals.js`). Masquer la rangée à vide et limiter la visibilité à l’utilisateur concerné. |
| **Collections à thème à partir des listes partagées** | Épingler une sélection de la coloc sur l’accueil, avec « Voir la liste ». | Réutiliser les Listes (`ListsView.jsx`, `backend/journal_api.py:321`). Un épinglage volontaire maîtrise le nombre de rayons et conserve le périmètre de partage. |

Le détail de l’axe Idées vérifie les fonctionnalités proches et les données manquantes. La première expérimentation proposée est « Trois choix pour ce soir », après mise en place d’une définition fiable de ce qui est jouable.

## Périmètre et vérification

Audit en mode complet des parcours Accueil, Films, Séries, Documentaires, navigation, recherche, fiches, début de lecture, demandes, locations, Journal, Listes et accès à l’administration. Le chat, les soirées, le cinéma et la recommandation sont revus là où ils croisent la découverte. Le rapport repose sur une lecture croisée du frontend React, des routes FastAPI concernés et des helpers. L’audit du 8 décembre a servi de référence pour identifier les corrections déjà livrées.

Treize captures Chromium du frontend compilé, avec données et affiches synthétiques. Le navigateur a rejoué l’ouverture d’une fiche et le clic « Reprendre » d’un colocataire. La fixture neutralise les effets réseau et les transitions. Les temps de réponse réels, le contraste exhaustif, les gestes tactiles sur appareil et la lecture réelle Jellyfin restent à mesurer. La simulation n’a utilisé aucune base réelle. La compilation, le lint, les 56 tests frontend et les 4 tests du pont de lecture passent.

La contre-vérification indépendante a rejoué les **47 constats** documentés par axe, dont plusieurs éclairent le même problème. **46 sont confirmés et 1 est plausible**. Le cas plausible porte sur la visibilité du message d’échec quand le navigateur laisse l’onglet Backstage en arrière-plan. Les **7 idées** de l’axe dédié ont aussi été revues pour confirmer leurs dépendances et leur faisabilité. Leur intérêt en usage reste à valider.

[Index des captures](ui-backstage_2026-12-11/captures/INDEX.md) · [Audit Films et Séries du 8 décembre](films-series_2026-12-08.md)

| Axe | Preuves et verdicts | Confirmés | Plausibles |
|---|---|---:|---:|
| Défauts | [Défauts](ui-backstage_2026-12-11/axes/defauts.md) | 8 | 0 |
| Qualité du code | [Qualité](ui-backstage_2026-12-11/axes/qualite.md) | 7 | 0 |
| Expérience utilisateur | [Parcours UX](ui-backstage_2026-12-11/axes/ux.md) | 13 | 1 |
| Uniformisation | [Uniformisation](ui-backstage_2026-12-11/axes/uniformisation.md) | 8 | 0 |
| Épuration du code et de l’interface | [Épuration](ui-backstage_2026-12-11/axes/epuration.md) | 10 | 0 |
| Idées nouvelles | [Idées](ui-backstage_2026-12-11/axes/idees.md) | 7 faisabilités | 0 |

### Regroupements et périmètre des constats

- **Lot 1** · DEF-1/2 et UX-01 décrivent le même parcours de reprise. UX-07/08 et DEF-5/7 concernent les transitions de lecture, de fiche et de liste.
- **Lots 2 et 5** · UX-13 recoupe UNI-01. UX-06 et EPU-10 décrivent la fiche sans fond et ses informations répétées. UNI-02/03/05 concernent les états, images et actions de fiche.
- **Lot 3** · UX-03/10, QUA-1 et EPU-5/6/8 traitent l’ordre, la densité et le chargement de l’accueil.
- **Lot 4** · DEF-4/6, UX-02/09 et QUA-5 couvrent la portée de recherche et les réponses distantes, avec UNI-04 pour la navigation.
- **Lots 5 et 6** · DEF-8, UX-05 et IDE-6 se rejoignent sur les notifications. DEF-3, UX-04 et UNI-07 se rejoignent sur Ma liste.
- **Lot 7** · QUA-2/3/4/6/7 et EPU-1/4 apportent les principaux sujets de mise à jour, d’isolation et de maintenance.

La contre-vérification n’a réfuté aucun constat transmis. Les anciennes régressions déjà corrigées, dont l’ouverture d’une série dans une fiche film depuis la recherche et la carte du catalogue inaccessible au clavier, ont été écartées du bilan dès le cadrage.

## Suivi de réalisation

| Lot | État | Modifications |
|---|---|---|
| 1. Reprise et états | Terminé | Reprise Jellyfin ciblée selon le profil connecté, avec saison/épisode et contrôle d’accès API conservé. Gardes anti-réponses tardives sur recherche, fiche TMDB et listes. |
| 2. Socle visuel | Terminé | Thème système/clair/sombre mémorisé et configurable; contraste, focus, mouvement réduit et affiches de secours harmonisés. |
| 3. Accueil | Terminé | Accueil recentré sur les titres disponibles; rayons vides masqués, attente/erreurs compactes et catalogue affiché sans attendre tout le tableau de bord. |
| 4. Navigation et recherche | Terminé | Recherche globale Tous/Films/Séries/Docs avec résultats locaux immédiats et TMDB en complément; Journal, À voir et Listes réunis sous Carnet sur bureau et mobile. |
| 5. Fiches et statuts | Terminé | Hiérarchie des fiches clarifiée, affiches de secours et actions film/série harmonisées; notifications liées à un média ouvrent sa fiche, migration SQLite additive. |
| 6. Carnet personnel | Terminé | Vue À voir distincte du Journal et des Listes, incluant les médias hors serveur, avec filtres par disponibilité, accès fiche et retrait. |
| 7. Fiabilité et épuration | Terminé | Chargement admin par section avec cache et invalidation ciblée; requêtes tardives ignorées pour les listes de médias et le tableau de bord. Retrait des styles et assets Vite inutilisés. |

Le Lot 1 n'a pas fait l'objet d'une lecture réelle dans Jellyfin; cette vérification reste à faire sur le serveur. Vérification locale: `npm run lint`, `npm run build` et `Python compileall` passent. Aucun test de suite ni déploiement n'a été lancé.
