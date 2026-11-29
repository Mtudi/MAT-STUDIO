import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from fastapi.testclient import TestClient


def configure_private(monkeypatch, tmp_path):
    monkeypatch.setenv("MEMO_ENV", "production")
    monkeypatch.setenv("MEMO_ACCESS_PASSWORD", "a-long-test-password-that-is-not-real")
    monkeypatch.setenv("MEMO_SESSION_SECRET", "test-session-secret-with-more-than-thirty-two-characters")
    monkeypatch.setenv("MEMO_DB_PATH", str(tmp_path / "private.db"))
    from app import app
    return app


def test_private_routes_require_login(tmp_path, monkeypatch):
    app = configure_private(monkeypatch, tmp_path)
    with TestClient(app, base_url="https://testserver") as client:
        root = client.get("/", follow_redirects=False)
        assert root.status_code == 303
        assert root.headers["location"] == "/login"
        assert client.get("/api/notes").status_code == 401
        assert client.get("/api/docs").status_code == 401
        static_asset = client.get("/static/app.js", follow_redirects=False)
        assert static_asset.status_code == 303
        assert static_asset.headers["location"] == "/login"
        assert client.get("/api/health").status_code == 200
        assert client.get("/login").status_code == 200


def test_private_login_and_logout(tmp_path, monkeypatch):
    app = configure_private(monkeypatch, tmp_path)
    with TestClient(app, base_url="https://testserver") as client:
        failed = client.post("/api/login", data={"password": "wrong"},
                             headers={"origin": "https://testserver"}, follow_redirects=False)
        assert failed.status_code == 401
        success = client.post("/api/login",
                              data={"password": "a-long-test-password-that-is-not-real"},
                              headers={"origin": "https://testserver"}, follow_redirects=False)
        assert success.status_code == 303
        assert client.get("/api/notes").status_code == 200
        assert client.get("/").status_code == 200
        logged_out = client.post("/api/logout",
                                 headers={"origin": "https://testserver"}, follow_redirects=False)
        assert logged_out.status_code == 303
        assert client.get("/api/notes").status_code == 401


def test_private_origin_guard_and_expired_session(tmp_path, monkeypatch):
    app = configure_private(monkeypatch, tmp_path)
    with TestClient(app, base_url="https://testserver") as client:
        client.post("/api/login", data={"password": "a-long-test-password-that-is-not-real"},
                    headers={"origin": "https://testserver"}, follow_redirects=False)
        blocked = client.post("/api/tasks", json={"title": "Blocked without origin"})
        assert blocked.status_code == 403
        from security import SESSION_MAX_AGE
        import security
        monkeypatch.setattr(security, "SESSION_MAX_AGE", -1)
        assert client.get("/api/notes").status_code == 401


def test_private_login_allows_opaque_or_mismatched_origin_but_still_checks_password(tmp_path, monkeypatch):
    app = configure_private(monkeypatch, tmp_path)
    with TestClient(app, base_url="https://testserver") as client:
        response = client.post(
            "/api/login",
            data={"password": "wrong"},
            headers={"origin": "https://embedded-browser.example"},
            follow_redirects=False,
        )
        assert response.status_code == 401

def test_private_origin_guard_accepts_verified_same_origin_referer_fallback(tmp_path, monkeypatch):
    app = configure_private(monkeypatch, tmp_path)
    with TestClient(app, base_url="https://testserver") as client:
        response = client.post(
            "/api/login",
            data={"password": "a-long-test-password-that-is-not-real"},
            headers={
                "origin": "null",
                "referer": "https://testserver/login",
                "sec-fetch-site": "same-origin",
            },
            follow_redirects=False,
        )
        assert response.status_code == 303
