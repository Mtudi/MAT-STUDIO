from __future__ import annotations
import hashlib
import html
import io
import json
import re
import zipfile
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import PurePosixPath

MAX_UPLOAD = 100 * 1024 * 1024
MAX_ENTRIES = 5000
MAX_NOTE_BYTES = 5 * 1024 * 1024
MAX_TOTAL_UNCOMPRESSED = 250 * 1024 * 1024

class KeepImportError(ValueError):
    pass

class NoteHTMLParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.title_parts = []
        self.body_parts = []
        self.labels = []
        self.in_title = False
        self.in_body = False
        self.in_label = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in {"h1", "title"}:
            self.in_title = True
        if tag in {"div", "p", "span"} and attrs.get("class") and "label" in attrs.get("class", "").lower():
            self.in_label = True
        if tag in {"div", "p", "br", "li"} and self.in_title is False:
            self.body_parts.append("\n" if tag != "div" else "")
        if tag == "img":
            return

    def handle_endtag(self, tag):
        if tag in {"h1", "title"}:
            self.in_title = False
        if tag in {"div", "p", "span"} and self.in_label:
            self.in_label = False

    def handle_data(self, data):
        value = data.strip()
        if not value:
            return
        if self.in_title:
            self.title_parts.append(value)
        elif self.in_label:
            self.labels.append(value)
        else:
            self.body_parts.append(value)

def _clean(value):
    return re.sub(r"\s+", " ", html.unescape(str(value or ""))).strip()

def _timestamp(value):
    try:
        micros = int(value)
        return datetime.fromtimestamp(micros / 1_000_000, tz=timezone.utc).isoformat(timespec="seconds")
    except (TypeError, ValueError, OverflowError, OSError):
        return None

def _from_json(data):
    title = _clean(data.get("title"))
    body = str(data.get("textContent") or "")
    items = data.get("listContent") or []
    if items:
        lines = []
        for item in items:
            if isinstance(item, dict):
                marker = "[x]" if item.get("isChecked") else "[ ]"
                lines.append(marker + " " + _clean(item.get("text")))
        body = (body + "\n" if body else "") + "\n".join(x for x in lines if x.strip())
    if not title:
        title = next((x.strip() for x in body.splitlines() if x.strip()), "ملاحظة بدون عنوان")[:180]
    labels = data.get("labels") or []
    label_names = [_clean(x.get("name") if isinstance(x, dict) else x) for x in labels]
    category = next((x for x in label_names if x), "Personal")[:60]
    return {
        "title": title[:180], "body": body[:30000], "category": category,
        "pinned": bool(data.get("isPinned")),
        "created_at": _timestamp(data.get("createdTimestampUsec")) or _timestamp(data.get("userEditedTimestampUsec")),
        "updated_at": _timestamp(data.get("userEditedTimestampUsec")) or _timestamp(data.get("createdTimestampUsec")),
    }

def _from_html(raw):
    parser = NoteHTMLParser()
    parser.feed(raw.decode("utf-8-sig", errors="replace"))
    body = "\n".join(x.strip() for x in parser.body_parts if x.strip())[:30000]
    title = _clean(" ".join(parser.title_parts)) or next((x.strip() for x in body.splitlines() if x.strip()), "ملاحظة بدون عنوان")
    category = next((x for x in parser.labels if x.strip()), "Personal")
    return {"title": title[:180], "body": body, "category": category[:60], "pinned": False, "created_at": None, "updated_at": None}

def parse_keep_takeout(upload: bytes):
    if len(upload) > MAX_UPLOAD:
        raise KeepImportError("حجم الملف أكبر من 100MB.")
    try:
        archive = zipfile.ZipFile(io.BytesIO(upload))
    except (zipfile.BadZipFile, OSError):
        raise KeepImportError("الملف ليس Google Takeout ZIP صالحاً.")
    infos = archive.infolist()
    if len(infos) > MAX_ENTRIES:
        raise KeepImportError("الأرشيف يحتوي ملفات أكثر من الحد المسموح.")
    total = 0
    safe = []
    for info in infos:
        path = PurePosixPath(info.filename)
        if path.is_absolute() or ".." in path.parts or info.is_dir():
            continue
        if info.file_size > MAX_NOTE_BYTES:
            continue
        total += info.file_size
        if total > MAX_TOTAL_UNCOMPRESSED:
            raise KeepImportError("محتوى الأرشيف بعد فك الضغط كبير جداً.")
        if info.compress_size and info.file_size / info.compress_size > 250:
            raise KeepImportError("تم رفض ملف ذي نسبة ضغط غير طبيعية.")
        if path.suffix.lower() in {".json", ".html", ".htm"}:
            safe.append(info)
    if not safe:
        raise KeepImportError("لم أعثر على ملفات ملاحظات HTML أو JSON داخل الأرشيف.")
    json_files = [x for x in safe if PurePosixPath(x.filename).suffix.lower() == ".json"]
    html_files = [x for x in safe if PurePosixPath(x.filename).suffix.lower() in {".html", ".htm"}]
    parsed = []
    seen_keys = set()
    for info in json_files:
        try:
            data = json.loads(archive.read(info))
        except (UnicodeDecodeError, json.JSONDecodeError, OSError):
            continue
        if not isinstance(data, dict) or not any(k in data for k in ("textContent", "listContent", "title")):
            continue
        note = _from_json(data)
        parsed.append(note)
        seen_keys.add(str(PurePosixPath(info.filename).with_suffix("")).casefold())
    for info in html_files:
        key = str(PurePosixPath(info.filename).with_suffix("")).casefold()
        if key in seen_keys:
            continue
        try:
            note = _from_html(archive.read(info))
            parsed.append(note)
        except (UnicodeDecodeError, ValueError, OSError):
            continue
    archive.close()
    unique = []
    hashes = set()
    for note in parsed:
        fingerprint = hashlib.sha256((note["title"].strip().casefold() + "\0" + note["body"].strip()).encode("utf-8")).hexdigest()
        if fingerprint in hashes:
            continue
        hashes.add(fingerprint)
        note["fingerprint"] = fingerprint
        unique.append(note)
    if not unique:
        raise KeepImportError("لم أتمكن من قراءة أي ملاحظة صالحة من الأرشيف.")
    return unique
