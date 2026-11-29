# MATUDI Memo AI — v0.1

A private-by-default, local-first notes, tasks and reminders workspace built with Python (FastAPI), SQLite and vanilla JavaScript.

## Run locally

~~~bash
cd projects/memo-ai
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python -m uvicorn app:app --host 127.0.0.1 --port 8000
~~~

Open http://127.0.0.1:8000. Data is stored in data/memo.db. Set MEMO_DB_PATH to move the SQLite database.

## Included

- Arabic-first responsive dashboard for notes, tasks and reminders.
- SQLite persistence, search, categories, pinning, task priorities and completion.
- JSON backup export.\n- Google Keep Takeout ZIP import with a review preview, duplicate detection, and safe bounded archive parsing.
- Browser notifications for due reminders while the app tab is open and notification permission is granted.
- Local heuristic organizer endpoint; pasted content is not sent to an external AI provider.
- API documentation at /api/docs.

## Important limits

- This version is a local single-user app. Do not expose it to the public internet: authentication, authorization and encrypted remote storage are not implemented.
- Browser notifications are not push notifications. The app must be open; notifications are not guaranteed if the browser or device suspends it.
- Google Keep does not provide a generally available public API for direct two-way sync. This release supports manual capture and JSON backup; Keep import/export needs a separate implementation.
- The organizer is rule-based, not a large language model. Real AI requires an explicitly configured provider and secure server-side credentials.
- No reminder has been scheduled in the Android operating system itself.

## Tests

~~~bash
pytest -q
~~~

## Next milestones

1. Import Google Keep Takeout HTML/JSON with preview and duplicate detection.
2. Optional encrypted sync backend and account authentication.
3. Reliable scheduled notifications using a worker and push provider after choosing hosting and credentials.
4. AI provider adapter for semantic summaries, classification and natural-language task extraction.
\n## Import Google Keep notes\n\n1. Open Google Takeout and select Google Keep only.\n2. Export and download the ZIP archive.\n3. In MATUDI Memo AI, open Notes and choose **استيراد Google Keep**.\n4. Select the Takeout ZIP, review the preview and duplicate count, then confirm.\n\nImport reads JSON and HTML note exports without extracting archive paths to disk. Existing notes are not overwritten; matching title/body notes are skipped. Checklist entries are retained as text. Import does not connect to your Google account or perform ongoing sync.\n