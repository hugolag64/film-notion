# Défauts des parcours Backstage

Audit de la version `cdc1f9f`. Chemins relus dans le code actif. Les scénarios issus d'ordres de réponses réseau n'ont pas été rejoués dans un navigateur.

### DEF-1 — « Reprendre » renvoie systématiquement les colocataires vers la fiche

- **Gravité** — Important.
- **Preuve** — `proto-ui/src/components/DashboardHome.jsx:55–57` affiche « Reprendre » pour toute reprise. `proto-ui/src/BackstagePrototype.jsx:288,765–771,874–884` initialise l'index privé vide, le remplit uniquement pour l'admin et le requiert pour le lancement.
- **Constat** — Un colocataire voit le bouton, mais son rôle suffit à rendre la branche d'ouverture impossible. La fiche peut s'ouvrir avec « La lecture directe sera disponible après la synchronisation du serveur ».
- **Impact utilisateur** — Même pour un film prêt et visible, la reprise nécessite de repasser par la fiche.
- **Proposition** — Lancer par l'identifiant local rattaché à la reprise et par l'état public lorsque nécessaire. Garder la validation d'accès au serveur dans `backend/api.py:2185–2198`. Quand le média n'est plus lisible, afficher un état ou une action de secours explicite.
- **Effort** — M. **Confiance** — Haute, garde par rôle vérifiée au point d'alimentation.
- **Vérification** · CONFIRMÉ – la capture `captures/reprise-coloc-erreur.png` montre la fiche et le toast de synchronisation après le clic simulé. Le seul remplissage de `availabilityByMedia` est derrière le contrôle `role === 'admin'`. La réponse de Jellyfin réelle reste hors de ce replay.

### DEF-2 — « Reprendre » perd les numéros de saison et d'épisode

- **Gravité** — Important.
- **Preuve** — `proto-ui/src/components/DashboardHome.jsx:31–36` présente saison et épisode. `proto-ui/src/BackstagePrototype.jsx:874–881` appelle le lecteur avec le seul ID du média. `backend/api.py:2185–2198` transmet les deux numéros à `backend/core/media_server.py:441–458`, qui ne résout un ID d'épisode que s'ils sont fournis.
- **Constat** — Même lorsque la branche de lecture directe est accessible à l'admin, la demande porte sur l'élément Jellyfin de la série. Elle n'identifie pas l'épisode affiché.
- **Impact utilisateur** — La reprise du bon épisode dépend alors de la façon dont Jellyfin traite la série.
- **Proposition** — Transmettre les coordonnées de l'épisode du contrat de reprise, en acceptant explicitement une saison 0 et en prévoyant un état de secours si l'information manque.
- **Effort** — S à M, dans le même lot que DEF-1. **Confiance** — Haute sur l'ID envoyé, effet exact côté Jellyfin en production à rejouer.
- **Vérification** · CONFIRMÉ – le chemin d’admin appelle `openJellyfinPlayer(local.id)` sans saison ni épisode. L’API transmet bien ces deux paramètres jusqu’à la résolution du média individuel quand ils existent. Le lecteur réel peut choisir un épisode à sa façon quand on ne lui fournit que la série.

### DEF-3 — Un titre ajouté à la Watchlist peut rester introuvable dans la Watchlist

- **Gravité** — Important.
- **Preuve** — `backend/api.py:808–837` crée au besoin le film TMDB et marque l'état personnel, sans créer de disponibilité. `proto-ui/src/BackstagePrototype.jsx:887–898` confirme l'ajout, mais `:976–984,1789–1792` applique le filtre Watchlist à une collection déjà passée dans `proto-ui/src/library.js:133–141`, qui exclut tout média sans état serveur.
- **Constat** — Un film hors serveur recommandé puis ajouté peut être enregistré en base sans apparaître sous « Watchlist ».
- **Impact utilisateur** — L'utilisateur obtient une confirmation et ne retrouve pas son choix.
- **Proposition** — Construire « À voir » à partir des états personnels, avec des actions selon la disponibilité. Préserver la règle du catalogue partagé qui exige un fichier ou une demande.
- **Effort** — M. **Confiance** — Haute, création, confirmation et exclusion suivies de bout en bout.
- **Vérification** · CONFIRMÉ – le POST marque `is_watchlist: True` et laisse le titre sans enregistrement de disponibilité. La sélection visible part de `collectionMedias`, et `isLibraryMedia` exclut explicitement cet état avant la sélection Watchlist. Vérifié sur le chemin d’un film recommandé nouvellement ajouté.

### DEF-4 — Entrée peut ouvrir une suggestion de recherche antérieure

- **Gravité** — Important.
- **Preuve** — `proto-ui/src/BackstagePrototype.jsx:999–1039` conserve les résultats précédents lorsque la requête change et active le chargement après 300 ms. `:1590–1606` appelle toujours le premier résultat au clavier, même pendant le chargement.
- **Constat** — Faire aboutir une recherche A, saisir rapidement B et appuyer sur Entrée avant la réponse de B ouvre le premier résultat de A. L'ancien résultat reste aussi visible pendant le délai avant chargement si aucune requête n'est déjà en cours.
- **Impact utilisateur** — Une fiche différente s'ouvre, avec possibilité d'arriver jusque dans une demande associée au mauvais titre.
- **Proposition** — Indexer la liste rendue par requête et collection. Dès la saisie, rendre les anciens résultats inactifs, puis autoriser Entrée seulement pour la suggestion courante sélectionnée.
- **Effort** — M. **Confiance** — Haute sur la condition de course explicite.
- **Vérification** · CONFIRMÉ – une saisie d’au moins deux caractères n’efface pas la suggestion précédente et le traitement différé ne remet pas l’état à jour immédiatement. Le gestionnaire Entrée ouvre directement l’élément d’indice zéro. Scénario établi par lecture du flux.

