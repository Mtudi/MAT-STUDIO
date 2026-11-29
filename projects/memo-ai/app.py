from __future__ import annotations
import os, sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from fastapi import FastAPI, HTTPException, Query, UploadFile, File
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from security import install_security

ROOT = Path(__file__).resolve().parent
DATA_DIR = Path(os.getenv("MEMO_DATA_DIR", ROOT / "data"))
DATA_DIR.mkdir(parents=True, exist_ok=True)
DEFAULT_DB = DATA_DIR / "memo.db"
app = FastAPI(title="MATUDI Memo AI", version="0.1.0", docs_url="/api/docs")
install_security(app)
app.mount("/static", StaticFiles(directory=ROOT / "static"), name="static")

def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")

def db_path() -> Path:
    return Path(os.getenv("MEMO_DB_PATH", str(DEFAULT_DB)))

@contextmanager
def connect():
    path = db_path()
    path.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(path)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    try:
        yield connection
        connection.commit()
    finally:
        connection.close()

def init_db() -> None:
    with connect() as db:
        db.executescript("""
        CREATE TABLE IF NOT EXISTS notes (
          id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, body TEXT NOT NULL DEFAULT '',
          category TEXT NOT NULL DEFAULT 'Personal', color TEXT NOT NULL DEFAULT 'default',
          pinned INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS tasks (
          id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, details TEXT NOT NULL DEFAULT '',
          category TEXT NOT NULL DEFAULT 'Personal', priority TEXT NOT NULL DEFAULT 'medium',
          due_at TEXT, done INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS reminders (
          id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, due_at TEXT NOT NULL,
          note_id INTEGER REFERENCES notes(id) ON DELETE SET NULL,
          done INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_notes_updated ON notes(updated_at DESC);
        CREATE INDEX IF NOT EXISTS idx_tasks_done ON tasks(done, due_at);
        CREATE INDEX IF NOT EXISTS idx_reminders_due ON reminders(done, due_at);
        """)

@app.on_event("startup")
def startup():
    init_db()

@app.get("/", include_in_schema=False)
def home():
    return FileResponse(ROOT / "static" / "index.html")

@app.get("/api/health")
def health():
    return {"status":"ok","app":"MATUDI Memo AI","version":app.version}

class NoteInput(BaseModel):
    title: str = Field(min_length=1, max_length=180)
    body: str = Field(default="", max_length=30000)
    category: str = Field(default="Personal", max_length=60)
    color: str = Field(default="default", max_length=20)
    pinned: bool = False

class TaskInput(BaseModel):
    title: str = Field(min_length=1, max_length=240)
    details: str = Field(default="", max_length=5000)
    category: str = Field(default="Personal", max_length=60)
    priority: str = Field(default="medium", pattern="^(low|medium|high)$")
    due_at: str | None = None

class ReminderInput(BaseModel):
    title: str = Field(min_length=1, max_length=240)
    due_at: str = Field(min_length=10, max_length=40)
    note_id: int | None = None

def as_dict(row: sqlite3.Row) -> dict[str, Any]:
    return dict(row)

@app.get("/api/overview")
def overview():
    with connect() as db:
        notes = db.execute("SELECT COUNT(*) FROM notes").fetchone()[0]
        open_tasks = db.execute("SELECT COUNT(*) FROM tasks WHERE done=0").fetchone()[0]
        completed = db.execute("SELECT COUNT(*) FROM tasks WHERE done=1").fetchone()[0]
        reminders = db.execute("SELECT COUNT(*) FROM reminders WHERE done=0").fetchone()[0]
        upcoming = db.execute("SELECT id,title,due_at FROM reminders WHERE done=0 ORDER BY due_at LIMIT 4").fetchall()
    return {"notes":notes,"open_tasks":open_tasks,"completed_tasks":completed,
            "open_reminders":reminders,"upcoming":[as_dict(r) for r in upcoming]}

@app.get("/api/notes")
def list_notes(search: str = Query(default="", max_length=200)):
    term = "%" + search.strip() + "%"
    with connect() as db:
        rows = db.execute("""SELECT * FROM notes WHERE title LIKE ? OR body LIKE ? OR category LIKE ?
          ORDER BY pinned DESC, updated_at DESC""",(term,term,term)).fetchall()
    return [as_dict(r) for r in rows]

