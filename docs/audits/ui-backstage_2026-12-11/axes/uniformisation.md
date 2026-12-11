# Uniformisation de l’interface Backstage

Audit du 11 décembre 2026 sur `main` à `cdc1f9f`. Les preuves ci-dessous portent sur les versions actuelles des composants. Les captures avec données simulées illustrent la composition des écrans.

### UNI-01 · Le mode sombre mélange la préférence Backstage et celle du système

- **Gravité** · Important
- **Preuve** · `proto-ui/src/BackstagePrototype.jsx:305,1534,1653`. Le thème commence à `false` et le bouton ne modifie que l’état React. `proto-ui/src/components/DashboardHome.jsx:52,103,121`, `JournalView.jsx:79,84`, `ListsView.jsx:228`, `TMDBSearchBox.jsx:57` et `BackstagePrototype.jsx:2268` emploient `dark:`. Le CSS compilé émet `@media (prefers-color-scheme:dark)`.
- **Constat** · Après actualisation, Backstage revient en clair. Les fonds de progression, fonds d’affiche de secours et séparateurs cités suivent l’OS indépendamment de la bascule. Comptage avec `rg -n --count-matches --glob '*.jsx' 'dark:' proto-ui/src`, soit huit occurrences dans cinq fichiers.
- **Impact** · Le style sombre souhaité pour la vidéo doit être réactivé et des détails changent de contraste selon le poste.
- **Proposition** · Initialiser un thème `système | clair | sombre` mémorisé par appareil. Appliquer le thème résolu via un attribut racine qui pilote les variables de surface, texte, accent, bordure et focus ainsi que `color-scheme`. Tester au moins système clair + sombre forcé et système sombre + clair forcé.
- **Effort / confiance** · M · Haute, état lu et CSS compilé contrôlé.
- **Vérification** : CONFIRMÉ — Le thème est initialisé en clair à chaque montage. `rg` recompte 8 variantes `dark:` sur 5 fichiers (1+3+2+1+1), et le CSS compilé les associe à `prefers-color-scheme:dark`.

### UNI-02 · Trois écrans nomment différemment la même étape d’import

- **Gravité** · Important
- **Preuve** · `proto-ui/src/library.js:209-224` convertit `imported` en « Bientôt prêt » dans En route. `backend/core/dashboard.py:46-54,237-246` fournit « Indexation en cours » à l’Accueil, rendu dans `proto-ui/src/components/DashboardHome.jsx:249-251`. `proto-ui/src/components/AdminCenter.jsx:22-29,321` transforme `imported` en « Téléchargé — Jellyfin non confirmé ».
- **Constat** · Trois libellés disent qu’une même étape est en cours. Dans En route, `imported` partage le rendu de `available` si l’élément n’est pas encore prêt dans la collection.
- **Impact** · Après téléchargement, le passage par l’Accueil, la bibliothèque puis l’admin peut donner l’impression d’un changement d’état. La possibilité de lire reste la décision à rendre visible.
- **Proposition** · Adopter un vocabulaire commun orienté action. « Demande envoyée », « Recherche en cours », « Téléchargement », « En préparation » et « Prêt à regarder ». Fonder ce dernier état sur la disponibilité de lecture fournie au parcours et montrer le détail Jellyfin côté administration. Conserver les états cinéma et sortie future quand ils sont étayés.
- **Effort / confiance** · M · Haute, chaînes et chemins de rendu relus. La disponibilité réelle en production reste hors contrôle.
- **Vérification** : CONFIRMÉ — Les trois libellés de `imported` sont produits puis rendus par les chemins cités. Dans la grille, l'affichage « Bientôt prêt » concerne le titre placé En route, donc sans disponibilité immédiate selon la réponse catalogue.

### UNI-03 · Les affiches de secours diffèrent entre catalogue, fiche, accueil et carnet

