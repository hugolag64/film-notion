# Axe interface · Films et Séries

Écrans comparés à 1280 × 900 et 390 × 844 avec les états et rôles recensés dans l’[index des captures](../captures/INDEX.md). Les affiches distantes sont absentes de cet environnement. Les captures permettent d’évaluer la disposition et la présentation de secours. La navigation clavier et les risques de débordement des fiches mobiles sont établis par lecture du code. Effort S pour une retouche locale, M pour un composant ou une disposition partagés.

## UI-01 — La grille laisse l’ouverture d’une fiche hors du parcours clavier

**Important · Confiance élevée · Effort S**

- **Preuve.** Le clic de la grille est porté par `<div … onClick={…}>`, avec `cursor-pointer` et sans tabulation (`BackstagePrototype.jsx:1900-1907`). Le cœur est un `<button>` nommé (l. 1927-1937), comme l’ouverture dans « En route » (l. 1881-1890). La modalité sait rendre le focus à l’élément d’origine (`useLayer.js:108-133`).
- **Impact.** Au clavier, le titre est contourné et le focus va au cœur. Une personne peut ajouter le titre aux favoris sans pouvoir ouvrir sa fiche depuis la grille.
- **Proposition.** Donner au titre un bouton natif qui étend sa zone cliquable à la carte, et placer le cœur comme bouton frère au-dessus de cette zone. Vérifier la lisibilité du focus, l’activation clavier des deux actions et le retour au titre après Échap sur Films et Séries.

## UI-02 — La fiche film fait passer le suivi devant la lecture

**Important · Confiance élevée · Effort M**

- **Preuve.** Pour le film, le bandeau `aspect-[16/9]` est suivi de « MON SUIVI », puis du bloc qui contient `openPlayer` et `openAcquisition` (`BackstagePrototype.jsx:2044-2045`, 2121-2129 et 2258-2275). Le bouton vert est presque entièrement sous le pli à 900 px dans la [fiche film](../captures/fiche-film-bureau.png). L’action principale apparaît sous les métadonnées du bandeau de la [fiche série](../captures/fiche-serie-bureau.png) (`SeriesDetailView.jsx:168-179`).
- **Impact.** L’endroit où regarder, reprendre ou demander un titre change selon son type. Le suivi et les supports occupent le premier écran du film alors que la lecture est déjà possible dans l’état capturé.
- **Proposition.** Appliquer aux deux fiches le même ordre dès l’ouverture. Titre serif, métadonnées sur une ligne si la largeur le permet, puis action principale et actions secondaires. Compacter le bandeau sur petit écran et réserver un emplacement prévisible à « Mon suivi » pour le film et à la progression pour la série. Garder les actions d’épisode dans la liste.

## UI-03 — Sur mobile, le catalogue commence trop bas

**Important · Confiance élevée · Effort M**

- **Preuve.** À 390 × 844, la grille Films est sous le premier écran après quatre rangées de contrôles, deux libellés de catégories et « En route ». Les premières affiches Séries commencent vers y = 641, après le bandeau « Envie d’une saison ? », l’en-tête et les commandes. Avec 3 titres, l’en-tête Séries coupe le titre et le total sur deux lignes, alors qu’avec 0 titre les deux tiennent de justesse, sans marge visuelle. Captures [Films](../captures/films-mobile-coloc.png), [Séries](../captures/series-mobile-coloc.png) et [Séries avec Mes locations](../captures/series-mobile-locations.png). Le titre et le bloc de droite partagent une même ligne flexible (prototype l. 1815-1840). Les neuf commandes sont dans un `flex-wrap` et le rail présente « CATÉGORIES » puis « Explorer par catégorie » (l. 1843-1854).
- **Impact.** L’utilisateur fait défiler surtout des commandes avant de voir la collection. Le bouton de recommandation se met sur deux lignes et le titre change de disposition selon le nombre de résultats.
- **Proposition.** Employer « Films » et « Séries » comme titres, avec un total court placé à un endroit stable. Sur mobile, exposer « Trier » et « Filtres » avec un compte d’options actives et les critères dans un panneau. Conserver un seul accès visible au genre. Placer l’explication de la location dans la fiche près du geste correspondant. Laisser « En route » comme rangée secondaire compacte et garder l’accès à « Choisir un film » depuis l’en-tête.

## UI-04 — La série en attente affiche plusieurs indications concurrentes

**Important · Confiance élevée · Effort S**

