# Audit UI/UX de Backstage · Films et Séries

8 décembre 2026 · Branche `main` · Commit `e423f9e` · Audit en lecture seule

## Résumé

Films et Séries partagent déjà la même grille et la même fenêtre de détail. Le principal gain viendra de la **hiérarchie visuelle**. Actuellement, les filtres, les catégories et les informations répétées occupent la place qui pourrait revenir aux affiches. Les fiches divergent surtout dans l’ordre des actions. La fiche série place son action principale dans la bannière, tandis que le film la présente plus bas. Le meilleur premier lot visuel est une bibliothèque commune, plus calme, avec une seule ligne de commandes et des cartes qui privilégient le titre, l’affiche et l’état réellement utile.

## Périmètre et méthode

Vues Films et Séries, filtres, recherche et ouverture des fiches, états de catalogue et actions immédiatement accessibles depuis les fiches. Le Carnet et l’Accueil ont été consultés pour comprendre d’où viennent les données et les parcours associés.

L’audit a utilisé le frontend compilé et une simulation d’API dérivée de la sauvegarde SQLite du serveur du 8 décembre à 09 h 01. Les captures couvrent les deux thèmes, le bureau à 1280 px et le mobile à 390 px, en profil administrateur ou colocataire selon l’écran. Les affiches et fonds distants étaient indisponibles pendant les captures. L’analyse visuelle porte donc sur la structure, les proportions, la hiérarchie et la lisibilité des commandes. Les interactions avec Jellyfin et Seerr sont vérifiées dans le code ou par simulation, selon le constat.

La compilation et les 48 tests frontend existants passent. Les interactions rejouées dans Chromium incluent l’ouverture d’une série depuis sa carte et depuis la recherche, le passage entre les collections avec « Mes locations » actif, la vérification de la cible clavier d’une carte et un refus simulé de demande de deux saisons.

La contre-lecture en mode économe a confirmé 13 constats et la faisabilité d’une idée sur 14 éléments proposés. Le bénéfice de cette idée reste à mesurer en usage.

[Index des captures](films-series_2026-12-08/captures/INDEX.md) · [Carte du périmètre](films-series_2026-12-08/carte.md) · [Contre-lecture détaillée](films-series_2026-12-08/axes/verification.md)

## Direction visuelle proposée

**Une vidéothèque Backstage avec une grille commune aux deux collections.** En haut, un titre simple, un bouton « Choisir un film » pour les films et une barre de consultation compacte. Le parcours courant commence par les affiches. Le thème sombre peut servir de référence pour l’ambiance, avec le violet Backstage réservé à la sélection, au focus et à l’action principale. Décliner la même hiérarchie en thème clair.

| Zone | Composition proposée |
|---|---|
| En-tête | « Films » ou « Séries », des commandes alignées et le nombre de résultats à proximité de la grille lorsqu’il est utile. |
| Filtres | « Disponibles », « Filtres » et « Trier » sur la première ligne. Genre, créateur ou réalisateur, support, statut et locations restent accessibles dans un panneau. Afficher les filtres actifs et leur effacement à proximité des résultats. |
| Cartes | Affiche 2:3, titre sur une ou deux lignes, métadonnée courte selon le type. Afficher les états utiles à la décision et placer la note personnelle dans la fiche. Le cœur conserve sa cible tactile et son accès clavier. |
| Demandes | Un accès « En route » près des filtres ouvre la rangée de demandes et laisse la grille prête à regarder au premier plan. Films et séries partagent les mêmes repères de disponibilité. Pour une série partiellement prête, préciser l’état de la saison dans la fiche. |
| Fiches | Bannière, titre, ligne de métadonnées et une action principale au même endroit. Le film enchaîne avec le synopsis. La série enchaîne avec la reprise ou les épisodes. Partage et opérations secondaires occupent une place stable. |
| Mobile | Deux colonnes d’affiches, des contrôles lisibles en haut et une barre basse sans chevauchement avec les actions de la fiche. |

Une bannière éditoriale permanente et des rangées supplémentaires augmenteraient la hauteur à parcourir sur ce catalogue. Si une mise en avant est retenue plus tard, la réserver à un choix qui débouche sur une action, comme une reprise ou un film ajouté récemment.

Dans la grille, la disponibilité répond à « que puis-je regarder ? ». Dans le Carnet, l’historique répond à « qu’ai-je déjà vu ? ». Un film vu et encore téléchargé apparaît aux deux endroits. Après sa suppression du serveur, son historique reste dans le Carnet. La refonte peut s’appuyer sur ces règles quand elle déplace ou simplifie les badges.

## Lots proposés