@app.post("/api/notes", status_code=201)
def create_note(note: NoteInput):
    stamp = now_iso()
    with connect() as db:
        cur = db.execute("""INSERT INTO notes(title,body,category,color,pinned,created_at,updated_at)
          VALUES(?,?,?,?,?,?,?)""",(note.title.strip(),note.body,note.category.strip() or "Personal",
          note.color,int(note.pinned),stamp,stamp))
        row = db.execute("SELECT * FROM notes WHERE id=?",(cur.lastrowid,)).fetchone()
    return as_dict(row)

@app.patch("/api/notes/{note_id}")
def update_note(note_id: int, payload: dict[str,Any]):
    allowed = {"title","body","category","color","pinned"}
    changes = {k:v for k,v in payload.items() if k in allowed}
    if not changes: raise HTTPException(400,"No supported fields supplied")
    if "title" in changes and (not str(changes["title"]).strip() or len(str(changes["title"]))>180):
        raise HTTPException(422,"Title must contain 1–180 characters")
    if "body" in changes and len(str(changes["body"]))>30000: raise HTTPException(422,"Note is too long")
    changes["updated_at"] = now_iso()
    sql = ", ".join(k+"=?" for k in changes)
    with connect() as db:
        cur = db.execute("UPDATE notes SET "+sql+" WHERE id=?",list(changes.values())+[note_id])
        if cur.rowcount==0: raise HTTPException(404,"Note not found")
        row = db.execute("SELECT * FROM notes WHERE id=?",(note_id,)).fetchone()
    return as_dict(row)

@app.delete("/api/notes/{note_id}")
def delete_note(note_id: int):
    with connect() as db:
        cur=db.execute("DELETE FROM notes WHERE id=?",(note_id,))
        if cur.rowcount==0: raise HTTPException(404,"Note not found")
    return {"deleted":True}

@app.get("/api/tasks")
def list_tasks(show_done: bool=False):
    sql="SELECT * FROM tasks"
    if not show_done: sql+=" WHERE done=0"
    sql+=" ORDER BY done ASC, CASE priority WHEN 'high' THEN 0 WHEN 'medium' THEN 1 ELSE 2 END, due_at"
    with connect() as db: rows=db.execute(sql).fetchall()
    return [as_dict(r) for r in rows]

@app.post("/api/tasks",status_code=201)
def create_task(task:TaskInput):
    with connect() as db:
        cur=db.execute("""INSERT INTO tasks(title,details,category,priority,due_at,created_at)
          VALUES(?,?,?,?,?,?)""",(task.title.strip(),task.details,task.category,task.priority,task.due_at,now_iso()))
        row=db.execute("SELECT * FROM tasks WHERE id=?",(cur.lastrowid,)).fetchone()
    return as_dict(row)

@app.patch("/api/tasks/{task_id}")
def update_task(task_id:int,payload:dict[str,Any]):
    changes={k:v for k,v in payload.items() if k in {"title","details","category","priority","due_at","done"}}
    if not changes: raise HTTPException(400,"No supported fields supplied")
    if "priority" in changes and changes["priority"] not in {"low","medium","high"}: raise HTTPException(422,"Invalid priority")
    if "title" in changes and not str(changes["title"]).strip(): raise HTTPException(422,"Title is required")
    sql=", ".join(k+"=?" for k in changes)
    with connect() as db:
        cur=db.execute("UPDATE tasks SET "+sql+" WHERE id=?",list(changes.values())+[task_id])
        if cur.rowcount==0: raise HTTPException(404,"Task not found")
        row=db.execute("SELECT * FROM tasks WHERE id=?",(task_id,)).fetchone()
    return as_dict(row)

@app.delete("/api/tasks/{task_id}")
def delete_task(task_id:int):
    with connect() as db:
        cur=db.execute("DELETE FROM tasks WHERE id=?",(task_id,))
        if cur.rowcount==0: raise HTTPException(404,"Task not found")
    return {"deleted":True}

@app.get("/api/reminders")
def list_reminders(show_done:bool=False):
    sql="SELECT * FROM reminders"
    if not show_done: sql+=" WHERE done=0"
    sql+=" ORDER BY done ASC,due_at ASC"
    with connect() as db: rows=db.execute(sql).fetchall()
    return [as_dict(r) for r in rows]

