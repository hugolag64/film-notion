# Carte du catalogue Films et Séries — 8 décembre 2026

Relevé statique des entrées Films et Séries, de la recherche et des gestes du catalogue, puis des fiches et des passages vers le Journal et les Listes. Les repères portent sur les fichiers du dépôt et les tailles comptent les lignes physiques.

## Fichiers et responsabilités

| Fichier | Lignes | Rôle et repères |
|---|---:|---|
| `proto-ui/src/App.jsx` | 12 | Monte `BackstagePrototype` sous `AuthGate`, l. 4–9. |
| `proto-ui/src/BackstagePrototype.jsx` | 2 767 | État, navigation et rendu du catalogue l. 187–250, 1490–1627 et 1815–1992. Orchestration des actions et contenu de la fiche film l. 2034–2546. |
| `proto-ui/src/components/FilmDetailView.jsx` | 18 | Enveloppe modale partagée par les films et séries. Rôle de dialogue, arrière-plan cliquable et `useLayer`, l. 3–17. |
| `proto-ui/src/components/SeriesDetailView.jsx` | 380 | État d’interface des saisons et action principale l. 17–147, bandeau l. 148–215, progression l. 220–228, saisons et épisodes l. 231–333, « À propos » l. 336–347. |
| `proto-ui/src/useLayer.js` | 136 | Pile de calques, mise à l’écart du fond, Échap et Retour, gestion du focus, l. 19–91 et 98–136. |
| `proto-ui/src/components/JournalView.jsx` | 108 | Lecture, édition et suppression des entrées l. 10–50, ouverture des films l. 52–55, saisie et rendu l. 58–107. |
| `proto-ui/src/components/ListsView.jsx` | 276 | Listes partagées et détail l. 91–276, proposition de demande serveur l. 12–34, agenda l. 37–89. |
| `proto-ui/src/library.js` | 190 | Recherche l. 11–103, critères et tri l. 105–128, inclusion au catalogue l. 130–140, URL l. 142–156, placement et badges l. 158–190. |
| `proto-ui/src/series.js` | 78 | Groupement par saison l. 1–8, mise à jour d’épisode l. 15–20, présentation l. 22–78. |
| `proto-ui/src/api.js` | 812 | Couche HTTP et session l. 3–28. Médias et lecture l. 221–349, disponibilité groupée l. 426–431, import et séries l. 653–749, journal et listes l. 751–812. |
| `proto-ui/src/index.css` | 185 | Animation des couches et de la collection l. 52–69, mouvement réduit l. 149–162, focus l. 164–168, lien d’évitement l. 170–185. Les points de rupture du catalogue sont dans les classes JSX. |
| `backend/api.py` | 3 020 | Projection par compte l. 601–672, disponibilité groupée l. 675–700, mutations personnelles l. 887–912, épisodes l. 1722–1822, métadonnées séries l. 1893–1944, disponibilité et lecture l. 2094–2247, acquisition l. 2283 et suiv. |
| `backend/journal_api.py` | 401 | Identification du film local l. 113, journal l. 204–252, listes l. 321–401. |

## Navigation et sous-vues

| Surface | Rendu et entrée |
|---|---|
| Barre haute sur ordinateur | `activeView` sépare l’Accueil, la Bibliothèque, le Journal et les Listes. Films et Séries activent tous deux `library` et passent leur libellé à `changeCollection` (prototype l. 1508–1514). |
| Navigation mobile | Sous `lg`, recherche dépliable dans l’en-tête et barre basse fixe avec Accueil, Films, Séries, Carnet et Ajouter/Louer (prototype l. 1505–1516, 1553–1569, 1601–1625). Carnet expose les onglets Journal et Listes (l. 1761–1784). |
| En-tête catalogue | Titre selon la collection, total de la grille, action « Choisir un film » pour les Films (prototype l. 1815–1841). |
| Critères visibles | Date d’ajout par défaut, titre, année ou note et inversion du sens. Listes de genre, réalisateur/créateur, statut et support, boutons « Disponible maintenant », « Mes locations » et « Réinitialiser » (prototype l. 230, 1843–1855). Les puces « Explorer par catégorie » modifient le même filtre Genre. |
| Sous-vues définies dans l’état | Tous, Vus/terminées, À regarder, Watchlist et Favoris alimentent `activeFilter` (prototype l. 198, 954–959, 1665–1694, 1824–1831). Les commandes et compteurs correspondants sont dans un `aside` de classe `hidden` (l. 1650). |
| En route | Films uniquement. Rangée horizontale à boutons d’ouverture et badges de disponibilité, de téléchargement ou de sortie cinéma (prototype l. 960–962, 1877–1896). |
| Grille Bibliothèque | Affiches 2:3 à chargement paresseux, titre, auteur, année, statut et étoiles. Cœur personnel et badge de location, grille 2 à 6 colonnes. Lots de 48, prolongés au voisinage de la sentinelle ou par « Afficher plus de titres » (prototype l. 75, 82–89, 965–968, 1898–1983). |
| États de surface | Chargement des médias et lecture de la disponibilité séparés, messages d’erreur et actions de reprise, absence de résultat après chargement (prototype l. 1857–1876, 1986–1991). |

