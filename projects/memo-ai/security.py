from __future__ import annotations

import hmac
import os
import threading
import time
from collections import OrderedDict
from urllib.parse import urlsplit

from fastapi import FastAPI, Form, Request
from fastapi.responses import HTMLResponse, JSONResponse, RedirectResponse
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer

SESSION_COOKIE = "memo_session"
SESSION_MAX_AGE = 12 * 60 * 60
MAX_FAILURES = 5
LOCK_SECONDS = 15 * 60
_failures: OrderedDict[str, tuple[int, float]] = OrderedDict()
_lock = threading.Lock()


def _production() -> bool:
    return os.getenv("MEMO_ENV", "").lower() == "production"


def _serializer():
    secret = os.getenv("MEMO_SESSION_SECRET", "")
    if not secret:
        return None
    return URLSafeTimedSerializer(secret, salt="matudi-memo-session-v1")


def _authenticated(request: Request) -> bool:
    serializer = _serializer()
    token = request.cookies.get(SESSION_COOKIE)
    if serializer is None or not token:
        return False
    try:
        data = serializer.loads(token, max_age=SESSION_MAX_AGE)
        return data == {"role": "owner"}
    except (BadSignature, SignatureExpired, TypeError, ValueError):
        return False


def _same_origin(request: Request) -> bool:
    # Railway terminates TLS at its edge. Prefer the externally visible host
    # when the proxy supplies it, while retaining Host as the fallback.
    host = request.headers.get("x-forwarded-host") or request.headers.get("host")
    if not host:
        return False
    host = host.split(",", 1)[0].strip().casefold()
    origin = request.headers.get("origin")
    if origin:
        try:
            if urlsplit(origin).netloc.casefold() == host:
                return True
        except ValueError:
            pass

    # Some embedded Android browsers send an opaque/mismatched Origin for a
    # native form POST. Accept only a same-host Referer AND Fetch Metadata
    # explicitly marking the request same-origin; never trust Referer alone.
    referer = request.headers.get("referer")
    fetch_site = request.headers.get("sec-fetch-site", "").casefold()
    if referer and fetch_site == "same-origin":
        try:
            return urlsplit(referer).netloc.casefold() == host
        except ValueError:
            return False
    return False

def _client_key(request: Request) -> str:
    # Do not trust arbitrary X-Forwarded-For values supplied by clients.
    return request.client.host if request.client else "unknown"


def _is_locked(key: str) -> bool:
    now = time.monotonic()
    with _lock:
        record = _failures.get(key)
        if not record:
            return False
        count, blocked_until = record
        if blocked_until and now < blocked_until:
            return True
        if blocked_until and now >= blocked_until:
            _failures.pop(key, None)
        return False


def _record_failure(key: str) -> None:
    now = time.monotonic()
    with _lock:
        count, blocked_until = _failures.get(key, (0, 0.0))
        count += 1
        _failures[key] = (count, now + LOCK_SECONDS if count >= MAX_FAILURES else 0.0)
        _failures.move_to_end(key)
        while len(_failures) > 2048:
            _failures.popitem(last=False)


def _clear_failures(key: str) -> None:
    with _lock:
        _failures.pop(key, None)


def validate_private_config() -> None:
    if not _production():
        return
    password = os.getenv("MEMO_ACCESS_PASSWORD", "")
    secret = os.getenv("MEMO_SESSION_SECRET", "")
    if len(password) < 20 or len(secret) < 32:
        raise RuntimeError("Private preview requires strong MEMO_ACCESS_PASSWORD and MEMO_SESSION_SECRET environment variables.")
    from pathlib import Path
    import tempfile
    db_path = Path(os.getenv("MEMO_DB_PATH", "/data/memo.db"))
    db_path.parent.mkdir(parents=True, exist_ok=True)
    try:
        with tempfile.NamedTemporaryFile(prefix=".memo-write-check-", dir=db_path.parent, delete=True):
            pass
    except OSError as exc:
        raise RuntimeError("Configured memo database directory is not writable.") from exc


