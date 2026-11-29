import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from fastapi.testclient import TestClient

def make_client(tmp_path, monkeypatch):
    monkeypatch.setenv("MEMO_DB_PATH", str(tmp_path / "test.db"))
    from app import app, init_db
    init_db()
    return TestClient(app)

def test_health_and_note_crud(tmp_path, monkeypatch):
    client=make_client(tmp_path,monkeypatch)
    assert client.get("/api/health").json()["status"]=="ok"
    created=client.post("/api/notes",json={"title":"Study plan","body":"Read chapter 2","category":"Study"})
    assert created.status_code==201
    note_id=created.json()["id"]
    assert client.get("/api/notes?search=chapter").json()[0]["id"]==note_id
    assert client.patch("/api/notes/"+str(note_id),json={"pinned":True}).json()["pinned"]==1
    assert client.delete("/api/notes/"+str(note_id)).json()["deleted"] is True

def test_tasks_and_reminders(tmp_path, monkeypatch):
    client=make_client(tmp_path,monkeypatch)
    task=client.post("/api/tasks",json={"title":"Finish project","priority":"high"})
    assert task.status_code==201
    task_id=task.json()["id"]
    assert client.patch("/api/tasks/"+str(task_id),json={"done":True}).json()["done"]==1
    reminder=client.post("/api/reminders",json={"title":"Check appointment","due_at":"2030-01-01T09:00:00+00:00"})
    assert reminder.status_code==201
    assert client.get("/api/reminders").json()[0]["title"]=="Check appointment"

def test_organizer_stays_local():
    from organizer import organize_text
    result=organize_text("Google Scholar research\n- Read paper\nاطبع الملف")
    assert result["category"] in {"Study","Personal"}
    assert "- Read paper" in result["tasks"]
    assert result["privacy"]=="local"
