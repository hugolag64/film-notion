# Onglet Documentaires

## Pourquoi

Avoir un endroit où aller quand on a envie d'un documentaire, qu'il se regarde en une fois ou en série.

## Buts, non-buts

- Un onglet Documentaires dans Backstage, avec les mêmes affiches, fiches, demandes et lecture que Films.
- Les documentaires étiquetés dans Radarr, Sonarr et Seerr, et rangés dans la catégorie `Documentaires` de qBittorrent.
- Non-buts : nouveaux dossiers, nouvelle bibliothèque Jellyfin, nouveau type de média en base.
- Échec si : un fichier est déplacé, un suivi de lecture est perdu, ou un film ou une série ordinaire change de comportement.

## Approches

| | Contenu | Limite |
|---|---|---|
| A. Onglet seul | tri d'après le genre | rien n'est étiqueté |
| **B. Onglet et étiquettes (choisie)** | A + étiquette et catégorie | mêlés au reste dans l'application Jellyfin |
| C. Séparation complète | B + dossiers et bibliothèque Jellyfin | conteneur à modifier, fichiers à déplacer, suivi de lecture à risque |

B donne l'onglet et les étiquettes sans déplacer de fichier.

## Définition

Un documentaire est un `Film` ou une `Série` dont `categories` contient `Documentaire` (genre TMDB 99, en français). Le type en base ne change pas.

## Backstage

- Onglet « Documentaires » après « Séries », en haut et dans la barre du bas sur mobile.
- Filtre `Tout / En une fois / Séries`. Chaque carte ouvre la fiche film ou la fiche série existante, et le retour revient à Documentaires.
- Les documentaires disparaissent des grilles Films et Séries, ainsi que de leurs filtres et de leur recherche.
- La rangée « En route » fonctionne aussi dans cet onglet.
- Ajout : la fenêtre actuelle, avec un choix `En une fois / Série`, et des résultats limités au genre Documentaire. `/api/tmdb/search` et `/api/tmdb/search/tv` doivent pour cela renvoyer `genre_ids`.
- Droits inchangés : un non-administrateur peut louer un documentaire en une fois, pas une série.

Aucun changement dans les demandes envoyées à Seerr, Radarr et Sonarr.

## Réglages du serveur

Versions constatées le 2026-12-08 : Radarr 7.0.3, Sonarr 4.0.20, Seerr 3.5.2.

1. **Radarr et Sonarr, étiquetage automatique** : genre `Documentary` → étiquette `documentaire`. Cela couvre les ajouts venus de Backstage, de Seerr ou faits à la main.
2. **qBittorrent** : catégorie `Documentaires`.
3. **Radarr et Sonarr, second client de téléchargement** qBittorrent, catégorie `Documentaires`, réservé à l'étiquette `documentaire`. Le mot de passe qBittorrent est à saisir par l'utilisateur.
4. **Seerr, règle de remplacement** (une pour Radarr, une pour Sonarr) : genre Documentaire → étiquette `documentaire`. Elle fait doublon avec le point 1, et rend l'étiquette posée dès la demande.
5. **Les 3 documentaires déjà présents** : appliquer l'étiquette. Changer la catégorie de leurs torrents seulement si qBittorrent ne déplace pas les fichiers (gestion automatique des torrents désactivée).

## Contrôles

- Tests du tri : un documentaire n'apparaît que dans Documentaires, film ou série.
- Vérification de l'onglet dans le bac à sable, ordinateur et mobile.
- Un vrai ajout après réglage : l'étiquette est là **avant** le téléchargement et le torrent arrive dans `Documentaires`. C'est le point à prouver, pour un film et pour un épisode.

## Choix faits sans toi

- Accueil, Journal, Listes et recommandations ne changent pas.
- Concerts filmés et making-of classés Documentaire par TMDB vont dans l'onglet.
- Sonarr tire ses genres d'une autre base que TMDB : une série peut, rarement, être dans l'onglet sans être étiquetée, ou l'inverse. Correction à la main.

## Laissé à la réalisation

Icône de l'onglet, textes des états vides, découpage du code.