def install_security(app: FastAPI) -> None:
    @app.on_event("startup")
    def _check_private_config() -> None:
        validate_private_config()

    async def login_page(request: Request):
        if not _production():
            return RedirectResponse("/", status_code=303)
        if _authenticated(request):
            return RedirectResponse("/", status_code=303)
        return HTMLResponse("""<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>MATUDI Memo AI · دخول خاص</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#09090c;color:#f5f5f7;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;padding:24px}
main{width:min(100%,420px);padding:32px;border:1px solid #34343c;border-radius:24px;background:linear-gradient(145deg,#17171d,#101014);box-shadow:0 24px 80px #0008}
.mark{color:#ff354b;font-size:12px;font-weight:800;letter-spacing:2px}h1{font-size:27px;margin:12px 0 8px}p{color:#a6a6b0;line-height:1.7;margin:0 0 24px}
label{display:block;font-size:13px;margin-bottom:9px}input{width:100%;padding:15px;border-radius:12px;border:1px solid #41414a;background:#09090c;color:white;font-size:16px;outline:none}
input:focus{border-color:#ff354b;box-shadow:0 0 0 3px #ff354b22}button{width:100%;margin-top:16px;border:0;border-radius:12px;padding:15px;background:#f12d45;color:white;font-size:15px;font-weight:800;cursor:pointer}
small{display:block;color:#777783;margin-top:18px;text-align:center}
</style></head><body><main><div class="mark">MATUDI · PRIVATE WORKSPACE</div><h1>ملاحظاتك بمكان آمن.</h1><p>هذا الموقع خاص. أدخل كلمة المرور للوصول إلى مساحة MATUDI Memo AI.</p>
<form method="post" action="/api/login"><label for="password">كلمة المرور</label><input id="password" name="password" type="password" autocomplete="current-password" required autofocus><button type="submit">دخول آمن</button></form>
<small>جلسة خاصة ومشفّرة عبر HTTPS</small></main></body></html>""")

    async def login(request: Request, password: str = Form(...)):
        if not _production():
            return RedirectResponse("/", status_code=303)
        key = _client_key(request)
        # Login is intentionally excluded from the Origin gate: some embedded
        # Android browsers send an opaque Origin through Railway's proxy.
        # A cross-site form cannot authenticate without the owner's secret,
        # and rate limiting still applies. Authenticated state changes remain
        # protected by the strict same-origin middleware below.
        if _is_locked(key):
            return HTMLResponse("محاولات كثيرة. حاول بعد 15 دقيقة.", status_code=429)
        expected = os.getenv("MEMO_ACCESS_PASSWORD", "")
        if not expected or not hmac.compare_digest(password.encode("utf-8"), expected.encode("utf-8")):
            _record_failure(key)
            return HTMLResponse("كلمة المرور غير صحيحة. <a href='/login'>حاول مجدداً</a>.", status_code=401)
        _clear_failures(key)
        serializer = _serializer()
        if serializer is None:
            return HTMLResponse("إعدادات الدخول غير مكتملة.", status_code=503)
        response = RedirectResponse("/", status_code=303)
        response.set_cookie(
            SESSION_COOKIE, serializer.dumps({"role": "owner"}),
            max_age=SESSION_MAX_AGE, httponly=True, secure=True,
            samesite="strict", path="/",
        )
        return response

    async def logout(request: Request):
        response = RedirectResponse("/login", status_code=303)
        response.delete_cookie(SESSION_COOKIE, path="/", secure=_production(), httponly=True, samesite="strict")
        return response

    app.add_api_route("/login", login_page, methods=["GET"], include_in_schema=False)
    app.add_api_route("/api/login", login, methods=["POST"], include_in_schema=False)
    app.add_api_route("/api/logout", logout, methods=["POST"], include_in_schema=False)

    @app.middleware("http")
    async def private_guard(request: Request, call_next):
        path = request.url.path
        public_paths = {"/login", "/api/login", "/api/health"}
        if _production() and path not in public_paths:
            if not _authenticated(request):
                if path.startswith("/api/"):
                    return JSONResponse({"detail": "Authentication required"}, status_code=401)
                return RedirectResponse("/login", status_code=303)
        if (_production() and path != "/api/login"
                and request.method in {"POST", "PUT", "PATCH", "DELETE"}):
            if not _same_origin(request):
                return JSONResponse({"detail": "Origin check failed"}, status_code=403)
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
        response.headers["Cache-Control"] = "no-store"
        if _production():
            response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        return response
