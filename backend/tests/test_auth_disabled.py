from app.core import config


def test_no_token_needed_when_auth_is_disabled(client, monkeypatch):
    assert client.get("/admin/users").status_code == 401

    monkeypatch.setattr(config, "AUTH_DISABLED", True)
    me = client.get("/auth/me")
    assert me.status_code == 200
    assert me.json()["role"] == "admin"
    assert client.get("/admin/users").status_code == 200
    assert client.get("/predictions").status_code == 200
    # the same built-in account is reused
    assert client.get("/auth/me").json()["id"] == me.json()["id"]