- **Preuve.** La [fiche série](../captures/fiche-serie-bureau.png) affiche « Demande envoyée — pas encore disponible sur Jellyfin » dans un bouton désactivé. En dessous, « Lance une demande de téléchargement depuis le bouton principal » invite à utiliser ce bouton, alors que « Télécharger la saison » apparaît plus bas. Le bouton choisit `disabled: true` avec `mediaAction.disabled` (`SeriesDetailView.jsx:123-124`, 175-179), le conseil est générique pour un admin (l. 211-216) et l’action de saison suit son propre état (l. 273-278).
- **Impact.** Les libellés ne permettent pas de distinguer immédiatement l’état de la demande globale des actions encore possibles sur une saison. Trois emplacements se disputent le regard.
- **Proposition.** Afficher l’attente dans un statut non interactif sous le titre. Écrire un conseil selon l’état courant et identifier l’objet de chaque demande, série entière ou saison nommée. Employer le bouton principal uniquement lorsqu’une action est disponible.

## UI-05 — Les cartes diluent l’affiche et le titre sous plusieurs signaux

**Mineur · Confiance élevée · Effort M**

- **Preuve.** La grille 2:3 ajoute un dégradé et des étoiles dorées sur chaque affiche. `parseFloat(movie.rating) || 0` produit cinq étoiles vides pour un titre sans note (`BackstagePrototype.jsx:1910-1918`, 1941-1950). Le titre est limité à une ligne par `truncate`, puis succèdent l’auteur, l’année et un pied séparé avec le statut violet (l. 1953-1971). Les trois cartes de [Séries](../captures/series-bureau-sombre.png) affichent ainsi « À regarder » et cinq étoiles vides. « En route » distingue le suivi serveur des films (l. 960-962 et 1877-1896). La carte de la grille, où les séries restent ensemble, expose le statut personnel et l’éventuel badge de location (l. 1920-1937 et 1967-1970).
- **Impact.** Les titres longs sont moins faciles à distinguer et les étoiles vides attirent le même regard qu’une information renseignée. Côté Séries, « À regarder » renseigne sur le suivi personnel et laisse la disponibilité d’un titre particulier à vérifier dans la fiche ou en activant « Disponible maintenant ».
- **Proposition.** Préserver l’affiche 2:3, le cœur et l’identité serif des sections. Autoriser deux lignes de titre et garder année et auteur sur une ligne secondaire. Montrer la note personnelle si elle existe, dans les métadonnées compactes. Réserver les badges superposés aux états qui orientent une action, comme une location ou une indisponibilité. Appliquer le même modèle de carte aux deux collections.

## UI-06 — Les thèmes accentuent les défauts du rendu de secours

**Mineur · Confiance élevée · Effort S**

- **Preuve.** Dans les [Films en clair](../captures/films-bureau-clair.png), le texte de remplacement hérite d’une couleur sombre sur le fond `bg-slate-900`. Dans les [Films en sombre](../captures/films-bureau-sombre.png), il devient visible et duplique le titre, avec l’icône d’image cassée dans les deux cas. Les images de « En route » et de la grille rendent `alt={movie.title}` et n’ont aucun repli sur erreur (prototype l. 1885-1889 et 1910-1918). Le bandeau film bascule sur une affiche si l’URL du décor est absente, sans gérer l’échec de son chargement (l. 2044-2072). Côté commandes, le même violet `#635bff` sert pour les petits libellés dans les deux thèmes (l. 1848-1854, 1967-1970).
- **Impact.** Si une image échoue, les cartes restent reconnaissables grâce au titre sous l’affiche, mais le rendu est inégal entre les thèmes. Dans la grille sombre, les libellés violets de statut sont moins lisibles que les titres blancs.
- **Proposition.** Utiliser un repli local à proportions identiques dans les cartes et une surface sobre dans les bandeaux, avec une texture ou un pictogramme discret. Lorsque le titre est déjà associé au contrôle, donner un `alt` vide à l’image illustrative. Définir une teinte de texte d’accent par thème et conserver le violet de marque pour les actions mises en avant.

## UI-07 — Le bouton de chat recouvre le contenu sur mobile et reste au-dessus du voile de la fiche

**Mineur · Confiance élevée · Effort S**

- **Preuve.** Le bouton de chat est `fixed z-[60]` (`ChatDock.jsx:258-264`), au-dessus du `z-50` des fiches (`FilmDetailView.jsx:13`). Il mord sur « En route » dans [Films mobile](../captures/films-mobile-coloc.png) et sur la grille dans [Séries mobile](../captures/series-mobile-coloc.png). Il reste lumineux à droite dans les deux [fiches film](../captures/fiche-film-bureau.png) et [série](../captures/fiche-serie-bureau.png). Le gestionnaire de modales applique `inert` aux éléments hors dialogue (`useLayer.js:24-39`).
- **Impact.** En mobile, le bouton flottant couvre une partie des titres ou des affiches à droite. En fiche, il conserve une forte priorité visuelle pendant que le fond est mis à l’écart.
- **Proposition.** Sur petit écran, intégrer le chat au profil ou à l’en-tête. Sur ordinateur, le placer sous le voile de la fiche en donnant priorité visuelle et interactive au dialogue.