| Lot | Contenu | Validation attendue | Effort |
|---|---|---|---|
| **1. Recherche, navigation et demandes** | Ouvrir la bonne fiche depuis la recherche. Aligner résultats et destination. Rétablir l’ouverture des cartes au clavier. Fiabiliser la boîte de demande de saisons. | Le même titre ouvre la même fiche depuis la grille et la recherche. Tab et Entrée ouvrent une carte. Un refus simulé conserve les saisons sélectionnées et l’action de réessai. | M à L |
| **2. En-tête et filtres communs** | Compacter les contrôles, fusionner les deux entrées de genre, clarifier les filtres actifs, la remise à zéro et les états vides. Redonner une entrée visible aux sous-vues personnelles retenues. Déplacer le chat flottant sur mobile. | Sur mobile, la grille apparaît plus haut et le chat laisse les titres accessibles. Une bascule active est repérable. Films et Séries retrouvent chacun leurs critères. La remise à zéro a un effet prédictible. | M |
| **3. Grille et états de disponibilité** | Donner la priorité à l’affiche. Réduire les étoiles, cadres et statuts systématiques. Harmoniser les signaux de disponibilité, les locations et « En route ». Ajouter un rendu de secours pour les images. | Une affiche absente, un titre long, un téléchargement, un film vu encore disponible et une série partiellement disponible restent lisibles en clair et en sombre. Un échec de rafraîchissement est identifiable. | M à L |
| **4. Fiches Film et Série** | Partager la composition de la bannière et l’emplacement de l’action principale. Garder les épisodes et la reprise immédiatement utiles sur la série. Clarifier la demande en attente et l’échec de chargement des épisodes. | Lecture, reprise, demande et location apparaissent dans la même zone selon état et rôle. Échap, Retour et le retour du focus fonctionnent dans les deux fiches. | L |
| **5. Explorer depuis une fiche** | Relier un genre ou un crédit à la grille de la collection déjà filtrée. | Le geste est proposé si un autre titre correspond. Le filtre est visible et effaçable. Le focus revient à un contrôle de la grille si la carte d’origine disparaît. | M |

Le lot 2 donne le gain visuel le plus immédiat. Le lot 1 traite d’abord les gestes qui conduisent aujourd’hui au mauvais écran ou au mauvais état.

## Constats de parcours et de fiabilité

| Constat | Impact et proposition | Preuve |
|---|---|---|
| **DEF-CODE-01 · Une série s’ouvre dans la fiche film depuis la recherche.** | Rejoué avec *Harry Potter*. La suggestion a affiché « Fiche cinéma » et « Statut du film ». Faire passer la recherche et la grille par le même aiguillage par type. | `BackstagePrototype.jsx:892`, `:1904` |
| **DEF-CODE-02 · « Dans ma bibliothèque » utilise un périmètre plus large que la grille.** | Une suggestion ou un total peuvent inclure des titres écartés dans la vue de destination. Calculer le total, le filtre par type et la destination sur un même ensemble. | `BackstagePrototype.jsx:946`, `:983`, `:1538` |
| **QUA-CODE-03 · Les filtres se conservent de façon partielle en changeant de page.** | « Mes locations » est resté actif de Séries vers Films, puis s’est désactivé avec « Réinitialiser ». Le tri et la requête ne sont pas inclus dans cette remise à zéro. Définir les filtres par collection et afficher ce qui est actif. | `BackstagePrototype.jsx:1281`, `:1849` |
| **EPU-CODE-04 · Watchlist et Favoris ont des commandes dans un panneau masqué.** | Le cœur permet d’ajouter un favori. Le filtre correspondant n’est pas accessible dans la bibliothèque. Exposer les sous-vues retenues et nettoyer les branches masquées après remplacement. | `BackstagePrototype.jsx:1650`, `:1665`, `:1931` |
| **DEF-CODE-05 · La bibliothèque peut rester figée après un échec d’actualisation.** | Après un premier chargement, l’erreur n’affiche plus l’action « Réessayer ». Signaler l’échec en gardant à l’écran la dernière grille exploitable. | `BackstagePrototype.jsx:750`, `:1864` |
| **DEF-CODE-06 · Un échec de demande multi-saisons peut faire apparaître « Téléchargement demandé ».** | Le refus simulé de deux saisons de *Person of Interest* ferme le sélecteur et affiche ce badge. Conditionner ces effets au succès de la demande. Sur refus, conserver la sélection pour permettre une nouvelle tentative. | `BackstagePrototype.jsx:1344`, `SeriesDetailView.jsx:92`, `:108` |

[Preuves et détails de l’axe code](films-series_2026-12-08/axes/code.md)

## Constats visuels et d’accessibilité

