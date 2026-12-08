# Piste éditoriale · Films et Séries

## Explorer le catalogue depuis une fiche

**Potentiel.** Une fiche consultée devient un point de départ pour découvrir un autre titre du catalogue. Ce parcours donne un rôle aux métadonnées et garde les affiches au premier plan sur Films et Séries.

**Geste.** Dans la fiche, choisir un genre dans la ligne de métadonnées ouvre la grille de la même collection, avec le genre appliqué et visible. Un film classé « Comédie » ouvre Films avec la puce « Comédie × ». Le nom du réalisateur ou du créateur peut servir de second point d’entrée quand la collection compte au moins un autre titre portant ce crédit. L’ouverture et l’effacement du filtre suivent les gestes de la grille existante.

**Preuves.** Le film affiche son réalisateur et ses genres (`proto-ui/src/BackstagePrototype.jsx:2115`, `:2430-2446`). La série présente ses genres et sa création dans ses métadonnées (`proto-ui/src/components/SeriesDetailView.jsx:77-84`, `:336-342`). Les deux critères alimentent déjà la même grille (`proto-ui/src/library.js:105-114`, `proto-ui/src/BackstagePrototype.jsx:946-959`, `:1846`). L’Accueil propose la reprise, la sélection guidée et les recommandations personnalisées (`proto-ui/src/components/DashboardHome.jsx:213-216`, `:227-240`). L’exploration depuis une fiche exploite le filtre local du catalogue.

**Effort M.** Réutiliser les critères de la barre compacte prévue au lot 2. À la fermeture de la fiche, rendre le focus au filtre appliqué si la carte d’origine a disparu ou si la fiche a été ouverte depuis l’Accueil ou un lien partagé. Le dialogue remet aujourd’hui le focus sur l’élément d’origine (`proto-ui/src/useLayer.js:108-133`).

**Limite.** Activer le geste seulement si le catalogue comporte au moins un autre résultat. Le filtre de crédit compare actuellement la chaîne exacte (`proto-ui/src/library.js:111`). Un crédit inconnu ou une combinaison de créateurs qui ne correspond qu’à un titre reste en texte simple.
