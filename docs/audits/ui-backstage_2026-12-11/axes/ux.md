# Expérience utilisateur — Backstage

Audit en lecture seule du commit `cdc1f9f`. Vues observées sur le frontend compilé avec des données simulées, en clair et sombre sur bureau et à 390 px sur mobile. Les scénarios Jellyfin, TMDB et Seerr sont établis par lecture du flux. L’audit du 8 décembre a déjà traité les filtres du catalogue, les cibles clavier des affiches, la fiche série depuis un résultat **local** et le socle des fiches.

### UX-01 — « Reprendre » renvoie le colocataire à la fiche et perd la cible épisode

- **Gravité** : important.
- **Preuve** : `DashboardHome.jsx:31-58` affiche « Reprendre » et le numéro saison/épisode. `BackstagePrototype.jsx:765-769` ne peuple `availabilityByMedia` que pour l’admin. Le handler `:874-885` exige pourtant `availability.jellyfin_id` et appelle `openJellyfinPlayer(local.id)` sans ces deux paramètres. La route accepte le numéro de saison et l’épisode (`backend/api.py:2237-2249`).
- **Constat et impact** : un colocataire sélectionne une reprise depuis l’Accueil, obtient la fiche et un message de synchronisation. Si la branche admin s’exécute pour une série, la demande identifie la série, sans identifier l’épisode affiché.
- **Proposition** : la reprise déclenche la lecture via les données de progression et la sélection de l’épisode, avec contrôle d’accès conservé sur la route Jellyfin. Quand le titre a été retiré ou que le compte Jellyfin reste à lier, afficher l’action de récupération explicite.
- **Effort** : M. **Confiance** : haute, chemin côté client établi. Capture reprise-coloc-erreur.png pour le colocataire. La cible réelle du lecteur reste à rejouer.
- **Vérification** · CONFIRMÉ – Le clic colocataire a reproduit la fiche et le toast dans `reprise-coloc-erreur.png`. L'unique chargement de `availabilityByMedia` est réservé à l'admin et l'appel de lecture du cas favorable ne transmet que l'identifiant du média.

### UX-02 — La recherche de l’en-tête change de portée après un passage dans le catalogue

- **Gravité** : important.
- **Preuve** : `BackstagePrototype.jsx:220-225` initialise les états de vue et collection séparément. `:1007-1033` prend les résultats locaux dans `filteredMovies` et neutralise la recherche externe si la collection est « Séries ». `:1576-1595` laisse changer de vue sans remplacer la collection, dont dépendent le libellé et la recherche. Un client de recherche TV existe (`api.js:696-700`) et sert au formulaire d’ajout (`BackstagePrototype.jsx:1279-1286`).
- **Constat et impact** : deux navigations vers Accueil peuvent donner un moteur différent. Une série absente localement reste introuvable dans l’en-tête en mode Séries. Des filtres de grille hérités peuvent également masquer un titre disponible.
- **Proposition** : rechercher dans les trois collections depuis l’en-tête, selon un filtre explicite « Tous / Films / Séries / Documentaires ». Donner immédiatement les résultats locaux, puis les résultats externes classés par statut. Conserver la recherche dans la grille comme interaction séparée, avec ses propres filtres.
- **Effort** : L. **Confiance** : haute, condition de sélection vérifiée.
- **Vérification** · CONFIRMÉ – Le bouton Accueil conserve `collection`, et les suggestions locales s'appuient sur `filteredMovies`. L'externe est désactivé explicitement dans Séries. La grille de séries et son champ dédié sont également visibles dans `series-bureau.png`.

### UX-03 — L’Accueil laisse deux sections vides précéder le premier choix à regarder

- **Gravité** : important.
- **Preuve** : captures `accueil-mobile.png`, `accueil-mobile-vide.png` et `accueil-bureau-sombre.png`. `DashboardHome.jsx:211-251` rend d’abord la reprise et « Mes locations » ou « Mes demandes », puis le sélecteur, les recommandations et les informations de serveur. L’action explorer mène à la dernière collection (`BackstagePrototype.jsx:1768`).
- **Constat et impact** : au premier usage ou après avoir terminé ses contenus, le colocataire doit dépasser des messages d’absence et le règlement de location pour découvrir « Choisir un film ». Les personnes qui veulent simplement sélectionner un titre prêt démarrent par un changement d’écran.
- **Proposition** : quand une reprise existe, la placer au-dessus d’une rangée « Prêts à regarder ». Sinon, ouvrir directement sur des titres et un choix court. Les demandes et locations sans événement restent dans « Mes locations » ou « Mes demandes ». Exposer sur l’Accueil les échéances et nouveaux titres prêts quand ils appellent une action.
- **Effort** : L. **Confiance** : haute, preuves bureau et mobile.
- **Vérification** · CONFIRMÉ – `accueil-mobile-vide.png` montre les deux panneaux vides avant le sélecteur. L'ordre est fixe dans `DashboardHome.jsx`, et le CTA bibliothèque ne modifie que la vue active.