## Flux des données

1. Une session déclenche `refreshLibraryState`, puis le même chargement revient à la reprise de focus ou toutes les 60 s (prototype l. 761–789). La synchronisation du serveur à l’ouverture dépend du rôle admin.
2. `GET /api/medias` joint le catalogue, les états personnels et le journal. Le propriétaire admin historique conserve un traitement dédié pour ses anciennes notes (backend l. 601–672). `loadRealMedias` applique `mapMediaToMovie` au résultat et prend en charge le lien profond en attente (prototype l. 127–185, 715–736).
3. `GET /api/library/available` fournit les identifiants prêts sur Jellyfin et la carte des états de suivi (backend l. 675–700). Le front garde les identifiants dans un `Set` et les états séparément (prototype l. 750–759). L’activité détaillée du serveur est chargée côté admin (l. 739–748).
4. `collectionMedias` retient le bon type et les titres suivis, avec une condition supplémentaire pour les films vus, qui restent visibles si prêts ou importés (prototype l. 946–949, `library.js` l. 130–140). Ensuite viennent la recherche, les critères, le tri, les filtres personnels et la segmentation « En route »/grille (prototype l. 954–968). Une série suivie reste dans la grille, quel que soit son niveau de disponibilité.
5. Dès que la recherche globale est ouverte, elle combine les correspondances locales avec les résultats de recherche TMDB film. Le classement local tolère certains écarts sur le titre, le titre original, l’auteur et le casting. « Voir tous les résultats » réutilise la requête dans une collection (prototype l. 883–907, 974–1013, 1517–1549, `library.js` l. 11–103).
6. La fiche consulte une disponibilité propre au média. La lecture dépend d’un identifiant Jellyfin, puis d’une cible de lecture et de l’accès du compte. L’état d’attente découpe vérification, demande, recherche, téléchargement et import (prototype l. 99–124, 308–315, 374–439, 441–481, backend l. 2068–2110, 2183–2247).

## Entrées et handlers

| Geste | Chemin dans le code |
|---|---|
| Ouvrir depuis la grille | Le clic de carte choisit `openSeries` ou `openMovie` selon le type (prototype l. 1900–1904). Les boutons « En route » ouvrent une fiche film (l. 1877–1893). |
| Ouvrir par URL ou par partage | `mediaPath` et `parseMediaPath` gèrent `/film/<id>` et `/serie/<id>` (`library.js` l. 142–156). `shareMedia` appelle le partage natif ou le presse-papiers (prototype l. 322–334). `loadRealMedias` résout le lien initial par identifiant et utilise le type du média retourné (l. 723–730). |
| Ouvrir depuis l’Accueil ou le Journal | `openDashboardMedia` résout le média local puis distribue selon son type (prototype l. 830–843, 1785–1792). Le Journal utilise `journalFilmTarget` dans `openFilm` pour ouvrir un film local ou l’aperçu TMDB (`JournalView.jsx` l. 52–55, prototype l. 872–880, 1773–1778). |
| Ajouter ou louer | L’en-tête et la barre basse ouvrent `showAddDialog`. Les recherches et `addFromTMDB` utilisent le contexte rôle/collection (prototype l. 1223–1273, 1572, 1612, 2549–2614). Les demandes liées à une fiche passent par `openAcquisition` et `submitAcquisition` ou `requestSeriesParts` (l. 537, 590, 1344). |
| Favoris et Watchlist | `toggleFavorite` arrête la propagation du clic du cœur de carte. `toggleWatchlist` applique l’état personnel depuis la fiche. Les deux appellent `updatePersonalMedia` puis `replaceCanonicalMedia` (prototype l. 699–705, 1016–1042, 1927–1937, 2014, 2157 et 2265). |
| Déclarer un film vu | `openLibrarySeen` récupère l’identifiant TMDB si nécessaire. Avec un identifiant, `SeenDialog` transmet la date, la note et les autres données au Journal via `saveLibrarySeen`, puis recharge le média. Sans identifiant, le handler enregistre un statut personnel « Terminé » (prototype l. 794–821, 1631 et 2300). |
| Ajouter/suivre depuis une liste | `ListsView` ajoute via TMDB, propose une demande serveur et permet « Vu » via `SeenDialog`, avec rafraîchissement du catalogue via le parent. L’admin prépare une demande sur profil Radarr et le colocataire passe par le flux de location (`ListsView.jsx` l. 167–200, 220–246, prototype l. 823–828, 1779–1784). |
| Gérer la progression d’une série | `openSeries` charge les épisodes et agrégats. `toggleEpisode` passe par une file d’intentions et une mise à jour optimiste, puis un rechargement différé des agrégats. `setSeasonWatched` enregistre une saison et actualise l’état de la fiche et de la grille (prototype l. 1289–1340, 1361–1375, 1418–1461, backend l. 1722–1822). |