### DEF-5 — Une fiche TMDB fermée pendant son chargement se rouvre

- **Gravité** — Mineur.
- **Preuve** — Fermer conserve l'objet de fiche avec `open: false` dans `proto-ui/src/BackstagePrototype.jsx:1704–1712`. Le succès et l'erreur rebasculent `open: true` de façon inconditionnelle à `:901–908`.
- **Constat** — Fermer une fiche TMDB lente laisse sa réponse capable de rouvrir le dialogue. Une réponse antérieure peut aussi remplacer une seconde fiche ouverte entre-temps.
- **Impact utilisateur** — La fermeture ne tient pas et un résultat tardif peut interrompre l'action suivante.
- **Proposition** — Invalider l'identifiant de requête à la fermeture ou borner l'application du résultat à la fiche courante encore ouverte.
- **Effort** — S. **Confiance** — Haute sur le code.
- **Vérification** · CONFIRMÉ – la fermeture écrit `open: false`, et les deux fins possibles de la requête écrivent un nouvel objet avec `open: true`, sans vérifier la sélection ni la fermeture. Scénario établi par lecture du flux.

### DEF-6 — L'écran de demande présente une panne TMDB comme une absence de titre

- **Gravité** — Mineur.
- **Preuve** — `proto-ui/src/api.js:653–663,696–699` lève une erreur sur réponse HTTP non valide. `proto-ui/src/BackstagePrototype.jsx:1271–1290` remplace alors la liste par un tableau vide, traité comme « Aucun résultat » à `:2482`.
- **Constat** — Un serveur indisponible et une recherche sans correspondance ont le même rendu dans Ajouter/Louer.
- **Impact utilisateur** — La personne peut croire le titre introuvable et abandonner une demande qu'elle aurait pu retenter.
- **Proposition** — Afficher l'indisponibilité avec « Réessayer » et conserver le titre saisi.
- **Effort** — S. **Confiance** — Haute.
- **Vérification** · CONFIRMÉ – la recherche films ou séries peut lever en cas de réponse API non valide. Le `catch` du dialogue remplace le résultat par une liste vide, puis le rendu utilise le même message que pour une recherche réussie et vide.

### DEF-7 — Un résultat de liste précédent peut remplacer la liste active

- **Gravité** — Important.
- **Preuve** — `proto-ui/src/components/ListsView.jsx:110–129` recharge à chaque changement d'ID et applique le résultat sans garde. `:204–216` affiche le détail selon l'ID ouvert et `:149–164` adresse les modifications à `detail.id`.
- **Constat** — Depuis une liste A qui charge, revenir à l'index puis ouvrir B. Si B répond avant A, A peut s'afficher alors que B reste l'ID actif. Un ancien 404 peut également fermer B via `setOpenId(null)`.
- **Impact utilisateur** — La navigation peut présenter la mauvaise liste. Les modifications restent attachées à ce qui est affiché et peuvent donc concerner un autre choix que celui que l'utilisateur vient de faire.
- **Proposition** — Annuler ou ignorer le chargement associé à une ancienne sélection, y compris pour un 404. Vérifier l'ID du détail avant d'activer les commandes d'édition.
- **Effort** — M. **Confiance** — Haute sur le scénario asynchrone, fréquence réelle inconnue.
- **Vérification** · CONFIRMÉ – `openId` change avec la navigation, mais `loadDetail(listId)` applique toujours sa réponse et peut même réinitialiser `openId` sur 404. Le rendu se fonde sur `detail`, et ses actions envoient `detail.id`. L’ordre réseau précis reste simulable.

### DEF-8 — Un échec de mise à jour des notifications reste silencieux

- **Gravité** — Mineur.
- **Preuve** — `proto-ui/src/api.js:483–491` lève en cas d'erreur. `proto-ui/src/components/NotificationBell.jsx:19–24,47–59,82–89` ignore l'erreur de chargement, n'affiche pas l'échec de marquage individuel et n'exploite pas les rejets retournés par `Promise.allSettled`.
- **Constat** — En panne, l'ouverture initiale peut montrer « Aucune notification » et « Tout marquer comme lu » peut ne rien faire sans explication.
- **Impact utilisateur** — Impossible de distinguer boîte vide et indisponibilité, ou de savoir quoi retenter.
- **Proposition** — Afficher un message discret de chargement ou mise à jour en échec, et préserver les notifications et leur état réel.
- **Effort** — S. **Confiance** — Haute.
- **Vérification** · CONFIRMÉ – `refresh` conserve simplement la liste lors d’une erreur, l’envoi individuel effectue un `finally` sans retour utilisateur, et le marquage groupé ignore les rejets de `allSettled` avant le rafraîchissement.