### UX-04 — La confirmation de watchlist ne garantit aucun endroit où retrouver le titre

- **Gravité** : important.
- **Preuve** : `backend/api.py:808-837` crée le titre distant si nécessaire et fixe `is_watchlist`. `BackstagePrototype.jsx:887-895` confirme l’ajout. `:976-984` applique le filtre de watchlist après `isLibraryMedia`, qui exige un état serveur dans `library.js:131-141`. L’entrée utilisateur est un filtre de cette grille (`BackstagePrototype.jsx:1789-1793`).
- **Constat et impact** : ajouter depuis une fiche TMDB un film absent du disque peut afficher une confirmation alors que le film ne figure pas dans l’unique vue Watchlist de l’interface. Le colocataire ne retrouve pas ce qu’il vient de retenir par le chemin attendu.
- **Proposition** : une vue personnelle « À voir » avec toutes les sélections, et trois états visibles « Prêt », « Demandé », « À demander ». Préserver les règles de présence dans la bibliothèque. Fournir l’accès à « À voir » directement dans la confirmation.
- **Effort** : L. **Confiance** : haute, chemins écriture et lecture établis.
- **Vérification** · CONFIRMÉ – La route Watchlist crée ou retrouve un média et ne déclenche aucune demande. Sans état d'acquisition, `isLibraryMedia` exclut ce média avant le filtrage Watchlist. Aucun autre écran de consultation de la Watchlist trouvé dans le frontend React.

### UX-05 — La notification « Disponible » ne conduit pas au titre

- **Gravité** : important.
- **Preuve** : `backend/core/scheduler.py:93-106` crée la notification de disponibilité. Le modèle expose message et type, sans identifiant média explicite (`backend/core/models.py:64-71`). `NotificationBell.jsx:48-54,86-97` ne fait qu’actualiser le statut lu.
- **Constat et impact** : au moment où le film devient prêt, l’utilisateur doit le rechercher ou retrouver sa location après avoir lu sa notification.
- **Proposition** : ajouter une destination optionnelle côté serveur et ouvrir la fiche au clic depuis une notification liée à un titre. Préserver la lecture des anciennes entrées et afficher une issue claire si le film a été retiré.
- **Effort** : M. **Confiance** : haute, chemin du clic vérifié.
- **Vérification** · CONFIRMÉ – Le scheduler inscrit le titre dans le message et le modèle ne porte aucune destination structurée. Les boutons de notification déclenchent exclusivement le marquage lu puis l'actualisation.

### UX-06 — La fiche sans image de fond duplique son identité et repousse le synopsis

- **Gravité** : important.
- **Preuve** : capture `fiche-film-bureau.png`. `BackstagePrototype.jsx:2016-2028` répète titre, réalisateur et année dans le visuel de secours. `:2050-2059` réaffiche ces renseignements dans le bandeau commun et imprime deux séquences d’échappement Unicode en texte JSX (`:2055,2059`). Les blocs de suivi et note précèdent le synopsis (`:2076-2090,2219-2226,2286-2296`).
- **Constat et impact** : sans panoramique, un large bandeau répète les informations déjà près du bouton. On doit passer les contrôles personnels pour lire ce qui définit le film.
- **Proposition** : condenser le fond de secours autour de l’affiche et d’un seul titre. Mettre action, durée et synopsis court dans le premier panneau. Regrouper « Vu », note et commentaire dans un espace personnel. Vérifier le texte rendu avec et sans réalisateur, durée et image de fond.
- **Effort** : M. **Confiance** : haute, concordance capture et JSX.
- **Vérification** · CONFIRMÉ – `fiche-film-bureau.png` montre le titre doublé, les échappements visibles et le synopsis après suivi et note. Les deux chaînes sont écrites en texte JSX et non dans une expression JavaScript.

### UX-07 — « Regarder » une location impose une deuxième action

