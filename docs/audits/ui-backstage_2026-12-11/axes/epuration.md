# Axe épuration de l’interface et du code

Base étudiée `cdc1f9f`. Les travaux Films/Séries du 8 décembre servent d’acquis.

## Code

### EPU-1 · Des styles et ressources de démonstration Vite sont encore dans le projet

- **Gravité** · Mineur.
- **Preuve** · `proto-ui/src/main.jsx:3–4` importe `App.css`. Le bloc gabarit occupe `App.css:1–185` et les styles de connexion commencent à 186. `git ls-files proto-ui/src/assets` confirme les fichiers `hero.png`, `react.svg` et `vite.svg`. Une recherche des noms de ressources, des identifiants `center`, `docs`, `spacer`, `next-steps` et des classes racines `counter`, `hero`, `ticks` dans les sources, pages et tests ne trouve aucune utilisation liée au gabarit.
- **Impact utilisateur** · Petit coût CSS livré et davantage de sélecteurs parasites à relire lors d’une refonte d’Accueil.
- **Proposition** · Retirer les 185 lignes du bloc gabarit (lignes vides comprises) et les trois ressources associées. Vérifier la connexion, la réinitialisation du mot de passe et les styles de cursor personnalisés après compilation.
- **Effort** · S. **Confiance** · Haute, références et séparation des styles vérifiées.
- **Vérification** · CONFIRMÉ – `App.css` est chargé, les sélecteurs de gabarit occupent les lignes 1 à 185 et les trois ressources sont suivies par Git. La recherche des noms et sélecteurs n’a trouvé aucun appel dans l’interface active.

### EPU-2 · Deux boutons de résultat de recherche ont un rendu identique

- **Gravité** · Mineur.
- **Preuve** · `proto-ui/src/BackstagePrototype.jsx:1606–1614` contient deux boucles JSX, filtrées respectivement sur source locale et externe. Les deux blocs de bouton occupent huit lignes au total et font le même rendu avec le même gestionnaire. Une action intermédiaire conduit aux résultats locaux.
- **Impact utilisateur** · Tout changement de taille, de lisibilité, de statut ou de cible clavier doit aujourd’hui être effectué aux deux emplacements pour avoir le même rendu.
- **Proposition** · Rendre une ligne commune paramétrée par le résultat. Préserver le lien « Voir les … dans la bibliothèque » entre les deux groupes si cette structure est gardée.
- **Effort** · S. **Confiance** · Haute, les deux boutons et les chemins de sélection ont été relus.
- **Vérification** · CONFIRMÉ – les deux blocs de quatre lignes contiennent le même bouton et le même contenu. Seuls le filtre de groupe et la position du lien intermédiaire les distinguent.

### EPU-3 · Les deux fiches répètent l’encart de location

- **Gravité** · Mineur.
- **Preuve** · `proto-ui/src/BackstagePrototype.jsx:1973–1981` et `:2209–2215` dérivent les mêmes états de `selectedRental`, utilisent les mêmes fonctions de date/statut et appellent les mêmes mutations. Les anciens formats de location de série et les locations par saison suivent des chemins distincts, voir `SeriesDetailView.jsx:98,227,283–297` et `BackstagePrototype.jsx:1967`.
- **Impact utilisateur** · Un même état doit être corrigé à deux endroits. Les blocs répètent aussi « Location » avant l’état et l’échéance.
- **Proposition** · Partager un encart résumé en réutilisant les helpers de `rentals.js`. Afficher état et échéance sur une seule ligne lorsque la place le permet. Conserver les contrôles par saison au niveau de la saison.
- **Effort** · S. **Confiance** · Haute sur le doublon, sans élargir à la représentation des saisons.
- **Vérification** · CONFIRMÉ – les deux encarts repartent de `selectedRental` et des mêmes aides ou mutations, avec quelques variantes de texte et de couleur. Le passage de `seasonRentals` et son rendu sont distincts.

### EPU-4 · La couche frontend garde les restes du lecteur intégré

