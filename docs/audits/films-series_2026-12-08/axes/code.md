# Axe code · Catalogues Films et Séries

Relevé statique des composants et helpers utilisés depuis les catalogues. Les effets ci-dessous découlent du code. Leur fréquence en production reste à mesurer.

## DEF-CODE-01 — La recherche ouvre une série dans la fiche film

**Gravité élevée · Confiance élevée · Effort S**

- **Preuve.** `BackstagePrototype.jsx:892-900` choisit la collection selon le type puis appelle toujours `openMovie(result.media)`. Ce handler renseigne `selectedMovie` (l. 317-320), qui déclenche le rendu film (l. 2034-2036). Le clic sur une carte série appelle `openSeries(movie)` (l. 1900-1903), qui charge les épisodes (l. 1289-1315).
- **Impact.** Depuis une suggestion de recherche ou avec Entrée (l. 1525-1527), une série locale ouvre un écran sans la progression, les saisons et les actions d’épisode de sa fiche dédiée.
- **Proposition.** Réutiliser la même ouverture par type depuis la grille et la recherche. Vérifier le clic et Entrée sur une suggestion série, puis l’ouverture d’un film.

## DEF-CODE-02 — La recherche et sa destination ne partagent pas le périmètre affiché

**Gravité moyenne · Confiance élevée · Effort M**

- **Preuve.** `BackstagePrototype.jsx:981-997` compte et propose les deux types avec `searchLibrary(movies, query)`, puis choisit Films en cas d’égalité. L’interface affiche « Dans ma bibliothèque » et « Voir les … dans la bibliothèque » (l. 1538-1542). La collection cible exige `isLibraryMedia(movie, libraryStates)` (l. 946-949), qui écarte notamment les titres sans état serveur (`library.js:130-140`), puis applique les critères actifs (prototype l. 954-959). En cas d’échec TMDB, le calcul impose Films (l. 999-1006). Dans le contexte Séries, l’appel TMDB est court-circuité dès la l. 981, alors qu’`Ajouter une série` lance la recherche TV (l. 1254-1257).
- **Impact.** Une recherche libellée « Rechercher une série » peut proposer des films et renvoyer vers Films. Le nombre annoncé peut inclure des titres absents de la destination ou exclus par ses filtres. En cas d’échec TMDB, des séries locales restent cliquables dans les suggestions, mais le lien vers leurs résultats groupés disparaît.
- **Proposition.** Construire les résultats locaux et les totaux à partir d’un même périmètre par type, puis appliquer dans la destination les critères utilisés pour le total. Garder les correspondances locales indépendantes des réponses TMDB et réserver la découverte de nouveaux titres à un flux explicite.

## QUA-CODE-03 — Changement de collection et réinitialisation agissent sur des critères différents

**Gravité moyenne · Confiance élevée · Effort S**

- **Preuve.** `BackstagePrototype.jsx:1281-1287` efface la recherche, `activeFilter` et les quatre critères au changement de collection. `Réinitialiser` efface les quatre critères, `setOnlyAvailable(false)` et `setOnlyMine(false)` (l. 1849). La recherche et le tri restent actifs après ce clic (l. 954, 1844-1849). `libraryKey` inclut les critères, le tri, la recherche et les bascules (l. 965-968).
- **Impact.** Avec « Mes locations » activé dans Films, le passage à Séries maintient ce filtre et peut mener à une grille vide. Depuis des résultats de recherche, « Réinitialiser » peut laisser la grille limitée par la requête.
- **Proposition.** Définir les critères conservés par collection et la portée du bouton de remise à zéro dans un même endroit. Rendre la recherche active visible au retour vers la grille et vérifier le retour au premier lot lorsque les critères changent.

## EPU-CODE-04 — Les sous-vues restent implémentées dans un panneau masqué

**Gravité moyenne · Confiance élevée · Effort S si retrait, M si réintégration**

- **Preuve.** `BackstagePrototype.jsx:1650` monte `<aside className="hidden">` sur les deux catalogues. Ses boutons « Watchlist », « Favoris », « Films vus » et autres portent le seul changement de `activeFilter` vers ces valeurs (l. 1665-1674). L’état est initialisé puis remis à `'all'` (l. 198 et 1284), mais demeure utilisé pour filtrer et titrer la collection (l. 955-957, 1824-1830).
- **Impact.** Ajouter un titre à ses favoris reste possible depuis une carte, mais le catalogue ne permet pas de retrouver la sous-vue Favoris. La branche de rendu masquée conserve ses compteurs et ses chemins de filtrage.
- **Proposition.** Décider quelles sous-vues appartiennent au catalogue. Exposer les commandes retenues dans la barre visible et retirer les branches qui n’ont plus d’entrée.

## DEF-CODE-05 — La grille peut masquer l’échec d’actualisation de sa source de disponibilité

**Gravité moyenne · Confiance élevée · Effort S**

- **Preuve.** `BackstagePrototype.jsx:750-759` enregistre les nouveaux états et positionne `libraryStatesLoaded` à vrai en cas de succès. Le `.catch` renseigne uniquement `libraryStatesError`. Le message et « Réessayer » ne sont rendus que sous `libraryStatesError && !libraryStatesLoaded` (l. 1864-1868). Les états précédents continuent d’alimenter l’inclusion, le bouton « Disponible maintenant » et « En route » (l. 946-962).
- **Impact.** Après un premier chargement réussi, une panne sur la disponibilité peut laisser des cartes et badges obsolètes sans signal visible, même si le reste du catalogue s’actualise.
- **Proposition.** Conserver la dernière grille exploitable et afficher l’échec du rafraîchissement avec l’action de reprise. Lors du premier chargement, conserver le message dédié à une grille sans données. L’en-tête peut distinguer le total de la grille du nombre de cartes rendues, actuellement calculés à des endroits différents (l. 1838 et 1982).

## DEF-CODE-06 — Une demande de saisons échouée peut être présentée comme envoyée

**Gravité élevée · Confiance élevée · Effort S**

- **Preuve.** En cas de rejet de la demande, `requestSeriesParts` affiche une erreur et fait `return false` (`BackstagePrototype.jsx:1344-1358`). `request` respecte le résultat (`SeriesDetailView.jsx:92-101`), mais ne le retourne pas à `requestPicked`. Après `await request(...)`, ce dernier inscrit systématiquement toutes les saisons dans `requested`, ferme le sélecteur et vide la sélection (l. 108-115). Chaque saison marquée passe au badge « Téléchargement demandé » (l. 276 et 352-356).
- **Impact.** Sur le flux admin de sélection des saisons, la fiche peut afficher le succès après un refus réseau ou serveur. La sélection est perdue et le badge prend la place du bouton de demande directe.
- **Proposition.** Propager le résultat de la demande au sélecteur. En cas d’échec, conserver la sélection et son bouton disponibles pour reprendre. Appliquer le marquage et fermer le sélecteur après confirmation serveur.
