# Onglet Documentaires — plan de réalisation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Un onglet Documentaires dans Backstage, et des documentaires étiquetés dans Radarr, Sonarr, Seerr et qBittorrent.

**Architecture:** « Documentaire » se déduit des genres d'un `Film` ou d'une `Série` ; aucun changement de base. L'interface réutilise la vue bibliothèque avec une troisième collection. L'étiquetage est fait par les réglages du serveur, pas par Backstage.

**Tech Stack:** React 19 / Vite (`proto-ui`), `node --test`, FastAPI, pytest, API Radarr/Sonarr v3 et Seerr v1.

**Spec:** `docs/superpowers/specs/2026-12-08-onglet-documentaires-design.md`

## Global Constraints

- Genre : `Documentaire` en base (TMDB fr-FR), id TMDB `99`, `Documentary` côté Radarr/Sonarr.
- Étiquette `documentaire` ; catégorie qBittorrent `Documentaires`.
- Aucun nouveau dossier, aucune bibliothèque Jellyfin, aucun nouveau `type` en base, aucun fichier déplacé.
- Aucun changement dans les demandes envoyées à Seerr, Radarr et Sonarr par Backstage.
- Non-administrateur : location d'un documentaire en une fois seulement, jamais d'une série.
- Accueil, Journal, Listes et recommandations inchangés.
- Ne jamais lancer le vrai serveur (port 8090) ni `preview_start {name}`.
- Fins de ligne mixtes (`autocrlf=false`) : conserver celles de chaque fichier.
- Travailler sur la branche `onglet-documentaires` ; ne pas commiter les fichiers non suivis ou déjà modifiés avant ce chantier.

## Review Focus

1. Fiche d'un documentaire ouverte par lien direct, recherche ou accueil, puis retour : on revient dans Documentaires (tâche 3).
2. Documentaire déjà possédé, cherché depuis Films : montré comme possédé, pas comme un nouveau titre (tâches 2 et 3).
3. Clic sur un réalisateur ou un genre : depuis un documentaire on reste dans Documentaires ; un film ordinaire ne compte pas les documentaires (tâches 2 et 3).
4. Fiche sans genre, ou genre saisi à la main en minuscules : pas d'erreur, et « documentaire » est reconnu (tâche 2).
5. Six entrées de navigation sur un téléphone de 375 px et sur un écran de 1024 px : rien ne déborde (tâche 3).

---

### Task 1: `genre_ids` dans la recherche TMDB

**Files:**
- Modify: `backend/api.py:469-501`
- Test: `tests/test_series.py:234-243`

