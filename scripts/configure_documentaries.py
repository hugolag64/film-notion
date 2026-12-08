"""Étiquette les documentaires dans Radarr, Sonarr et Seerr.

Se lance sur le serveur, à blanc par défaut :
    ssh hugo@homeserver-1 'python3 -' < scripts/configure_documentaries.py
    ssh hugo@homeserver-1 'python3 - --apply' < scripts/configure_documentaries.py

Ne recrée pas ce qui existe et n'affiche aucune clé. Le client de téléchargement
« qBittorrent Documentaires » reste à créer à la main : il demande un mot de passe.
"""
import json
import sys
import urllib.request

ENV_FILE = "/srv/storage/apps/backstage-app/.env"
PORTS = {"radarr": 7878, "sonarr": 8989, "seerr": 5055}
TAG = "documentaire"
RULE_NAME = "Documentaires"
ARR_GENRE = "Documentary"
TMDB_GENRE_ID = "99"


def configure(call, apply=False):
    """Renvoie la liste des créations, faites si `apply`. `call(service, méthode, chemin, corps)`."""
    changes = []
    tag_ids = {}

    def create(service, path, body, label):
        changes.append(label)
        return call(service, "POST", path, body) if apply else None

    for service in ("radarr", "sonarr"):
        tag = next((item for item in call(service, "GET", "/api/v3/tag") if item["label"] == TAG), None)
        if tag is None:
            tag = create(service, "/api/v3/tag", {"label": TAG}, f"{service} : étiquette « {TAG} »")
        # En essai à blanc l'étiquette n'existe pas encore : son numéro reste inconnu.
        tag_ids[service] = tag["id"] if tag else 0

        rules = call(service, "GET", "/api/v3/autotagging")
        if not any(rule["name"] == RULE_NAME for rule in rules):
            create(service, "/api/v3/autotagging", {
                "name": RULE_NAME,
                "removeTagsAutomatically": False,
                "tags": [tag_ids[service]],
                "specifications": [{
                    "name": "Genre", "implementation": "GenreSpecification", "negate": False,
                    "required": True, "fields": [{"name": "value", "value": [ARR_GENRE]}],
                }],
            }, f"{service} : étiquetage automatique du genre {ARR_GENRE}")

    existing = call("seerr", "GET", "/api/v1/overrideRule")
    for service in ("radarr", "sonarr"):
        field = f"{service}ServiceId"
        for server in call("seerr", "GET", f"/api/v1/settings/{service}"):
            if any(rule.get("genre") == TMDB_GENRE_ID and rule.get(field) == server["id"] for rule in existing):
                continue
            create("seerr", "/api/v1/overrideRule", {
                "genre": TMDB_GENRE_ID, "tags": str(tag_ids[service]), field: server["id"],
            }, f"seerr : règle documentaire pour {service} (serveur {server['id']})")
    return changes


def http_call(env_file=ENV_FILE):
    env = {}
    with open(env_file, encoding="utf-8") as handle:
        for line in handle:
            key, separator, value = line.strip().partition("=")
            if separator and not key.startswith("#"):
                env[key] = value.strip().strip('"').strip("'")

    def call(service, method, path, body=None):
        prefix = service.upper()
        base = (env.get(f"{prefix}_URL") or f"http://127.0.0.1:{PORTS[service]}")
        base = base.replace("host.docker.internal", "127.0.0.1").rstrip("/")
        request = urllib.request.Request(
            base + path, method=method,
            data=None if body is None else json.dumps(body).encode(),
            headers={"X-Api-Key": env.get(f"{prefix}_API_KEY", ""), "Content-Type": "application/json"},
        )
        with urllib.request.urlopen(request, timeout=20) as response:
            return json.load(response)

    return call


if __name__ == "__main__":
    apply = "--apply" in sys.argv[1:]
    changes = configure(http_call(), apply=apply)
    if not changes:
        print("Rien à faire.")
    else:
        print("Créé :" if apply else "Serait créé (relancer avec --apply) :")
        for change in changes:
            print(" -", change)