- **Gravité** · Mineur.
- **Preuve** · `proto-ui/package.json:15` dépend encore de `hls.js` sans import dans les sources. `fetchPlaybackOptions` et `fetchPlaybackSummary` sont déclarés dans `proto-ui/src/api.js:301–311,606–610`, sans autre occurrence dans les sources, tests ou intégrations. La lecture active appelle `fetchJellyfinPlaybackTarget` dans `BackstagePrototype.jsx:419–480`. Le test `tests/test_api.py:108` vérifie toujours un endpoint de ressource côté serveur.
- **Impact utilisateur** · Entretien des dépendances et faux points d’entrée au moment de modifier le parcours réel de lecture. Le poids gagné concerne l’installation. Le bundler peut déjà écarter ces éléments du JS de production.
- **Proposition** · Retirer la dépendance et les 16 lignes de déclarations frontend identifiées après recontrôle des exports. Garder les contrats serveur hors de ce nettoyage.
- **Effort** · S. **Confiance** · Haute sur les usages internes vérifiés.
- **Vérification** · CONFIRMÉ – `hls.js` apparaît uniquement dans les manifestes, et les deux helpers totalisent 16 lignes déclaratives sans appel interne repéré. La lecture active vise le pont `jellyfin-target`. Les routes serveur restent enregistrées et testées.

## Visuel et interactions

### EPU-5 · En l’absence de location, l’Accueil déroule un règlement avant la découverte

- **Gravité** · Important.
- **Preuve** · `proto-ui/src/components/DashboardHome.jsx:214–239`, `proto-ui/src/BackstagePrototype.jsx:1639–1641,1681`, [Accueil bureau clair](../captures/accueil-bureau-clair.png). Trois accès « Louer un film » apparaissent sur la même capture bureau (en-tête, titre de section et état vide). L’encart donne les deux quotas, les délais de 21 et 7 jours et la conservation, puis vient la recommandation.
- **Impact utilisateur** · L’utilisateur qui vient chercher un film parcourt la gestion de location même à vide. Le grand bloc de quotas concurrence le choix d’un titre et repousse les affiches.
- **Proposition** · Remonter un rayon de médias prêts à lire. Conserver une commande de location accessible et faire apparaître sur l’Accueil les échéances et états actifs. Déplacer les conditions détaillées dans la boîte de demande, là où l’utilisateur décide.
- **Effort** · M. **Confiance** · Haute, ordre et doublon visibles dans la capture et le code.
- **Vérification** · CONFIRMÉ – les trois commandes et les deux délais sont visibles dans la capture bureau clair. Les recommandations viennent après ce bloc dans le JSX.

### EPU-6 · La carte de reprise donne plusieurs fois la même information

- **Gravité** · Important.
- **Preuve** · `proto-ui/src/components/DashboardHome.jsx:31–58,214–215`, [Accueil bureau clair](../captures/accueil-bureau-clair.png). Sur une reprise film, le calcul d’`episode` reprend le titre déjà utilisé par le `h3`. La carte ajoute « À reprendre » sous le rayon « Continuer à regarder », puis la progression chiffrée et la jauge séparées.
- **Impact utilisateur** · Le texte répétitif remplit la colonne étroite de la carte. Le titre a moins de place, alors que le choix porte surtout sur le titre, l’épisode éventuel et le temps restant.
- **Proposition** · Une image, un titre sur deux lignes, une ligne épisode conditionnelle, une seule zone de progrès avec nom accessible, une action Reprendre. L’accès fiche reste possible en ouvrant l’image ou le titre.
- **Effort** · M. **Confiance** · Haute, cas film montré et conditions série lues.
- **Vérification** · CONFIRMÉ – la capture montre le titre de reprise film deux fois, le pourcentage et la jauge séparés. Le code confirme que le sous-titre série conserve la saison et l’épisode lorsqu’ils sont présents.

### EPU-7 · Dans le Journal, affiche et titre créent deux arrêts clavier successifs