**Interfaces:**
- Produces: `GET /api/tmdb/search` et `/api/tmdb/search/tv` renvoient pour chaque résultat `genre_ids: list[int]` (`[]` si TMDB n'en donne pas).

- [ ] **Step 1: Tests.** Dans `test_search_series_uses_tv_results`, ajouter `"genre_ids": []` au résultat attendu. Ajouter `test_search_series_keeps_genre_ids` : le faux `search_tv` renvoie `genre_ids: [99]`, assertion `result[0]["genre_ids"] == [99]`. Même assertion pour `search_tmdb` (recherche film) avec `TMDBClient` remplacé par `monkeypatch`.
- [ ] **Step 2:** `.venv\Scripts\python.exe -m pytest tests/test_series.py -q` → échec sur `genre_ids`.
- [ ] **Step 3:** Ajouter `"genre_ids": result.get("genre_ids") or []` dans `search_tmdb` et `search_tmdb_tv`.
- [ ] **Step 4:** Même commande → tout passe.
- [ ] **Step 5:** Commit `feat: renvoyer les genres dans la recherche TMDB`.

### Task 2: Règles de classement

**Files:**
- Modify: `proto-ui/src/library.js`
- Test: `proto-ui/src/library.test.js`

**Interfaces (Produces):**
- `DOCUMENTARY_GENRE_ID = 99`
- `isDocumentary(media): boolean` — lit `media.genre` sinon `media.categories`, comparaison via `normalizeSearchText`.
- `collectionOf(media): 'Films' | 'Séries' | 'Documentaires'`
- `inCollection(media, collection, docFilter = 'all'): boolean` — `docFilter` vaut `'all' | 'single' | 'series'` et n'agit que sur Documentaires.
- `sameShelf(a, b): boolean` — même `collectionOf` et même `type`.
- `documentaryResults(results): results` — garde ceux dont `genre_ids` contient 99.
- `tmdbSearchEntries(results, shownTmdbIds: Set<number>, ownedFilms): Array` — retire les résultats déjà affichés ; un résultat possédé devient `{source: 'library', media, title, year, poster}` ; les autres `{source: 'tmdb', ...result}`.

- [ ] **Step 1: Tests**

```js
const doc = {id: 'd', type: 'Film', genre: ['Documentaire'], tmdbId: 7, title: 'D'};
const docSerie = {id: 's', type: 'Série', categories: ['documentaire']};
const fiction = {id: 'f', type: 'Film', genre: ['Drame']};

assert.equal(isDocumentary({type: 'Film'}), false);
assert.equal(isDocumentary(docSerie), true);
assert.deepEqual([doc, docSerie, fiction].map(collectionOf), ['Documentaires', 'Documentaires', 'Films']);
assert.equal(inCollection(doc, 'Films'), false);
assert.equal(inCollection(docSerie, 'Séries'), false);
assert.equal(inCollection(doc, 'Documentaires', 'single'), true);
assert.equal(inCollection(docSerie, 'Documentaires', 'single'), false);
assert.equal(inCollection(docSerie, 'Documentaires', 'series'), true);
assert.equal(sameShelf(doc, fiction), false);
assert.equal(sameShelf(doc, docSerie), false);
assert.deepEqual(documentaryResults([{genre_ids: [99]}, {genre_ids: [18]}, {}]), [{genre_ids: [99]}]);
const entries = tmdbSearchEntries([{tmdb_id: 7}, {tmdb_id: 8}, {tmdb_id: 9}], new Set([9]), [doc]);
assert.deepEqual(entries.map((e) => e.source), ['library', 'tmdb']);
assert.equal(entries[0].media, doc);
```

- [ ] **Step 2:** `npm test` (dans `proto-ui`) → échec, fonctions absentes.
- [ ] **Step 3:** Implémenter les sept exports dans `library.js`.
- [ ] **Step 4:** `npm test` → tout passe.
- [ ] **Step 5:** Commit `feat: règles de classement des documentaires`.

### Task 3: L'onglet

**Files:**
- Modify: `proto-ui/src/BackstagePrototype.jsx` (repères actuels : navigation 1558 et 1659, collection 964-986, recherche d'en-tête 899-1025 et 1570-1592, filtres 1293-1327, en-tête et grille 1754-1911, liens des fiches 1946-1949, 2033 et 2338, lien direct 742)

**Interfaces:**
- Consumes: les exports de la tâche 2.
- Produces: `collection` peut valoir `'Documentaires'` ; état `docFilter` (`'all' | 'single' | 'series'`).

- [ ] **Step 1: Navigation.** « Documentaires » après « Séries » en haut ; sur mobile, bouton `Docs` (`aria-label="Documentaires"`) au même rang.
- [ ] **Step 2: Grille.** `collectionMedias` passe par `inCollection(movie, collection, docFilter)`. Pour toutes les collections : « En route » = titres `type === 'Film'` placés `enRoute` ; la grille = tous les autres.
- [ ] **Step 3: Filtre.** Boutons `Tout / En une fois / Séries` visibles dans Documentaires seulement, avec `aria-pressed`. Remis à `'all'` par `changeCollection`, `resetLibraryFilters` et `exploreLibrary` ; inclus dans `libraryKey`.
- [ ] **Step 4: Textes.** Recherche `Documentaire, réalisateur…` ; vides : `Aucun documentaire à regarder.` et `Aucun documentaire ne correspond à ce filtre.` ; lien « Voir les N documentaires dans la bibliothèque ». « Choisir un film » reste réservé à Films.
- [ ] **Step 5: Recherche d'en-tête.** Utiliser `tmdbSearchEntries` ; dans Documentaires, passer d'abord les résultats TMDB par `documentaryResults`.
- [ ] **Step 6: Ouverture et retour.** Lien direct (742), `openDashboardMedia` (858) et résultat de recherche (914) placent `collection` à `collectionOf(media)`.
- [ ] **Step 7: Liens des fiches.** Remplacer les tests `type === 'Film'` / `'Série'` par `sameShelf(media, fiche ouverte)`, et appeler `exploreLibrary(collectionOf(fiche), …)`.
- [ ] **Step 8:** `npm test`, `npm run lint`, `npm run build` → sans erreur.
- [ ] **Step 9: Bac à sable.** Copier `backstage.db` dans le scratchpad ; dans la copie, ajouter `Documentaire` aux genres d'un film et d'une série présents en bibliothèque. Lancer en arrière-plan avec `DB_PATH=<copie>`, `PORT=8091` et `RADARR_URL`, `SONARR_URL`, `SEERR_URL`, `JELLYFIN_URL` sur `http://127.0.0.1:9` ; ouvrir par `preview_start {url: "http://localhost:8091"}`. Vérifier les cinq points de « Review Focus » (1, 2, 3 et 5 à l'écran), en 375 px, 1024 px et plein écran.
- [ ] **Step 10:** Commit `feat: onglet Documentaires`.

### Task 4: Ajouter depuis l'onglet

**Files:**
- Modify: `proto-ui/src/BackstagePrototype.jsx` (`addFromTMDB` et `searchToAdd` 1235-1285, boutons 1621 et 1662, fenêtre 2445-2460)

**Interfaces:**
- Consumes: `documentaryResults` ; `genre_ids` de la tâche 1.
- Produces: état `docAddKind` (`'single' | 'series'`) et `const addingSeries = isAdmin && (collection === 'Séries' || (collection === 'Documentaires' && docAddKind === 'series'))`.

- [ ] **Step 1:** Dans la fenêtre d'ajout, remplacer les tests `collection === 'Séries'` par `addingSeries` ; ajouter `docAddKind` aux dépendances de la recherche en direct.
- [ ] **Step 2:** Choix `En une fois / Série`, visible pour un administrateur dans Documentaires. Titres `Ajouter un documentaire` / `Louer un documentaire` ; champ `Titre du documentaire` ; vide `Aucun documentaire trouvé sur TMDB.` ; résultats passés par `documentaryResults`.
- [ ] **Step 3:** `npm test`, `npm run lint`, `npm run build` → sans erreur.
- [ ] **Step 4: Bac à sable** (avec une clé TMDB) : en administrateur, les deux choix ne renvoient que des documentaires ; en non-administrateur, pas de choix et pas de série. Les fenêtres d'ajout de Films et Séries sont inchangées.
- [ ] **Step 5:** Commit `feat: ajouter un documentaire`.

### Task 5: Réglages du serveur

**Files:**
- Create: `scripts/configure_documentaries.py`

**Interfaces:**
- Produces: script lancé sur le serveur par `ssh hugo@homeserver-1 'python3 - [--apply]' < scripts/configure_documentaries.py`. Lit `/srv/storage/apps/backstage-app/.env` (`*_URL`, `*_API_KEY` ; `host.docker.internal` → `127.0.0.1`), n'affiche aucune clé, n'écrit rien sans `--apply`, et ne recrée pas ce qui existe.

- [ ] **Step 1:** Écrire le script. Pour Radarr puis Sonarr : étiquette `documentaire` (`POST /api/v3/tag`) ; étiquetage automatique (`POST /api/v3/autotagging`) :

```python
{"name": "Documentaires", "removeTagsAutomatically": False, "tags": [tag_id],
 "specifications": [{"name": "Genre", "implementation": "GenreSpecification", "negate": False,
                     "required": True, "fields": [{"name": "value", "value": ["Documentary"]}]}]}
```

  Puis Seerr (`POST /api/v1/overrideRule`), une règle par service : `{"genre": "99", "tags": "<id de l'étiquette>", "radarrServiceId": <id>}` et de même avec `sonarrServiceId`, les ids venant de `GET /api/v1/settings/radarr|sonarr`.
- [ ] **Step 2:** Lancer sans `--apply` → liste de ce qui serait créé, rien d'écrit.
- [ ] **Step 3:** Avec l'accord de l'utilisateur, lancer avec `--apply`, puis relancer sans → « rien à faire ».
- [ ] **Step 4: Utilisateur.** Dans Radarr puis Sonarr, Settings › Download Clients, ajouter qBittorrent « qBittorrent Documentaires » : mêmes hôte, port et identifiants que l'existant, catégorie `Documentaires`, étiquette `documentaire`. Le mot de passe est saisi par l'utilisateur. L'enregistrement crée la catégorie dans qBittorrent.
- [ ] **Step 5:** Actualiser toute la bibliothèque (`POST /api/v3/command` avec `RefreshMovie`, puis `RefreshSeries`) ; les 3 films documentaires portent l'étiquette.
- [ ] **Step 6: Utilisateur.** Pour leurs torrents encore présents : vérifier que « Gestion automatique » est décochée, puis passer la catégorie à `Documentaires`. Sinon, les laisser.
- [ ] **Step 7:** Commit `chore: script de configuration des documentaires`.

### Task 6: Mise en ligne et preuve

- [ ] **Step 1:** `.venv\Scripts\python.exe -m pytest -q` et `npm test` → tout passe.
- [ ] **Step 2:** Avec l'accord de l'utilisateur : fusion dans `main`, push, puis `ssh -o BatchMode=yes hugo@homeserver-1 'cd /srv/storage/apps/backstage-app && git pull --ff-only && docker compose up -d --build'` ; attendre `healthy`.
- [ ] **Step 3: Preuve réelle**, avec un film puis un épisode documentaires choisis par l'utilisateur : étiquette posée, torrent dans `Documentaires`, import réussi, titre visible dans l'onglet.
- [ ] **Step 4:** Si un torrent part dans `Films` ou `Séries`, l'étiquette est arrivée après la recherche : le signaler et ne pas déclarer le chantier terminé.
