# Idées nouvelles pour Backstage

Les efforts sont relatifs au projet actuel. S correspond à moins d’une heure, M à environ une demi-journée et L à plusieurs demi-journées. Les preuves démontrent les points d’appui et les limites techniques. L’intérêt en usage reste à valider avec les colocs.

### IDE-1 — Continuer une série depuis l’Accueil après la fin d’un épisode

- **Potentiel** · Fort.
- **Preuve** · `backend/core/dashboard.py:163–171` ne garde que les lectures non terminées. `backend/core/series_episodes.py:210–237` sait déjà choisir une reprise ou un prochain épisode et inclut sa disponibilité. `proto-ui/src/components/SeriesDetailView.jsx:62` consomme ce choix dans la fiche.
- **Geste** · Une seule carte par série suivie dans « Continuer ». Après un épisode interrompu, « Reprendre S02 E03 ». Après un épisode terminé, « Lire S02 E04 » si cet épisode est disponible et accessible. La fiche reste accessible par l’affiche ou une commande secondaire.
- **Effort** · L. Calculer côté serveur sur une sélection bornée de séries suivies, reprendre la règle de la fiche et joindre les infos d’accès du profil. Le résultat de `playback/summary` n’est pas à brancher tel quel sur un bouton Lire, la requête de `backend/core/store.py:1872–1904` sélectionne des épisodes incomplets sans contrôler leur présence sur Jellyfin.
- **Validation** · Lecture interrompue, épisode terminé, épisode absent et location expirée sur deux profils.
- **Vérification** · CONFIRMÉ — Le calcul de fiche sait distinguer reprise, prochain épisode et disponibilité. L’Accueil ne publie que les progressions non terminées. Le résumé autonome des prochains épisodes ne suffit pas pour autoriser ou garantir leur lecture.

### IDE-2 — « Trois choix pour ce soir » en un geste

- **Potentiel** · Fort.
- **Preuve** · `proto-ui/src/components/DashboardHome.jsx:233–239` ouvre déjà une sélection guidée et affiche des recommandations. `backend/api.py:1223–1267` classe déjà les résultats par action et établit `ready_tonight`. Cette réponse mélange volontairement titres sur le serveur et titres à obtenir. `backend/api.py:2070–2093` contrôle l’accès réel à la lecture par profil.
- **Geste** · Sur l’Accueil, « Qu’est-ce qu’on regarde ? » affiche jusqu’à trois films du serveur que le profil peut lire, tirés de sa liste À voir et de la bibliothèque, avec « Lire », « Fiche » et « Autres choix ». Exclure les films déjà vus par défaut. Une option « Moins de 90 min » est pertinente dès qu’une durée fiable est disponible pour chaque film proposé.
- **Effort** · M pour le choix local, L pour la durée. Le catalogue ne projette aucune durée par film (`backend/core/models.py:6–35`, `proto-ui/src/BackstagePrototype.jsx:200–208`). La durée est déjà récupérée à l’ouverture de la fiche (`backend/api.py:854–884`). Persister ou projeter des durées déjà connues à la synchronisation, sans ouvrir chaque fiche en arrière-plan.
- **Validation** · Pas d’appel à un modèle, pas de titre à télécharger dans le résultat, zéro ouverture de fiche nécessaire pour lancer la lecture. Le filtre horaire exclut explicitement les durées inconnues.
- **Vérification** · CONFIRMÉ — La sélection guidée et le tri par action existent. Le geste local immédiat et exclusivement jouable diffère de ce flux. Tester `action === 'play'` ou le droit équivalent, car `ready_tonight` inclut la location instantanée. Le modèle catalogue ne transporte pas la durée.

### IDE-3 — Une rangée « Nouveaux sur le serveur » avec une date qui a du sens

- **Potentiel** · Fort.
- **Preuve** · « Quoi de neuf » juxtapose activité et téléchargements (`proto-ui/src/components/DashboardHome.jsx:243–251`). Le backend date le premier par `Media.created_at` ou `Availability.last_synced_at` selon le type d’évènement (`backend/core/dashboard.py:173–177`, `:199–205`). La transition vers `available` existe déjà lors de la mise en relation avec Jellyfin (`backend/core/media_server.py:290–320`).
- **Geste** · Une rangée d’affiches en Accueil, ordonnée par arrivée effective sur le serveur. Les trois collections restent accessibles par leur grille. Si la date fiable manque au démarrage, afficher une rangée « Disponibles maintenant » sans prétendre que le catalogue existant vient d’arriver.
- **Effort** · M à L. Stocker un horodatage stable au passage vers la présence confirmée sur Jellyfin, en définissant le comportement d’une remise en ligne. Tester que deux synchronisations sans changement conservent le même ordre. `created_at` correspond à la création de la fiche et `last_synced_at` à la synchronisation, qui évolue sans nouvel ajout.
- **Validation** · Une demande ancienne devenue lisible aujourd’hui apparaît. Un film qui a simplement été resynchronisé garde sa position. Un film supprimé sort de la rangée et reste dans le Journal s’il a été vu.
- **Vérification** · CONFIRMÉ — Le bloc actuel trie des événements issus de deux horloges. L’écriture de disponibilité renouvelle `last_synced_at` sans nouvel ajout. L’horodatage de location ne s’applique pas à toute la bibliothèque, d’où le besoin d’une date stable à conserver.

### IDE-4 — Une soirée coloc dont le résultat se regarde vraiment ce soir