- **Gravité** · Mineur.
- **Preuve** · `proto-ui/src/components/JournalView.jsx:78–90` rend deux boutons par titre pour le même `openFilm(entry)`. `proto-ui/src/components/DashboardHome.jsx:153–174` répète image et titre dans les cartes de location, plus « Regarder » vers la même fiche pour trois statuts.
- **Impact utilisateur** · Un même film peut demander deux ou trois passages de focus, et « Regarder » donne l’impression de lancer le lecteur alors que l’action ouvre la fiche.
- **Proposition** · Une seule zone d’ouverture comprenant l’affiche et le titre. Pour la location, conserver les actions d’annulation et de conservation séparées. Afficher « Lire » seulement si le bouton lance la lecture.
- **Effort** · M. **Confiance** · Haute sur les appels, passage clavier à revalider dans l’implémentation.
- **Vérification** · CONFIRMÉ – deux boutons natifs distincts du Journal appellent `openFilm(entry)`. Dans une carte location des trois statuts listés, la vignette, le titre et « Regarder » appellent le même gestionnaire d’ouverture de fiche.

### EPU-8 · Deux animations d’entrée se superposent sur l’Accueil

- **Gravité** · Mineur.
- **Preuve** · `proto-ui/src/BackstagePrototype.jsx:1723` anime le conteneur principal avec `series-portal`. `proto-ui/src/components/DashboardHome.jsx:211` applique la même classe à son contenu. `proto-ui/src/index.css:25–37,67–69,149–160` définit la même entrée de 350 ms et prévoit déjà le cas mouvement réduit.
- **Impact utilisateur** · Les effets d’opacité, de déplacement et de flou se cumulent pendant un chargement de page, alors que les sous-sections doivent devenir immédiatement lisibles.
- **Proposition** · Définir un unique niveau d’animation pour les changements d’écran. Garder les animations locales dédiées aux fiches ou épisodes, et conserver le comportement de mouvement réduit.
- **Effort** · S. **Confiance** · Haute sur les classes, impact perceptif à valider en vitesse réelle.
- **Vérification** · CONFIRMÉ – le parent et son enfant montent la même classe, avec la même animation de 350 ms et l’exception de mouvement réduit. Le recouvrement temporel dépend du montage de l’enfant, donc du délai de chargement initial.

### EPU-9 · La vue admin « Paramètres » réserve un encart à un texte générique

- **Gravité** · Mineur.
- **Preuve** · `proto-ui/src/components/AdminCenter.jsx:331` affiche un troisième panneau « Paramètres » sans commande après « Sauvegarde » et « Aperçu du nettoyage ». L’information utile concerne uniquement la disponibilité de la sauvegarde selon la configuration.
- **Impact utilisateur** · Un panneau de plus à parcourir dans une fenêtre déjà chargée et un libellé identique à l’onglet sans destination concrète.
- **Proposition** · Rapprocher l’explication de la disponibilité du bouton de sauvegarde. N’afficher que les panneaux qui exposent un état utile ou une action.
- **Effort** · S. **Confiance** · Haute sur le rendu décrit par le code.
- **Vérification** · CONFIRMÉ – cette section contient deux panneaux interactifs puis un troisième panneau composé d’un titre et d’un paragraphe, sans commande.


### EPU-10 · Le secours de bannière répète entièrement l’identité du film

- **Gravité** · Important.
- **Preuve** · `proto-ui/src/BackstagePrototype.jsx:2017–2029` rend l’affiche de secours, « Fiche cinéma », le titre, le réalisateur et l’année. Le bloc permanent `:2046–2059` rend à nouveau type, titre, réalisateur et année. [Fiche film bureau](../captures/fiche-film-bureau.png) montre les deux groupes ensemble.
- **Impact utilisateur** · Le seul état d’image absente ou en erreur crée une deuxième hiérarchie. L’œil lit le titre deux fois et les deux blocs se rapprochent sur un petit écran.
- **Proposition** · Utiliser uniquement une image ou surface de secours dans le bloc de fond. Rendre un seul titre et une seule ligne de métadonnées via le bloc permanent, à côté de l’action principale.
- **Effort** · S. **Confiance** · Haute, cas capturé et branches relues.
- **Défaut adjacent** · Les textes JSX bruts de `:2055` et `:2059` affichent les séquences d’échappement Unicode telles quelles. Utiliser des caractères UTF-8 ou des expressions JSX. La même capture montre « R\u00e9alis\u00e9 par » et « \u00b7 » à l’écran.
- **Vérification** · CONFIRMÉ – la capture de fiche montre deux titres et deux groupes de métadonnées. Le JSX confirme que le premier groupe ne s’affiche qu’en secours. La capture montre aussi les séquences d’échappement Unicode affichées littéralement.