@app.post("/api/reminders",status_code=201)
def create_reminder(reminder:ReminderInput):
    try: datetime.fromisoformat(reminder.due_at.replace("Z","+00:00"))
    except ValueError: raise HTTPException(422,"Reminder date/time must be ISO-8601")
    with connect() as db:
        cur=db.execute("INSERT INTO reminders(title,due_at,note_id,created_at) VALUES(?,?,?,?)",
          (reminder.title.strip(),reminder.due_at,reminder.note_id,now_iso()))
        row=db.execute("SELECT * FROM reminders WHERE id=?",(cur.lastrowid,)).fetchone()
    return as_dict(row)

@app.patch("/api/reminders/{reminder_id}")
def update_reminder(reminder_id:int,payload:dict[str,Any]):
    changes={k:v for k,v in payload.items() if k in {"title","due_at","done"}}
    if not changes: raise HTTPException(400,"No supported fields supplied")
    if "due_at" in changes:
        try: datetime.fromisoformat(str(changes["due_at"]).replace("Z","+00:00"))
        except ValueError: raise HTTPException(422,"Reminder date/time must be ISO-8601")
    sql=", ".join(k+"=?" for k in changes)
    with connect() as db:
        cur=db.execute("UPDATE reminders SET "+sql+" WHERE id=?",list(changes.values())+[reminder_id])
        if cur.rowcount==0: raise HTTPException(404,"Reminder not found")
        row=db.execute("SELECT * FROM reminders WHERE id=?",(reminder_id,)).fetchone()
    return as_dict(row)

@app.delete("/api/reminders/{reminder_id}")
def delete_reminder(reminder_id:int):
    with connect() as db:
        cur=db.execute("DELETE FROM reminders WHERE id=?",(reminder_id,))
        if cur.rowcount==0: raise HTTPException(404,"Reminder not found")
    return {"deleted":True}

@app.get("/api/export")
def export_data():
    with connect() as db:
        data={"format":"matudi-memo-export-v1","exported_at":now_iso(),
          "notes":[as_dict(r) for r in db.execute("SELECT * FROM notes ORDER BY id")],
          "tasks":[as_dict(r) for r in db.execute("SELECT * FROM tasks ORDER BY id")],
          "reminders":[as_dict(r) for r in db.execute("SELECT * FROM reminders ORDER BY id")]}
    return data

@app.post("/api/import/keep")
async def import_keep(file: UploadFile = File(...), preview: bool = Query(default=True)):
    from keep_import import parse_keep_takeout, KeepImportError
    if not file.filename or not file.filename.lower().endswith(".zip"):
        raise HTTPException(415, "ارفع ملف Google Takeout بصيغة ZIP.")
    raw = await file.read(100 * 1024 * 1024 + 1)
    await file.close()
    try:
        notes = parse_keep_takeout(raw)
    except KeepImportError as exc:
        raise HTTPException(422, str(exc))
    existing = set()
    with connect() as db:
        for row in db.execute("SELECT title,body FROM notes"):
            existing.add((row["title"].strip().casefold(), row["body"].strip()))
        fresh = []
        skipped = 0
        incoming = set()
        for note in notes:
            key = (note["title"].strip().casefold(), note["body"].strip())
            if key in existing or key in incoming:
                skipped += 1
                continue
            incoming.add(key)
            fresh.append(note)
        if not preview:
            stamp = now_iso()
            for note in fresh:
                db.execute("""INSERT INTO notes(title,body,category,pinned,created_at,updated_at)
                    VALUES(?,?,?,?,?,?)""", (
                    note["title"], note["body"], note["category"], int(note["pinned"]),
                    note["created_at"] or stamp, note["updated_at"] or stamp
                ))
    return {
        "preview": preview, "found": len(notes), "to_import": len(fresh),
        "duplicates_skipped": skipped, "imported": 0 if preview else len(fresh),
        "sample": [{"title": n["title"], "category": n["category"], "pinned": n["pinned"],
                    "body_preview": n["body"][:180]} for n in fresh[:8]]
    }

@app.post("/api/organize")
def organize(payload:dict[str,str]):
    from organizer import organize_text
    source=payload.get("text","")
    if not source.strip(): raise HTTPException(422,"Paste a note first")
    if len(source)>30000: raise HTTPException(413,"Text is too long")
    return organize_text(source)