- **Potentiel** · Fort.
- **Preuve** · `backend/core/party_service.py:250–270` assemble les envies, filtre les films vus et soumet déjà trois choix au vote. Dans `backend/core/party_candidates.py:90–121`, la source « server » est attribuée aux films de `store.fetch_all()` sans joindre la présence réelle sur Jellyfin. La carte gagnante hors cinéma propose actuellement « Voir la fiche » avec un identifiant TMDB (`proto-ui/src/components/PartyCard.jsx:136–145`).
- **Geste** · Dans le lancement existant, choisir « À regarder maintenant ». Les trois choix du vote sont effectivement lançables pour le compte qui va lire. Au résultat, « Lire » ou « Voir la fiche ». Le parcours des séances peut continuer vers la réservation.
- **Effort** · L. Filtrer avec la présence Jellyfin et le droit du compte lecteur. Commencer par les films de la bibliothèque partagée et les locations actives du lanceur. Réutiliser la cible Jellyfin par profil au clic et gérer le cas où l’état a changé après le vote. La soirée ne publie ni les historiques, ni les locations privées des autres participants.
- **Validation** · Un film seulement demandé ne peut pas gagner ce mode, un média de la bibliothèque commune se lance, et un autre coloc ne lit pas une location qui lui est inaccessible.
- **Vérification** · CONFIRMÉ — Le vote actuel choisit jusqu’à trois propositions sans vérifier, pour les titres étiquetés serveur, ni disponibilité ni droit du compte lecteur. La commande finale de lecture demande la correspondance locale et une vérification d’accès au lancement.

### IDE-5 — Retirer un titre de « Continuer » sans le marquer vu

- **Potentiel** · Moyen.
- **Preuve** · La carte expose seulement « Reprendre » et « Voir la fiche » (`proto-ui/src/components/DashboardHome.jsx:55–58`). Le serveur reconstruit les reprises depuis la progression Jellyfin et en conserve jusqu’à six (`backend/core/dashboard.py:163–171`, `:255–257`).
- **Geste** · Menu de la carte, « Retirer de Continuer », suivi d’un message avec « Annuler ». Une nouvelle lecture réelle du titre peut le faire revenir. Pour une série, le choix vaut pour la série suivie.
- **Effort** · M. Mémoriser la préférence pour le profil et l’identifiant du média, avec l’horodatage de la dernière lecture au moment du retrait. Appliquer le filtre avant la limite de six, et comparer avec `last_played_at`, pas avec l’instant de synchronisation. La position reste synchronisée.
- **Validation** · Une synchronisation seule ne réaffiche pas la carte, une nouvelle lecture la réaffiche et le Journal ne change pas.
- **Vérification** · CONFIRMÉ — La carte de reprise ne propose aucune action de retrait. La progression fournit le dernier instant de lecture et le filtrage doit précéder les six cartes. Prévoir le cas des progressions Jellyfin dépourvues d’identifiant catalogue.

### IDE-6 — Ouvrir le bon titre depuis une notification

- **Potentiel** · Moyen à fort.
- **Preuve** · `backend/core/scheduler.py:83–104` crée déjà un rappel d’échéance et un signal « disponible sur Jellyfin ». `proto-ui/src/components/NotificationBell.jsx:86–96` ouvre aucun titre au clic, le bouton marque la notification comme lue. `backend/core/models.py:64–71` transporte le texte et le type, sans cible typée.
- **Geste** · « Ton film est prêt » ouvre sa fiche en position de lecture. « Ta location expire demain » mène à la location correspondante. Un texte sans cible conserve le geste « marquer comme lu ».
- **Effort** · M à L. Ajouter une cible structurée aux nouvelles notifications (`media_id` ou `rental_id`) et réutiliser l’ouverture de fiche. Faire passer les anciennes notifications et les cibles supprimées par un repli explicite. L’accès à la fiche et la lecture suivent les contrôles du compte.
- **Validation** · Disponibilité et expiration ouvrent le bon média, une notification historique fonctionne encore et un titre retiré n’ouvre pas d’écran vide.
- **Vérification** · CONFIRMÉ — Le producteur connaît la location et le média, mais le modèle et la réponse de notification ne transportent aucune cible exploitable. Le panneau ne fait que marquer comme lu. La compatibilité avec les notifications passées justifie une cible facultative.

### IDE-7 — Retrouver un film dans son historique

- **Potentiel** · Moyen.
- **Preuve** · `proto-ui/src/components/JournalView.jsx:65–77` recherche uniquement pour ajouter une entrée et présente ensuite les entrées par mois. `backend/journal_api.py:149–177` renvoie les métadonnées et le pont éventuel vers le catalogue.
- **Geste** · Dans Journal, « Rechercher dans mon journal » filtre immédiatement les titres déjà vus, avec éventuellement la pastille « Au cinéma ». « Ajouter un film vu » reste un bouton séparé. La recherche doit retrouver également une entrée dont le fichier a été supprimé.
- **Effort** · S à M. Filtrage sur la réponse personnelle déjà chargée et réutilisation de la normalisation accentuée de la bibliothèque (`proto-ui/src/library.js:10–19`). Pas de nouvel appel TMDB pour chaque caractère.
- **Validation** · Filtrer avec ou sans accents et retrouver un film absent de Jellyfin. Deux visionnages du même film gardent leurs dates et leurs notes.
- **Vérification** · CONFIRMÉ — L’entrée de recherche existante sert à ajouter un film via TMDB. Le Journal charge déjà titre, date de séance et état cinéma. Le média local est facultatif dans le contrat, ce qui permet une recherche par titre après suppression du fichier.

## Priorité proposée

Commencer par IDE-1 et une première version d’IDE-2. Ces deux gestes aident à passer directement de l’Accueil à la lecture. Enchaîner avec IDE-3 pour la découverte, puis IDE-4 pour une expérience qui répond réellement à l’usage de la colocation. IDE-5 à IDE-7 renforcent les parcours existants sans dépendre d’une nouvelle mise en page.
