from scripts.configure_documentaries import configure


class FakeServer:
    """Radarr, Sonarr et Seerr réduits à ce que le script lit et crée."""

    def __init__(self):
        self.data = {
            ("radarr", "/api/v3/tag"): [],
            ("radarr", "/api/v3/autotagging"): [],
            ("sonarr", "/api/v3/tag"): [{"id": 4, "label": "autre"}],
            ("sonarr", "/api/v3/autotagging"): [],
            ("seerr", "/api/v1/settings/radarr"): [{"id": 0, "isDefault": True}],
            ("seerr", "/api/v1/settings/sonarr"): [{"id": 0, "isDefault": True}],
            ("seerr", "/api/v1/overrideRule"): [],
        }
        self.writes = []

    def __call__(self, service, method, path, body=None):
        if method == "GET":
            return list(self.data[(service, path)])
        self.writes.append((service, path))
        items = self.data[(service, path)]
        created = {**body, "id": 10 + len(items)}
        items.append(created)
        return created


def test_dry_run_lists_the_changes_without_writing():
    server = FakeServer()

    changes = configure(server, apply=False)

    assert len(changes) == 6
    assert server.writes == []


def test_apply_tags_documentaries_in_the_three_services():
    server = FakeServer()

    configure(server, apply=True)

    radarr_tag = server.data[("radarr", "/api/v3/tag")][-1]
    sonarr_tag = server.data[("sonarr", "/api/v3/tag")][-1]
    assert (radarr_tag["label"], sonarr_tag["label"]) == ("documentaire", "documentaire")
    auto = server.data[("sonarr", "/api/v3/autotagging")][0]
    assert auto["tags"] == [sonarr_tag["id"]]
    assert auto["specifications"][0]["fields"] == [{"name": "value", "value": ["Documentary"]}]
    rules = server.data[("seerr", "/api/v1/overrideRule")]
    assert [(rule["genre"], rule["tags"]) for rule in rules] == [
        ("99", str(radarr_tag["id"])), ("99", str(sonarr_tag["id"])),
    ]
    assert rules[0]["radarrServiceId"] == 0 and rules[1]["sonarrServiceId"] == 0


def test_second_run_has_nothing_to_do():
    server = FakeServer()
    configure(server, apply=True)
    server.writes.clear()

    assert configure(server, apply=True) == []
    assert server.writes == []