## Langage commun des fiches

- Les deux fiches partagent une enveloppe modale centrée, un voile, une largeur maximale, un défilement interne, une croix, une URL dédiée et une pile commune qui gère Retour, Échap, le focus et sa restitution. Les couleurs, les titres serif et l’accent violet suivent les deux thèmes (`FilmDetailView.jsx` l. 3–17, `useLayer.js` l. 19–91 et 98–136, prototype l. 2036–2041, `SeriesDetailView.jsx` l. 148–167).
- Le film utilise un bandeau, ses informations et supports, puis des statuts, la disponibilité, les actions personnelles, la note, le synopsis et les métadonnées. Sa fiche est encore composée dans le prototype (l. 2034–2546).
- La série met l’action principale, Watchlist et partage dans le bandeau, puis progression, sélection de saison, épisodes et « À propos ». L’action principale change selon disponibilité, prochain épisode, rôle et location de saison (l. 117–135, 148–215, 220–347 de `SeriesDetailView.jsx`). Le cœur de la série est exposé par la carte du catalogue (prototype l. 1927–1937).
- Deux corrections de l’audit UI/UX du 22 novembre sont visibles dans le code actuel. La barre basse est en place (prototype l. 1601–1625). La traduction de genres TV passe par `GENRE_TRANSLATIONS` puis `mapMediaToMovie`, avec « Créateur » dans les libellés de la collection Séries (prototype l. 63–73, 138–159, 1846). L’audit Série du 22 novembre décrit la version antérieure de la fiche. Le rendu actuel présente les épisodes avant « À propos » et choisit la saison initiale à partir du prochain épisode (`SeriesDetailView.jsx` l. 53–57, 250–347).

## Zones fragiles observables dans le code

- La recherche globale parcourt `movies`, tandis que la grille utilise `collectionMedias` après application de `isLibraryMedia`. Un résultat étiqueté « Dans ma bibliothèque » peut appartenir au catalogue brut sans figurer dans Films ou Séries. La sélection d’un résultat local appelle toujours `openMovie`, y compris quand son type met la collection sur Séries (prototype l. 892–900, 946–949, 983–1006, 1538–1540).
- Le clic d’ouverture de la grille est porté par un `div` sans rôle interactif ni tabulation. Le cœur possède un bouton natif séparé, comme les vignettes « En route ». Le focus peut donc atteindre le cœur d’une carte dont le geste d’ouverture est uniquement un clic (prototype l. 1881–1891, 1900–1907, 1927–1937).
- `changeCollection` réinitialise `activeFilter`, les quatre critères et la requête, tandis que `onlyAvailable` et `onlyMine` subsistent. « Réinitialiser » efface ces deux bascules et les quatre critères, alors que le tri et la requête subsistent. Les commandes Watchlist/Favoris sont situées dans la barre latérale masquée (prototype l. 1281–1287, 1650–1694, 1844–1849).
- Le total de l’en-tête compte la grille entière, le compteur de pagination donne les cartes rendues et « En route » affiche son propre nombre. Le mot « affichés » désigne donc la taille de la grille après filtrage, y compris les titres encore hors du lot chargé (prototype l. 1836–1839, 1879, 1977–1983).
- L’échec de chargement des épisodes est journalisé par `openSeries`. Le rendu vide consulte l’état de chargement et la longueur de la liste, donc l’échec emprunte le même affichage qu’une série sans épisode (prototype l. 1303–1315, `SeriesDetailView.jsx` l. 250–257).
- La sélection de plusieurs saisons met à jour `requested` et ferme le sélecteur après l’appel partagé, même quand le handler d’acquisition renvoie un échec déjà signalé. La fiche peut ainsi marquer ces saisons comme demandées malgré cet échec (`SeriesDetailView.jsx` l. 92–115, prototype l. 1344–1358).

## Lecture de l’interface

- Les [captures annotées par contexte](captures/INDEX.md) montrent le catalogue sur ordinateur et mobile. Les images distantes étaient hors d’accès dans l’environnement de capture.
- L’[audit interface](axes/interface.md) documente l’ouverture de la grille au clavier, la place de l’action principale dans les fiches et la densité des commandes sur mobile.
- L’harmonisation proposée garde les affiches 2:3, les titres serif et l’accent violet. Elle simplifie les métadonnées des cartes et rapproche la lecture du titre dans les deux fiches.
- La [piste éditoriale](axes/idees.md) relie les genres et crédits des fiches aux filtres de la grille existante.
