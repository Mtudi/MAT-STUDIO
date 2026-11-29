# MAT-STUDIO Python Workshop — MVP

A static, browser-first Python learning workspace. No application server or paid execution service is required.

## Open locally

Serve this folder over HTTP (ES modules and Web Workers do not work reliably from a `file://` URL):

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/python-lab/workshop/` from the repository root, or serve this folder and open its root.

The app loads CodeMirror 6 from esm.sh and Pyodide from jsDelivr on first use. An internet connection is required for those CDN assets and the Python runtime. After browser caching, some assets may remain available offline, but offline operation is not guaranteed.

## MVP features

- CodeMirror 6 editor with Python syntax highlighting and keyboard shortcuts.
- Real Python execution through Pyodide (CPython compiled to WebAssembly).
- Dedicated module Web Worker so normal Python execution does not block the UI.
- Captured stdout, stderr, final expression result, and Python tracebacks.
- Four starter lessons with runnable code and assertion-based challenge checks, including a dedicated `input()` lesson.
- Browser input form for straightforward scripts: direct `input()` calls are detected before execution, values are collected, then supplied through Pyodide stdin.
- Multi-file project mode with nested package folders, file/folder create-rename-delete controls, persistent files, and Python imports through the Pyodide virtual filesystem.\n- Three overwrite-confirmed starter templates: a modular calculator, a to-do list, and a quiz game. Templates are real multi-file Python projects and can be edited after loading.
- Local progress and per-lesson code persistence using localStorage.
- Isolated HTML preview through `show_html(markup)` in Python. Preview iframe has a sandbox and restrictive CSP.
- Stop button terminates and recreates the worker if code runs too long.

## Architecture

```text
Browser UI
  ├─ CodeMirror 6 editor
  ├─ Lesson navigation + localStorage progress
  ├─ Output / traceback panel
  └─ Sandboxed iframe preview
         ▲
         │ postMessage
         ▼
Module Web Worker
  └─ Pyodide 314.0.8 / Python 3.14 WebAssembly
```

## Why this stack?

- **Pyodide** provides actual Python execution in the browser without a Python server. It is appropriate for beginner exercises and many pure-Python/scientific packages.
- **Web Worker** keeps synchronous Python work off the UI thread and can be terminated to stop a stuck run.
- **CodeMirror 6** is a real extensible editor with Python language support and a smaller, more modular footprint than Monaco. It avoids Monaco's deprecated AMD loading path and does not require introducing a build pipeline for this MVP.
- **JupyterLite** is a strong option for notebook-first learning and includes a fuller JupyterLab experience, but that is more UI and operational surface than this focused workshop needs today.
- **A server-backed CPython sandbox** is the future path for full OS access, broad package compatibility, and multi-file projects. It requires isolated ephemeral execution, quotas, resource limits, egress controls, and ongoing hosting; it is intentionally not part of this free static MVP.

## Current limits

- Input is collected in a pre-run form rather than a live terminal. The current static analysis supports straightforward, sequential direct calls to the built-in `input()`; calls inside loops, branches, or functions may request values that are not reached or cannot handle an unknown number of repetitions.
- Pyodide is not identical to a native server Python environment. Packages must have compatible WebAssembly wheels; threading, multiprocessing, sockets, and some OS integrations are limited or unavailable.
- The Worker improves responsiveness but is **not a hardened security boundary**. Browser-executed code can still use available web APIs/network capabilities. Do not use this setup to execute hostile multi-tenant code or place secrets in the page.
- The HTML preview is sandboxed from the parent page and has a restrictive CSP, but it is a display feature, not a substitute for a security-reviewed hosting sandbox.
- Project mode supports up to 30 `.py` files (each up to 50 KB), with up to three nested folder levels and `main.py` as the entry point when present. Folders are represented by an `__init__.py` file. File and folder rename/delete actions are available with confirmation before deletion. Package installation UI and live input calls from imported modules are not supported.
- Project files are stored in this browser's localStorage; there is no cloud account sync or backend execution.
- CDN access is required for first load. This MVP has not been published publicly.

## Manual verification checklist

1. Open the workshop through an HTTP server in a current Chromium/Firefox browser.
2. Wait for the Python runtime to become ready.
3. Run `print("MAT-STUDIO works")` and confirm the output.
4. Run `print(1 / 0)` and confirm a Python traceback is shown.
5. Run a program using `input("Your name? ")`, enter a value in the browser input form, and confirm Python receives it. Test two sequential inputs and numeric conversion.
6. Click **Check challenge** on each lesson and confirm progress changes only after its assertions pass.
7. Run code that calls `show_html('<h1>Hello preview</h1>')` and confirm the preview appears in the isolated iframe.
8. Reload and confirm code and lesson progress are restored.
9. Run an infinite loop, press **Stop**, and confirm the UI remains responsive and a fresh worker can run code.
10. Switch to **Project Files**, run the starter `main.py`, create `extra.py`, import a function from it, and reload to confirm the files persist.\n11. Create a folder, add a module inside it, import it as a package, rename the folder, and delete it after confirming the prompt.\n12. Load the Calculator template, enter two numbers and an operator, and confirm the result. Then load and run the To-do List and Quiz Game templates.

These are manual checks to perform; do not interpret this checklist as evidence that they have already passed.