import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

test("workshop has a real editor, run controls, output and preview", async () => {
  const html = await read("index.html");
  for (const id of ["editor", "runCode", "checkChallenge", "stopCode", "outputText", "appPreview", "inputForm", "inputFields"]) {
    assert.match(html, new RegExp('id="' + id + '"'));
  }
  assert.match(html, /sandbox="allow-scripts"/);
  assert.match(html, /type="module"/);
});

test("Python execution is delegated to a Pyodide module worker", async () => {
  const app = await read("app.js");
  const worker = await read("python-worker.js");
  assert.match(app, /new Worker\(new URL\("\.\/python-worker\.js", import\.meta\.url\), \{ type: "module" \}\)/);
  assert.match(worker, /loadPyodide/);
  assert.match(worker, /runPythonAsync/);
  assert.match(worker, /setStdout/);
  assert.match(worker, /setStderr/);
  assert.match(worker, /setStdin/);
  assert.match(worker, /provide-inputs/);
});

test("progress is persisted locally and preview is sandboxed", async () => {
  const app = await read("app.js");
  const html = await read("index.html");
  assert.match(app, /localStorage\.setItem/);
  assert.match(app, /localStorage\.getItem/);
  assert.match(app, /frame\.srcdoc = buildPreviewDocument/);
  assert.match(html, /sandbox="allow-scripts"/);
});

test("lessons include runnable starter code and assertion checks", async () => {
  const lessons = await read("lessons.js");
  assert.equal((lessons.match(/id: "lesson-/g) || []).length, 4);
  assert.equal((lessons.match(/check: '/g) || []).length, 4);
  assert.match(lessons, /assert /);
});