- **Gravité** : important.
- **Preuve** : `DashboardHome.jsx:153-174` branche le poster, le titre et le CTA « Regarder » sur la même fonction `open`. `BackstagePrototype.jsx:864-871,1753` ouvre la fiche correspondante.
- **Constat et impact** : pour une location prête, le poster et le titre donnent déjà accès à la fiche. Le bouton promet une lecture et conduit à cette même fiche.
- **Proposition** : lancer la lecture d’un film réellement prêt depuis « Regarder », en conservant le poster et le titre comme accès à la fiche. Pour une saison louée, « Choisir l’épisode » conduit à la saison précise.
- **Effort** : M. **Confiance** : haute, callbacks vérifiés.
- **Vérification** · CONFIRMÉ – Poster, titre et CTA « Regarder » partagent exactement le callback `open`. Il ouvre la fiche selon le type du média et ne lance pas le lecteur.

### UX-08 — L’erreur de lecture peut tomber dans l’onglet resté à l’arrière-plan

- **Gravité** : important.
- **Preuve** : `BackstagePrototype.jsx:107-108,419-478` ouvre un onglet `about:blank`, puis redirige. Il annonce les retards, refus et repli sous forme de toast sur Backstage.
- **Constat et impact** : si le navigateur donne le focus au nouvel onglet et que l’autoplay ne se confirme pas, l’aide « Appuie sur Lecture » est rendue dans l’onglet Backstage. Pendant la résolution initiale de l’adresse, la nouvelle fenêtre ne contient qu’une page vide.
- **Proposition** : donner un état « Ouverture du lecteur » dans le nouvel onglet pendant la résolution. Afficher ensuite une aide durable et une sortie exploitable pour les refus ou délais de chargement, en préservant la page Jellyfin lorsque la lecture manuelle reste possible.
- **Effort** : M. **Confiance** : haute sur l’emplacement du message, moyenne sur le focus selon le navigateur.
- **Vérification** · PLAUSIBLE – Le nouvel onglet reste sur `about:blank` jusqu'au résultat de l'API et le toast est émis par Backstage. La perte de visibilité du toast dépend du focus décidé par le navigateur et n'a pas été rejouée avec Jellyfin réel.

### UX-09 — La recherche au clavier peut ouvrir une suggestion de la requête précédente

- **Gravité** : important.
- **Preuve** : `BackstagePrototype.jsx:999-1038` conserve le tableau courant pour une nouvelle requête d’au moins deux caractères. Le chargement commence au bout du debounce de 300 ms. `:1590-1596` ouvre sur Entrée le premier résultat disponible en mémoire. Le menu est une série de boutons sans choix par flèches (`:1602-1615`).
- **Constat et impact** : si l’on remplace une requête qui avait donné un résultat puis valide avant la nouvelle réponse, la fiche ouverte peut correspondre à l’ancien texte. Pour choisir une suggestion intermédiaire au clavier, il faut parcourir les boutons avec Tab.
- **Proposition** : lier requête et résultats affichés, faire d’Entrée une validation explicite de la requête sans option active et ajouter navigation par flèches et annonce du nombre de résultats.
- **Effort** : M. **Confiance** : haute sur le chemin, pression rapide à rejouer dans le navigateur.
- **Vérification** · CONFIRMÉ – L'effet garde le tableau précédent et diffère le chargement de 300 ms. Entrée ne contrôle ni la requête ayant produit le résultat ni le chargement, et le composant n'intercepte pas les flèches.

### UX-10 — Le libellé « Aucune location » couvre aussi le chargement et l’échec

- **Gravité** : important.
- **Preuve** : `BackstagePrototype.jsx:295-298,411-417` initialise à une liste vide et ignore l’échec de la requête. `DashboardHome.jsx:208-223` utilise cette liste pour les compteurs et l’état vide.
- **Constat et impact** : un utilisateur dont les locations tardent à charger voit provisoirement zéro. Si le service échoue avant le premier succès, il conserve cette indication et peut croire que sa demande a disparu.
- **Proposition** : distinguer « chargement », « aucune location » et « état indisponible », conserver une dernière réponse valide et afficher « Réessayer » dans l’espace de suivi.
- **Effort** : S à M. **Confiance** : haute, branche d’erreur établie.
- **Vérification** · CONFIRMÉ – Initialisation vide, erreur de chargement avalée et absence de signal transmis à `DashboardHome`. Sur le premier échec comme pendant le chargement initial, le rendu des locations peut être identique à un résultat vide.

### UX-11 — L’administration se mêle à l’exploration dans la barre du bas

