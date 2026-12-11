# Captures de l’audit UI Backstage

Frontend de production compilé depuis `cdc1f9f`, rendu par Chromium hors ligne avec API simulée. Données et affiches fictives. Les transitions sont désactivées dans le montage de capture pour lire les écrans stabilisés. Le bureau est capturé à 1280 × 900 et le mobile à 390 × 844.

| Écran | État observé |
|---|---|
| [Accueil bureau clair](accueil-bureau-clair.png) | Colocataire, deux reprises, aucune location. |
| [Accueil bureau sombre](accueil-bureau-sombre.png) | Même jeu de données, après bascule du thème. |
| [Accueil mobile](accueil-mobile.png) | Colocataire, deux reprises, premier écran. |
| [Accueil mobile vide](accueil-mobile-vide.png) | Colocataire, aucun programme en cours, aucune location. |
| [Reprise colocataire](reprise-coloc-erreur.png) | Clic sur « Reprendre » depuis l’accueil, ouverture de fiche et message de synchronisation. |
| [Films bureau](films-bureau-sombre.png) | Quatre titres en grille, un titre en route. |
| [Séries bureau](series-bureau.png) | Série marquée disponible, commandes et recherche active. |
| [Documentaires bureau](documentaires-bureau.png) | Un film et une série documentaire. |
| [Documentaires mobile](documentaires-mobile.png) | Même sélection, filtres répartis sur trois lignes. |
| [Fiche film bureau](fiche-film-bureau.png) | Fiche avec secours du fond, titre répété, action et suivi personnel. |
| [Journal bureau](journal-bureau-vide.png) | État vide, profil colocataire. |
| [Listes bureau](listes-bureau-vides.png) | État vide, profil colocataire. |
| [Administration bureau](administration-bureau.png) | Vue d’ensemble avec données d’exemple, profil administrateur. |

Les services Jellyfin, Seerr, Radarr, Sonarr, TMDB et les appels IA sont simulés. Les captures n’établissent ni le rendu des affiches distantes ni les temps de réponse du serveur.
