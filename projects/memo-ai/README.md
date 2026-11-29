# MATUDI Memo AI — Private Preview

Arabic-first, single-user notes, tasks and reminders workspace built with FastAPI, SQLite and vanilla JavaScript.

## Run locally

~~~bash
cd projects/memo-ai
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python -m uvicorn app:app --host 127.0.0.1 --port 8000
~~~

Open http://127.0.0.1:8000. Local development runs without the cloud login wall unless `MEMO_ENV=production`.

## Private Railway deployment

The production container is built from the repository-root Dockerfile. Configure these variables in Railway **secret variables** (never commit them):

- `MEMO_ENV=production`
- `MEMO_ACCESS_PASSWORD`: unique random password of at least 20 characters.
- `MEMO_SESSION_SECRET`: random signing secret of at least 32 characters.
- `MEMO_DB_PATH=/data/memo.db`

Attach a persistent Railway volume at `/data` before deploying. Keep one application replica because SQLite is used. The app fails closed at startup if production auth secrets are missing/weak or the database directory is not writable. Use HTTPS only.

The login wall protects all pages, static assets, APIs and API docs. Sessions are HttpOnly, Secure, SameSite=Strict, expire after 12 hours, and are signed server-side. Five failed attempts from one client address trigger a 15-minute lockout. State-changing requests require a same-origin Origin header. Health check at `/api/health` reveals only a minimal status.

## Features

- Notes CRUD, categories, pinning and search.
- Tasks with priorities and completion.
- Reminders and browser notifications while the app tab is open and permission is granted.
- JSON backup export.
- Google Keep Takeout ZIP import with preview, duplicate detection and bounded archive parsing.
- Local rule-based organizer; pasted text is not sent to an external AI provider.

## Privacy and limitations

- This is a private single-user preview, not a multi-user production service.
- Do not disable authentication or expose a deployment without the login wall.
- No direct Google Keep API, account connection or continuous sync. Import is a one-time Google Takeout ZIP workflow.
- SQLite persistence depends on the mounted volume and a single application replica.
- Browser notifications are not Android system alarms or guaranteed push notifications.
- The organizer is deterministic/rule-based, not an LLM.
- Do not upload private notes ZIPs to public places. Import only after confirming the private login and storage are working.

## Tests

~~~bash
pytest -q
~~~