- **Gravité** · Important
- **Preuve** · `proto-ui/src/BackstagePrototype.jsx:59-84` gère absence et erreur de chargement dans la grille. `proto-ui/src/components/SeriesDetailView.jsx:12-16` fait de même avec un autre composant. `DashboardHome.jsx:38-42,69-74,93-98,114-117,156-161`, `JournalView.jsx:81-84` et `ListsView.jsx:226-228` affichent un secours en fonction de la présence de l’URL, tandis que leurs balises `img` ne gèrent pas l’échec.
- **Constat** · Une URL présente qui répond en erreur bascule sur une vraie vignette de secours dans la bibliothèque. Les autres cartes conservent le rendu d’image cassée du navigateur. Les captures simulées illustrent le risque, tandis que le chemin d’erreur est établi dans le code.
- **Impact** · Un même titre peut être visuellement propre dans Films et paraître incomplet dans « Continuer à regarder » ou dans le Carnet.
- **Proposition** · Sortir le composant d’affiche de la grille, l’adapter aux ratios portrait et paysage et adopter un rendu local identique. Pour une affiche décorative qui accompagne le titre, garder `alt=""`. Normaliser séparément le traitement des chemins TMDB et des URL absolues.
- **Effort / confiance** · M · Haute, branches et attributs relus.
- **Vérification** : CONFIRMÉ — L'affiche catalogue et la vignette de fiche série gèrent `onError`. Sur l'Accueil, le Journal et les Listes, les branches citées testent la présence de l'URL seulement. Le constat repose sur ce chemin de rendu, avec affiches simulées dans les captures.

### UNI-04 · La barre change la portée de son action et le repère du Carnet selon l’écran

- **Gravité** · Important
- **Preuve** · `proto-ui/src/BackstagePrototype.jsx:1576-1580,1639-1643,1676-1690,1723-1743,1767,2472-2483`.
- **Constat** · Sur ordinateur « Journal » et « Listes » sont deux destinations. Sur mobile, « Carnet » ouvre toujours le Journal et rend les Listes accessibles dans des onglets. Sur ordinateur, l’action d’ajout utilise le titre de collection et le bouton n’apparaît pas pour un colocataire dans Séries. Le bouton mobile générique « Louer » apparaît sans ce filtre et ouvre une fenêtre qui dépend de la dernière collection. Depuis « Louer un film » dans l’Accueil, l’action bascule explicitement vers Films.
- **Impact** · Le repère mémorisé sur ordinateur diffère au téléphone. Le bouton global peut mener à un formulaire différent après un détour par Documentaires.
- **Proposition** · Partager un inventaire de navigation avec « Carnet » comme entrée personnelle et ses sous-vues explicites. Garder la recherche et la découverte globales. Placer l’action de location ou d’ajout dans la fiche avec le média déjà sélectionné, ou demander explicitement un type depuis une action globale.
- **Effort / confiance** · M · Haute sur les chemins identifiés. Le compromis entre « Carnet » unique et raccourcis desktop est un choix de design.
- **Vérification** : CONFIRMÉ — Les matrices de navigation et callbacks divergeant sur bureau et mobile sont bien actifs. « Carnet » réinitialise vers Journal, le bouton d'ajout reprend la collection, et le raccourci de l'Accueil sélectionne Films.

### UNI-05 · La fiche découverte déplace les commandes principales et expose le nom de l’intégration

- **Gravité** · Important
- **Preuve** · `proto-ui/src/components/TMDBMoviePreview.jsx:26-32,49-74` présente « Demander à Seerr » après le synopsis, les genres et le casting. `proto-ui/src/BackstagePrototype.jsx:149-150` propose « Demander ce film » et « Demander cette série ». `proto-ui/src/components/SeriesDetailView.jsx:136-145,184-196,253-255` propose « Télécharger » et place la commande en haut. `RecommendationFlow.jsx:39-46` propose « Demander ce film ». `ListsView.jsx:24-29` parle de demande « sur le serveur ».
- **Constat** · Quitter la grille pour un résultat TMDB de l’Accueil ou de la recherche change l’emplacement de l’action principale et son vocabulaire. Demander un média, louer un accès temporaire et lire sont des actions distinctes qui doivent conserver leur sens.
- **Impact** · Les colocataires et l’admin doivent relire l’écran pour savoir où intervenir et si l’action est immédiate.
- **Proposition** · Aligner les bannières des fiches de la bibliothèque et des découvertes sur un en-tête commun. Placer le CTA juste après le titre et les métadonnées. Standardiser « Lire », « Reprendre », « Demander ce titre » et « Louer … » selon l’action réelle, avec le nom du prestataire visible dans l’administration.
- **Effort / confiance** · L · Haute sur la composition et les libellés. L’intégration du composant demande un test par type de résultat et par rôle.
- **Vérification** : CONFIRMÉ — La fiche TMDB met son action après le synopsis et les crédits. La fiche média et les offres de listes emploient des libellés différents. Depuis un résultat externe de la barre, l'admin passe directement à la préparation de la demande, le colocataire à la fiche TMDB (`BackstagePrototype.jsx:921-936`).

### UNI-06 · La note personnelle sur cinq se saisit avec deux gestes

