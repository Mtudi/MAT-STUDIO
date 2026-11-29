from __future__ import annotations

import os
import socket
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

import pytest

playwright = pytest.importorskip("playwright.sync_api")
from playwright.sync_api import sync_playwright

PROJECT = Path(__file__).resolve().parents[1]


def _free_port() -> int:
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return int(sock.getsockname()[1])


def _wait_for_server(url: str, process: subprocess.Popen) -> None:
    for _ in range(80):
        if process.poll() is not None:
            raise RuntimeError("Memo AI server exited before becoming ready")
        try:
            with urllib.request.urlopen(url, timeout=1) as response:
                if response.status == 200:
                    return
        except Exception:
            time.sleep(0.25)
    raise RuntimeError("Memo AI server did not become ready")


def _no_horizontal_overflow(page) -> None:
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")


def test_crimson_v2_mobile_and_desktop_workflows(tmp_path):
    port = _free_port()
    base = f"http://127.0.0.1:{port}"
    env = os.environ.copy()
    env.pop("MEMO_ENV", None)
    env["MEMO_DB_PATH"] = str(tmp_path / "memo-ui.db")
    process = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "app:app", "--host", "127.0.0.1", "--port", str(port)],
        cwd=PROJECT,
        env=env,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        _wait_for_server(base + "/api/health", process)
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            page = browser.new_page(viewport={"width": 390, "height": 844})
            page.goto(base, wait_until="domcontentloaded")
            page.wait_for_selector("#dashboardTasks")
            assert page.locator("#pageTitle").inner_text() == "الرئيسية"

            for width in (320, 360, 375, 390, 430):
                page.set_viewport_size({"width": width, "height": 844})
                _no_horizontal_overflow(page)

            page.locator(".mobile-nav [data-view='tasks']").click()
            page.locator("#newTaskBtn").click()
            page.locator("#taskTitle").fill("QA browser task")
            page.locator("#taskCategory").select_option("Study")
            page.locator("#taskForm button[type='submit']").click()
            page.locator("#tasksList").get_by_text("QA browser task").wait_for()

            page.locator("#mobileMoreNav").click()
            page.locator("#mobileMoreMenu [data-view='categories']").click()
            page.locator("#categoriesList").get_by_text("دراسة").wait_for()

            page.locator("#mobileMoreNav").click()
            page.locator("#mobileMoreMenu [data-view='reminders']").click()
            page.locator("#newReminderBtn").click()
            page.locator("#reminderTitle").fill("QA browser reminder")
            page.locator("#reminderDue").fill("2030-01-02T09:30")
            page.locator("#reminderForm button[type='submit']").click()
            page.get_by_text("QA browser reminder").wait_for()

            page.locator(".mobile-nav [data-view='notes']").click()
            page.locator("#newNoteBtn").click()
            page.locator("#noteTitle").fill("QA browser note")
            page.locator("#noteBody").fill("A unique search phrase for browser testing.")
            page.locator("#noteEditorForm button[type='submit']").click()
            page.wait_for_function("document.querySelector('#noteSaveStatus').textContent === 'محفوظ'")
            page.locator("#editorBackBtn").click()
            page.locator("#notesList").get_by_text("QA browser note").wait_for()

            page.locator("#searchBtn").click()
            page.locator("#globalSearch").fill("unique search phrase")
            page.locator(".search-result[data-search-kind='note']").wait_for()
            page.locator("#closeSearch").click()

            page.locator("#searchBtn").click()
            page.locator("#globalSearch").fill("QA browser task")
            page.locator(".search-result[data-search-kind='task']").click()
            page.locator("#taskTitle").fill("QA browser task edited")
            page.locator("#taskForm button[type='submit']").click()
            page.locator("#tasksList").get_by_text("QA browser task edited").wait_for()

            for view in ("tasks", "notes"):
                page.locator(".mobile-nav [data-view='" + view + "']").click()
                for width in (320, 360, 375, 390, 430):
                    page.set_viewport_size({"width": width, "height": 844})
                    _no_horizontal_overflow(page)
            page.locator("#mobileMoreNav").click()
            page.locator("#mobileMoreMenu [data-view='categories']").click()
            for width in (320, 360, 375, 390, 430):
                page.set_viewport_size({"width": width, "height": 844})
                _no_horizontal_overflow(page)
            page.locator("#mobileMoreNav").click()
            page.locator("#mobileMoreMenu [data-view='reminders']").click()
            for width in (320, 360, 375, 390, 430):
                page.set_viewport_size({"width": width, "height": 844})
                _no_horizontal_overflow(page)

            page.set_viewport_size({"width": 1440, "height": 900})
            page.reload(wait_until="domcontentloaded")
            page.wait_for_selector("#dashboardTasks")
            assert page.locator(".sidebar").is_visible()
            assert page.locator(".notes-layout").count() == 1
            _no_horizontal_overflow(page)
            browser.close()
    finally:
        process.terminate()
        try:
            process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            process.kill()