| Constat | Impact et proposition | Capture ou preuve |
|---|---|---|
| **UI-01 · Au clavier, la carte donne accès au cœur sans donner accès à la fiche.** | Confirmer l’ouverture par un bouton natif associé au titre, avec le cœur comme contrôle indépendant. Le DOM rejoué expose une carte `DIV` à `tabIndex = -1`, avec le cœur comme seul bouton. | `BackstagePrototype.jsx:1900`, `:1931` |
| **UI-02 · « Lire » n’occupe pas la même place dans les deux fiches.** | Le suivi personnel s’intercale avant l’action principale du film. Aligner la position de l’action avec celle de la fiche série, sous le titre et les métadonnées. | [Fiche film](films-series_2026-12-08/captures/fiche-film-bureau.png) · [Fiche série](films-series_2026-12-08/captures/fiche-serie-bureau.png) |
| **UI-03 · Sur mobile, les commandes repoussent les affiches.** | À 390 × 844, la première affiche de la grille Films commence à 853 px dans le rendu testé. Dans Séries, elle commence à 649 px. Rassembler les commandes fréquentes sur une ligne courte et déplacer l’aide contextuelle près de l’action de location. | [Films](films-series_2026-12-08/captures/films-mobile-coloc.png) · [Séries](films-series_2026-12-08/captures/series-mobile-coloc.png) |
| **UI-04 · La fiche série en attente propose des signaux contradictoires.** | L’état « Demande envoyée » s’affiche dans un bouton désactivé alors que l’aide indique d’utiliser l’action principale et que la saison garde sa propre commande. Présenter l’attente comme un statut et préciser la portée de l’action disponible. | [Fiche série](films-series_2026-12-08/captures/fiche-serie-bureau.png) · `SeriesDetailView.jsx:123`, `:211`, `:273` |
| **UI-05 · La carte privilégie des indicateurs de suivi peu discriminants.** | Cinq étoiles vides et « À regarder » se répètent. Le titre reste sur une ligne. Une série demandée peut ressembler à une série prête. Donner deux lignes au titre et réserver les badges aux états qui changent l’action possible. | [Séries](films-series_2026-12-08/captures/series-bureau-sombre.png) · `BackstagePrototype.jsx:1941`, `:1953` |
| **UI-06 · Une image indisponible n’a pas de rendu de secours dédié.** | La carte hérite du rendu d’image cassée du navigateur et le texte de remplacement se lit différemment selon le thème. Utiliser une surface locale au même ratio avec un traitement de couleur adapté au thème. | [Films clair](films-series_2026-12-08/captures/films-bureau-clair.png) · [Films sombre](films-series_2026-12-08/captures/films-bureau-sombre.png) |
| **UI-07 · Le bouton de chat flotte au-dessus du contenu et du voile.** | Il masque partiellement des éléments du catalogue mobile et attire encore le regard quand une fiche est ouverte. Lui donner une place dans l’en-tête mobile et laisser la fiche passer au premier plan. | [Séries mobile](films-series_2026-12-08/captures/series-mobile-coloc.png) · `ChatDock.jsx:258` · `FilmDetailView.jsx:13` |

[Preuves et détails de l’axe interface](films-series_2026-12-08/axes/interface.md)

## Piste de découverte

Depuis la fiche d’une comédie, toucher « Comédie » ouvre la grille Films filtrée sur ce genre. Le même geste peut fonctionner pour un réalisateur ou un créateur dont le catalogue contient plusieurs titres. Cela réutilise les métadonnées et les filtres locaux et donne un chemin de découverte depuis les titres que les colocs consultent déjà.

[Détail de la piste et limites des données](films-series_2026-12-08/axes/idees.md)


## Suite donnée à l’audit

Les cinq lots proposés sont réalisés dans le frontend :

| Lot | Changements réalisés |
|---|---|
| **1. Recherche et gestes** | La recherche ouvre désormais une fiche série pour une série. Les résultats et leur compteur suivent la collection filtrée. Chaque affiche possède un vrai bouton clavier, séparé du favori. Après un refus de demande multi-saisons, la sélection reste ouverte et cochée. |
| **2. En-tête et filtres** | En-tête catalogue compact, accès direct à Toute la bibliothèque, Watchlist et Favoris, filtres regroupés et effaçables, filtres actifs annoncés, état vide adapté aux titres en route et aux disponibilités. Le chat mobile s’ouvre depuis l’en-tête du catalogue. |
| **3. Grille et états** | Titres sur deux lignes, affichage des notes seulement quand elles existent, badges limités aux états utiles, ligne En route facultative, états d’actualisation en erreur visibles, affiches de secours pour les images manquantes. |
| **4. Fiches** | Film et série partagent le même ratio de bannière et la même position pour l’action principale. Le film n’affiche plus l’action, le partage et le favori en double. La fiche série présente une demande en attente comme un statut et distingue un échec de chargement d’une saison sans épisodes. |
| **5. Découverte** | Depuis une fiche, un genre ou un réalisateur/créateur ouvre la bonne collection avec le filtre appliqué. Le geste n’est proposé que si un autre titre correspond, puis le focus revient aux filtres. |

### Vérifications locales

- `npm run lint` : réussi.
- `npm test` : 48 tests réussis.
- `npm run build` : réussi.
- La vérification visuelle automatisée du serveur Vite local n’a pas pu être exécutée : le navigateur isolé a refusé la connexion à `127.0.0.1` (`ERR_NETWORK_ACCESS_DENIED`). La compilation et les tests existants restent verts ; les interactions multi-saisons restent documentées par la simulation d’audit antérieure.
- Déploiement et contrôle de santé : à consigner après publication.


### Publication et déploiement

Le déploiement n’a pas été lancé. La procédure Portainer de ce projet nécessite de publier les fichiers source sur la branche `main` du dépôt GitHub public `hugolag64/film-notion`. Le contrôle automatique a rejeté l’envoi du code source complet faute d’autorisation explicite pour cette publication. Aucun commit ni push n’a été créé ; les changements restent dans la copie locale.