- **Gravité** : mineur.
- **Preuve** : `BackstagePrototype.jsx:1674-1693`. Sous le même élément de navigation figurent les destinations de consultation et les raccourcis qui ouvrent un dialogue. La présence du rôle admin ajoute un septième contrôle.
- **Constat et impact** : au changement d’appareil ou de rôle, les repères changent. Le bouton récurrent « Ajouter » ou « Louer » dépend aussi de la dernière collection. L’administration occupe la même surface tactile que l’accès à Accueil ou Carnet.
- **Proposition** : garder un nombre réduit de destinations stables. Donner à la recherche une place visible et à la location une action contextuelle au bon titre. Mettre « Administration » dans le menu du compte avec un raccourci bureau selon l’usage.
- **Effort** : M. **Confiance** : haute sur la structure du code. Comparaison perceptuelle admin sur petits écrans à valider avec un jeu de données complet.
- **Vérification** · CONFIRMÉ – Comptage de six entrées fixes et d'une entrée admin conditionnelle, toutes rendues dans la même barre. La comparaison de la densité sur petit écran reste une question de design.

### UX-12 — Le journal ne permet pas de retrouver rapidement un film déjà saisi

- **Gravité** : mineur.
- **Preuve** : `JournalView.jsx:58-104`, capture `journal-bureau-vide.png`. Le champ cherche sur TMDB pour **ajouter**. Les entrées existantes sont rendues en groupes mensuels, sans recherche, filtre ou sélection de mois.
- **Constat et impact** : le Champ « Ajouter un film vu » fournit le seul geste de recherche, même quand l’internaute veut retrouver une ancienne note ou une date. L’historique s’allonge au fil des séances.
- **Proposition** : séparer le bouton « Ajouter un film vu » d’une recherche locale dans le journal. Prévoir un filtre « Au cinéma », avec date, note et résultat visibles dans les lignes existantes. Garder l’explication de confidentialité et un état vide avec action.
- **Effort** : M. **Confiance** : haute, rendu du composant vérifié.
- **Vérification** · CONFIRMÉ – Le seul champ de recherche transmet ses choix au parcours d'ajout. Les entrées sont groupées par mois puis affichées sans critère de recherche local.

### UX-13 — Le mode sombre est oublié quand on rafraîchit

- **Gravité** : mineur.
- **Preuve** : `BackstagePrototype.jsx:305,1652-1659` initialise `isDarkMode` à `false` et ne change que cet état local. Recherche des usages de `localStorage`, `matchMedia` et `setIsDarkMode` dans `proto-ui/src`.
- **Constat et impact** : on peut activer le mode sombre, mais une nouvelle page recharge initialement en clair, y compris via un lien de fiche.
- **Proposition** : choisir le thème à partir de la préférence système au premier accès, mémoriser le choix explicite par navigateur et appliquer cette préférence dès le premier affichage.
- **Effort** : S. **Confiance** : haute, chemin d’initialisation explicite.
- **Vérification** · CONFIRMÉ – Le seul état de thème démarre à `false` et n'est modifié que par la bascule. Fusionner avec UNI-01 dans la synthèse, qui établit également la divergence avec le thème système.


### UX-14 — Des textes courts restent trop peu contrastés dans les deux thèmes

- **Gravité** : important.
- **Preuve** : `DashboardHome.jsx:21-27` utilise le violet `#635bff` pour les actions textuelles de petite taille, sur le fond `#0a0a0a` ou `#f6f9fc` de `BackstagePrototype.jsx:1534`. Le contraste calculé sur les valeurs CSS s’établit à 4,22:1 sur fond sombre et 4,45:1 sur fond clair. Dans la fiche claire, l’indication de note publique `#01b4e4` sur blanc atteint 2,43:1 (`BackstagePrototype.jsx:2218,2273`).
- **Constat et impact** : les actions « Voir ma bibliothèque » et « Louer un film » de petit corps perdent en lisibilité, surtout sur écran mobile lumineux. Le score ou le statut de la note publique est encore moins distinct sur fond clair.
- **Proposition** : adopter un violet de texte propre à chaque thème et une couleur de texte distincte de l’accent TMDB. Vérifier les libellés, badges et états désactivés dans les deux thèmes, avec un objectif de 4,5:1 pour les textes courants.
- **Effort** : S à M. **Confiance** : haute, calcul sur les couleurs opaques déclarées.
- **Vérification** · CONFIRMÉ – Les couleurs CSS relues donnent respectivement 4,215:1, 4,445:1 et 2,428:1 par calcul indépendant de luminance relative sRGB. Les trois valeurs sont inférieures à 4,5:1 pour les textes courants.