- **Gravité** · Mineur
- **Preuve** · `proto-ui/src/BackstagePrototype.jsx:1070-1077,2241-2265` utilise cinq boutons. Pour obtenir 3,5, cliquer sur la quatrième étoile la règle d’abord à 4, puis recliquer. `proto-ui/src/components/SeenDialog.jsx:74-88` propose directement les valeurs et sauvegarde avec le reste du formulaire.
- **Constat** · La fiche modifie et enregistre la note du média et son état personnel. Le Journal modifie une entrée de visionnage avec une validation explicite. Le contrôle visuel varie alors que les deux parlent d’une note sur cinq.
- **Impact** · L’utilisateur qui veut donner une demi-étoile depuis la fiche doit connaître la double action et passe d’abord par une écriture intermédiaire.
- **Proposition** · Un sélecteur commun permet l’accès direct aux demi-points et le retrait de la note. Donner un libellé propre à la portée de l’écriture selon le contexte et conserver les modalités de sauvegarde appropriées.
- **Effort / confiance** · M · Haute, calcul du demi-point et callbacks relus.
- **Vérification** : CONFIRMÉ — Hors note initiale 4, la quatrième étoile écrit d'abord 4 puis 3,5 après mise à jour. `SeenDialog` choisit directement la valeur 3,5 et n'envoie la note qu'à la validation du formulaire.

### UNI-07 · La Watchlist personnelle et les Listes communes utilisent des repères dispersés

- **Gravité** · Mineur
- **Preuve** · `proto-ui/src/BackstagePrototype.jsx:1789-1793,2108-2117`, `proto-ui/src/components/TMDBMoviePreview.jsx:69-71`, `DashboardHome.jsx:83-86` et `ListsView.jsx:250-257`.
- **Constat** · La Watchlist est une sous-vue de catalogue et une action personnelle en fiche. La destination « Listes » regroupe des listes communes à la colocation, avec un texte qui explique cette portée après l’ouverture.
- **Impact** · Un colocataire peut chercher un titre ajouté à sa Watchlist dans le Carnet et se demander si l’action est personnelle ou collective.
- **Proposition** · Donner un nom stable et français au suivi personnel, « À voir », avec une entrée unique accessible depuis le Carnet et un lien depuis le catalogue. Rendre « Listes partagées » explicite au point d’entrée. Conserver « Favoris » comme un signal distinct si la différence sert la navigation.
- **Effort / confiance** · M · Haute sur le périmètre des actions. L’amélioration doit être validée par un court test de repérage.
- **Vérification** : CONFIRMÉ — Le filtre et les CTA de watchlist visent l'état personnel. La destination « Listes » a une portée partagée, explicitée dans son en-tête. Le bénéfice du libellé proposé reste à mesurer en usage.

### UNI-08 · Les confirmations destructives sortent de l’interface Backstage

- **Gravité** · Mineur
- **Preuve** · `rg -n --count-matches --glob '*.jsx' 'window\.confirm\(' proto-ui/src` donne huit appels dans cinq fichiers. Exemples dans `proto-ui/src/BackstagePrototype.jsx:693`, `components/JournalView.jsx:41`, `components/ListsView.jsx:62,159` et `components/AdminCenter.jsx:65,93,220`. Les couches de dialogue de l’application utilisent `proto-ui/src/useLayer.js:6-11,97-129`.
- **Constat** · Les confirmations natives partagent les mêmes commandes du navigateur pour des opérations aux portées très différentes, du retrait d’une ligne privée jusqu’à la suppression sur disque.
- **Impact** · L’utilisateur ne retrouve pas les repères visuels, le bouton d’annulation et les intitulés d’action habituels lorsqu’il doit lire la portée d’une suppression.
- **Proposition** · Une confirmation Backstage réutilise la gestion existante du focus et d’Échap. Elle nomme l’objet et la conséquence et propose une commande précise comme « Retirer du journal », « Supprimer pour tous » ou « Supprimer du disque ». L’action d’annulation reçoit le focus initial.
- **Effort / confiance** · M · Haute sur le comptage et les parcours. Tester le focus et Retour sur les états empilés avant de livrer.
- **Vérification** : CONFIRMÉ — `rg` recompte 8 confirmations natives sur 5 fichiers (1+3+1+2+1). Les actions couvrent annulation de demande, retrait du Journal, révocation de lien, suppression d'un compte, liste ou fichier. `useLayer` fournit le socle de focus et de fermeture pour une confirmation Backstage.

