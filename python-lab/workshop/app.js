import { basicSetup, EditorView } from "https://esm.sh/codemirror@6.0.1";
import { python } from "https://esm.sh/@codemirror/lang-python@6.2.1";
import { oneDark } from "https://esm.sh/@codemirror/theme-one-dark@6.1.2";
import { lessons } from "./lessons.js";

const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "mat-studio-python-workshop:v1";
const state = loadState();
let currentLesson = lessons.find((lesson) => lesson.id === state.lessonId) || lessons[0];
let editor;
let worker;
let runTimer;
let currentMode = "run";
let runInProgress = false;

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return {
      lessonId: saved.lessonId || "lesson-01",
      codeByLesson: saved.codeByLesson && typeof saved.codeByLesson === "object" ? saved.codeByLesson : {},
      completed: Array.isArray(saved.completed) ? saved.completed : [],
      projectFiles: saved.projectFiles && typeof saved.projectFiles === "object" ? saved.projectFiles : { "main.py": 'from helper import greet\n\ngreet("Python Workshop")\n', "helper.py": 'def greet(name):\n    print(f"Hello, {name}!")\n' },
      activeProjectFile: typeof saved.activeProjectFile === "string" ? saved.activeProjectFile : "main.py",
      projectMode: Boolean(saved.projectMode)
    };
  } catch {
    return { lessonId: "lesson-01", codeByLesson: {}, completed: [] };
  }
}

function persistState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    $("savedIndicator").title = "Saved on this device";
  } catch {
    $("savedIndicator").title = "Browser storage is unavailable";
  }
}

function activeCode() {
  return editor ? editor.state.doc.toString() : (state.codeByLesson[currentLesson.id] || currentLesson.starter);
}

function validProjectPath(path) {
  const parts = String(path).split("/");
  if (parts.length > 4 || parts.some((part) => !part || part === "." || part === "..")) return false;
  const file = parts.pop();
  return /^[A-Za-z_][A-Za-z0-9_]{0,39}\.py$/.test(file) &&
    parts.every((part) => /^[A-Za-z_][A-Za-z0-9_]{0,39}$/.test(part));
}
function projectFolders() {
  const folders = new Set();
  Object.keys(state.projectFiles).forEach((path) => {
    const parts = path.split("/");
    for (let i = 1; i < parts.length; i++) folders.add(parts.slice(0, i).join("/"));
  });
  return [...folders].sort();
}
function renderProjectFiles() {
  const list = $("projectFileList"); list.replaceChildren();
  projectFolders().forEach((folder) => {
    const row = document.createElement("div"); row.className = "project-folder-row";
    const label = document.createElement("span"); label.className = "project-folder-name"; label.textContent = "▸ " + folder + "/";
    const rename = document.createElement("button"); rename.type = "button"; rename.className = "project-mini-action"; rename.textContent = "Rename";
    rename.setAttribute("aria-label", "Rename folder " + folder); rename.addEventListener("click", () => renameProjectFolder(folder));
    const remove = document.createElement("button"); remove.type = "button"; remove.className = "project-mini-action danger"; remove.textContent = "Delete";
    remove.setAttribute("aria-label", "Delete folder " + folder); remove.addEventListener("click", () => deleteProjectFolder(folder));
    row.append(label, rename, remove); list.append(row);
  });
  Object.keys(state.projectFiles).sort().forEach((name) => {
    const row = document.createElement("div"); row.className = "project-file-row";
    const button = document.createElement("button"); button.type = "button";
    button.className = "project-file" + (name === state.activeProjectFile ? " active" : "");
    button.textContent = "Py  " + name; button.setAttribute("aria-current", name === state.activeProjectFile ? "page" : "false");
    button.addEventListener("click", () => {
      if (runInProgress || name === state.activeProjectFile) return;
      state.projectFiles[state.activeProjectFile] = activeCode(); activateProjectFile(name);
    });
    const rename = document.createElement("button"); rename.type = "button"; rename.className = "project-mini-action"; rename.textContent = "Rename";
    rename.setAttribute("aria-label", "Rename file " + name); rename.addEventListener("click", () => renameProjectFile(name));
    const remove = document.createElement("button"); remove.type = "button"; remove.className = "project-mini-action danger"; remove.textContent = "Delete";
    remove.setAttribute("aria-label", "Delete file " + name); remove.addEventListener("click", () => deleteProjectFile(name));
    row.append(button, rename, remove); list.append(row);
  });
  $("projectFilesPanel").hidden = !state.projectMode;
  $("lessonList").parentElement.hidden = state.projectMode;
  $("projectModeButton").setAttribute("aria-pressed", String(state.projectMode));
  $("projectModeButton").textContent = state.projectMode ? "← Lessons" : "Project Files";
  $("lessonHeadingWrap").hidden = state.projectMode; $("lessonContent").hidden = state.projectMode;
  $("resetCode").hidden = state.projectMode; $("checkChallenge").hidden = state.projectMode;
  $("fileName").textContent = state.projectMode ? state.activeProjectFile : currentLesson.fileName;
}
function activateProjectFile(name) {
  state.activeProjectFile = name;
  editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: state.projectFiles[name] || "" } });
  $("fileName").textContent = name; updateLineCount(activeCode()); renderProjectFiles(); persistState();
}
function renameProjectFile(oldPath) {
  if (runInProgress) return;
  if (oldPath === "main.py") { $("projectFileHint").textContent = "Keep main.py as the project entry point; rename other files instead."; return; }
  const next = window.prompt("New file path (use folder/name.py for folders):", oldPath);
  if (next === null) return;
  const name = next.trim();
  if (!validProjectPath(name)) { $("projectFileHint").textContent = "Invalid path. Use .py files and safe folder names."; return; }
  if (name !== oldPath && Object.hasOwn(state.projectFiles, name)) { $("projectFileHint").textContent = "That file already exists."; return; }
  state.projectFiles[state.activeProjectFile] = activeCode();
  state.projectFiles[name] = state.projectFiles[oldPath]; delete state.projectFiles[oldPath];
  activateProjectFile(state.activeProjectFile === oldPath ? name : state.activeProjectFile);
  $("projectFileHint").textContent = "File renamed.";
}
function deleteProjectFile(path) {
  if (runInProgress) return;
  if (path === "main.py") { $("projectFileHint").textContent = "Keep main.py as the project entry point. You can clear or replace its code."; return; }
  if (Object.keys(state.projectFiles).length <= 1) { $("projectFileHint").textContent = "A project must keep at least one Python file."; return; }
  if (!window.confirm("Delete " + path + "? This cannot be undone.")) return;
  state.projectFiles[state.activeProjectFile] = activeCode(); delete state.projectFiles[path];
  if (state.activeProjectFile === path) activateProjectFile(Object.hasOwn(state.projectFiles, "main.py") ? "main.py" : Object.keys(state.projectFiles).sort()[0]);
  else { renderProjectFiles(); persistState(); }
  $("projectFileHint").textContent = "File deleted.";
}
function renameProjectFolder(oldFolder) {
  if (runInProgress) return;
  const next = window.prompt("New folder path:", oldFolder);
  if (next === null) return;
  const name = next.trim();
  if (!name || name.split("/").length > 3 || name.split("/").some((part) => !/^[A-Za-z_][A-Za-z0-9_]{0,39}$/.test(part)) || name === oldFolder || name.startsWith(oldFolder + "/")) {
    $("projectFileHint").textContent = "Invalid folder name."; return;
  }
  const affected = Object.keys(state.projectFiles).filter((path) => path.startsWith(oldFolder + "/"));
  const mapping = affected.map((path) => [path, name + path.slice(oldFolder.length)]);
  if (mapping.some(([oldPath, newPath]) => Object.hasOwn(state.projectFiles, newPath) && !affected.includes(newPath))) {
    $("projectFileHint").textContent = "The destination already contains a file."; return;
  }
  state.projectFiles[state.activeProjectFile] = activeCode();
  const moved = mapping.map(([oldPath, newPath]) => [newPath, state.projectFiles[oldPath]]);
  affected.forEach((path) => delete state.projectFiles[path]); moved.forEach(([path, code]) => { state.projectFiles[path] = code; });
  const active = state.activeProjectFile.startsWith(oldFolder + "/") ? name + state.activeProjectFile.slice(oldFolder.length) : state.activeProjectFile;
  activateProjectFile(active); $("projectFileHint").textContent = "Folder renamed.";
}
function deleteProjectFolder(folder) {
  if (runInProgress) return;
  const affected = Object.keys(state.projectFiles).filter((path) => path.startsWith(folder + "/"));
  if (affected.length >= Object.keys(state.projectFiles).length) { $("projectFileHint").textContent = "A project must keep at least one Python file."; return; }
  if (!window.confirm("Delete folder " + folder + " and its " + affected.length + " file(s)? This cannot be undone.")) return;
  state.projectFiles[state.activeProjectFile] = activeCode(); affected.forEach((path) => delete state.projectFiles[path]);
  if (affected.includes(state.activeProjectFile)) activateProjectFile(Object.hasOwn(state.projectFiles, "main.py") ? "main.py" : Object.keys(state.projectFiles).sort()[0]);
  else { renderProjectFiles(); persistState(); }
  $("projectFileHint").textContent = "Folder and its files deleted.";
}
function addProjectFile() {
  const input = $("newProjectFilename"), name = input.value.trim();
  if (!validProjectPath(name)) { $("projectFileHint").textContent = "Use a Python path, e.g. tools.py or utils/tools.py."; return; }
  if (Object.hasOwn(state.projectFiles, name)) { $("projectFileHint").textContent = "That file already exists."; return; }
  if (Object.keys(state.projectFiles).length >= 30) { $("projectFileHint").textContent = "This project supports up to 30 files."; return; }
  state.projectFiles[state.activeProjectFile] = activeCode(); state.projectFiles[name] = "# " + name + "\n";
  activateProjectFile(name); input.value = ""; $("projectFileHint").textContent = "Created and saved locally.";
}
function addProjectFolder() {
  const input = $("newProjectFolder"), folder = input.value.trim();
  if (!folder || folder.split("/").length > 3 || folder.split("/").some((part) => !/^[A-Za-z_][A-Za-z0-9_]{0,39}$/.test(part))) {
    $("projectFileHint").textContent = "Use a folder name such as utils or package/helpers."; return;
  }
  if (Object.keys(state.projectFiles).length >= 30) { $("projectFileHint").textContent = "This project supports up to 30 files."; return; }
  const path = folder + "/__init__.py";
  if (Object.hasOwn(state.projectFiles, path)) { $("projectFileHint").textContent = "That folder already exists."; return; }
  state.projectFiles[state.activeProjectFile] = activeCode(); state.projectFiles[path] = '"""' + folder + ' package."""\n';
  activateProjectFile(path); input.value = ""; $("projectFileHint").textContent = "Folder created with __init__.py.";
}


const projectTemplates = {
  calculator: {
    label: "Calculator",
    description: "A command-line calculator using input(), conditions, and functions.",
    files: {
      "main.py": 'from calculator import calculate\n\nfirst = float(input("First number: "))\noperator = input("Operation (+, -, *, /): ")\nsecond = float(input("Second number: "))\n\ntry:\n    print("Result:", calculate(first, operator, second))\nexcept ValueError as error:\n    print("Error:", error)\n',
      "calculator.py": 'def calculate(first, operator, second):\n    if operator == "+":\n        return first + second\n    if operator == "-":\n        return first - second\n    if operator == "*":\n        return first * second\n    if operator == "/":\n        if second == 0:\n            raise ValueError("Cannot divide by zero.")\n        return first / second\n    raise ValueError("Unknown operation.")\n'
    }
  },
  todo: {
    label: "To-do List",
    description: "Manage a small task list with functions, loops, and conditions.",
    files: {
      "main.py": 'from tasks import add_task, show_tasks\n\ntasks = ["Learn Python", "Build a project"]\nadd_task(tasks, "Practice for 20 minutes")\nshow_tasks(tasks)\n',
      "tasks.py": 'def add_task(tasks, title):\n    if title.strip():\n        tasks.append(title.strip())\n\ndef show_tasks(tasks):\n    print("MY TASKS")\n    for number, task in enumerate(tasks, start=1):\n        print(f"{number}. {task}")\n    print(f"Total: {len(tasks)} task(s)")\n'
    }
  },
  quiz: {
    label: "Quiz Game",
    description: "Ask questions, check answers, and calculate a score.",
    files: {
      "main.py": 'from quiz import ask_question\n\nscore = 0\nscore += ask_question("Which keyword defines a function?", "def")\nscore += ask_question("What does len() return?", "length")\nscore += ask_question("Which type stores True or False?", "bool")\nprint(f"\\nFinal score: {score}/3")\n',
      "quiz.py": 'def ask_question(question, answer):\n    print("\\n" + question)\n    user_answer = input("Your answer: ").strip().lower()\n    if user_answer == answer:\n        print("Correct!")\n        return 1\n    print("Not quite. Answer:", answer)\n    return 0\n'
    }
  }
};
function loadProjectTemplate() {
  if (runInProgress) return;
  const key = $("projectTemplateSelect").value;
  const template = projectTemplates[key];
  if (!template) return;
  const hasWork = Object.keys(state.projectFiles).length > 0 &&
    (Object.keys(state.projectFiles).length !== 2 ||
     state.projectFiles["main.py"] !== projectTemplates.calculator.files["main.py"]);
  if (hasWork && !window.confirm("Load " + template.label + "? This replaces the current project files.")) return;
  state.projectFiles = structuredClone(template.files);
  state.activeProjectFile = "main.py";
  state.projectMode = true;
  editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: state.projectFiles["main.py"] } });
  renderProjectFiles();
  updateLineCount(activeCode());
  persistState();
  $("projectFileHint").textContent = template.label + " template loaded. " + template.description;
  setOutput(template.label + " project ready. Run main.py to try it.");
  switchTab("output");
}

function updateProgress() {
  const count = state.completed.length;
  $("progressText").textContent = count + " / " + lessons.length;
  $("progressBar").style.width = (count / lessons.length * 100) + "%";
  document.querySelectorAll(".lesson-item").forEach((button) => {
    button.disabled = runInProgress;
    const done = state.completed.includes(button.dataset.lessonId);
    button.classList.toggle("completed", done);
    button.querySelector(".lesson-number").textContent = done ? "✓" : lessons.find((lesson) => lesson.id === button.dataset.lessonId).number;
  });
}

function renderLessonList() {
  const list = $("lessonList");
  list.replaceChildren();
  lessons.forEach((lesson) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "lesson-item";
    button.dataset.lessonId = lesson.id;
    button.setAttribute("aria-current", lesson.id === currentLesson.id ? "step" : "false");
    const number = document.createElement("span");
    number.className = "lesson-number";
    number.textContent = state.completed.includes(lesson.id) ? "✓" : lesson.number;
    const copy = document.createElement("span");
    copy.className = "lesson-item-copy";
    const title = document.createElement("strong");
    title.textContent = lesson.title;
    const level = document.createElement("small");
    level.textContent = lesson.level;
    copy.append(title, level);
    button.append(number, copy);
    button.addEventListener("click", () => selectLesson(lesson.id));
    list.append(button);
  });
  updateProgress();
}

function setOutput(text, isError = false, append = false) {
  const output = $("outputText");
  if (append) output.textContent += text;
  else output.textContent = text;
  output.classList.toggle("error", isError);
}

function switchTab(tab) {
  const outputActive = tab === "output";
  $("outputTab").classList.toggle("active", outputActive);
  $("previewTab").classList.toggle("active", !outputActive);
  $("outputTab").setAttribute("aria-selected", String(outputActive));
  $("previewTab").setAttribute("aria-selected", String(!outputActive));
  $("outputPanel").hidden = !outputActive;
  $("previewPanel").hidden = outputActive;
}

function buildPreviewDocument(markup) {
  const policy = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data: blob:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; font-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">';
  const source = String(markup || "");
  if (/<head[^>]*>/i.test(source)) return source.replace(/<head[^>]*>/i, (head) => head + policy);
  if (/<html[^>]*>/i.test(source)) return source.replace(/<html[^>]*>/i, (html) => html + "<head>" + policy + "</head>");
  return "<!doctype html><html><head><meta charset=\"utf-8\">" + policy + "</head><body>" + source + "</body></html>";
}

function showPreview(markup) {
  const frame = $("appPreview");
  const empty = $("previewEmpty");
  if (!markup) {
    frame.hidden = true;
    empty.hidden = false;
    frame.srcdoc = "";
  } else {
    frame.srcdoc = buildPreviewDocument(markup);
    frame.hidden = false;
    empty.hidden = true;
  }
}

function renderInputForm(inputs) {
  const form = $("inputForm");
  const fields = $("inputFields");
  fields.replaceChildren();
  inputs.forEach((item, index) => {
    const label = document.createElement("label");
    label.className = "stdin-field";
    const caption = document.createElement("span");
    caption.textContent = item.prompt || "Input " + (index + 1);
    const input = document.createElement("input");
    input.type = "text";
    input.name = "python-input-" + index;
    input.autocomplete = "off";
    input.maxLength = 2000;
    input.setAttribute("aria-label", caption.textContent);
    label.append(caption, input);
    fields.append(label);
  });
  $("inputCount").textContent = inputs.length + (inputs.length === 1 ? " value" : " values");
  form.hidden = false;
  fields.querySelector("input")?.focus();
}

function submitInputValues(event) {
  event.preventDefault();
  if (!worker || !runInProgress) return;
  const values = [...$("inputFields").querySelectorAll("input")].map((input) => input.value);
  $("inputForm").hidden = true;
  worker.postMessage({ type: "provide-inputs", values });
  $("runtimeHint").textContent = "Your answers were sent to Python. The program is continuing.";
}

function setRuntimeStatus(label, status) {
  $("runtimeStatus").textContent = label;
  $("runtimeDot").className = "status-dot" + (status ? " " + status : "");
}

function setRunStatus(label, isRunning = false) {
  $("runStatus").textContent = label;
  $("runCode").disabled = isRunning;
  $("checkChallenge").disabled = isRunning;
  $("stopCode").disabled = !isRunning;
  $("resetCode").disabled = isRunning;
  document.querySelectorAll(".lesson-item").forEach((button) => { button.disabled = isRunning; });
  runInProgress = isRunning;
}

function createWorker() {
  if (worker) worker.terminate();
  worker = new Worker(new URL("./python-worker.js", import.meta.url), { type: "module" });
  worker.addEventListener("message", (event) => {
    const message = event.data || {};
    if (message.type === "loading") {
      setRuntimeStatus("Loading Python…", "");
      $("runtimeHint").textContent = "Downloading the Python WebAssembly runtime. The first load can take a little while.";
    } else if (message.type === "input-plan") {
      setOutput("Your Python program is waiting for input. Fill in the values below to continue.");
      renderInputForm(message.inputs || []);
      setRunStatus("INPUT REQUIRED", true);
      $("runtimeHint").textContent = "Enter each requested value, then choose Continue. Input is supplied to Python in the order shown.";
    } else if (message.type === "worker-ready") {
      setRuntimeStatus("Ready to run", "");
    } else if (message.type === "ready") {
      setRuntimeStatus("Python ready", "ready");
    } else if (message.type === "running") {
      $("inputForm").hidden = true;
      $("runStatus").textContent = "EXECUTING";
      clearTimeout(runTimer);
      runTimer = setTimeout(() => {
        if (!runInProgress) return;
        setOutput("Execution took too long. The Python worker was restarted.", true);
        setRunStatus("TIME LIMIT", false);
        createWorker();
      }, 15000);
    } else if (message.type === "stdout") {
      setOutput(message.text, false, true);
    } else if (message.type === "stderr") {
      setOutput(message.text, true, true);
    } else if (message.type === "result") {
      setOutput(message.text + "\n", false, true);
    } else if (message.type === "preview") {
      showPreview(message.html);
      if (message.html) switchTab("preview");
    } else if (message.type === "python-error" || message.type === "runtime-error") {
      setOutput(message.text || "Unknown Python error.", true, true);
      $("runtimeHint").textContent = message.type === "runtime-error" ? "The Python runtime could not start. Check your connection and reload." : "Read the traceback above, find the line mentioned, and fix the cause.";
      if (message.type === "runtime-error") {
        setRuntimeStatus("Runtime error", "error");
        setRunStatus("ERROR", false);
      }
    } else if (message.type === "challenge-passed") {
      if (!state.completed.includes(currentLesson.id)) state.completed.push(currentLesson.id);
      persistState();
      renderLessonList();
      setOutput("✓ " + message.label + "\n", false, true);
    } else if (message.type === "complete") {
      $("inputForm").hidden = true;
      clearTimeout(runTimer);
      if (runInProgress) setRunStatus("FINISHED", false);
    }
  });
  worker.addEventListener("error", (event) => {
    clearTimeout(runTimer);
    const details = event.error?.stack || event.error?.message || event.message || [event.filename, event.lineno, event.colno].filter(Boolean).join(": ") || "The browser could not load the Python worker module.";
    $("inputForm").hidden = true;
    setOutput("Worker error: " + details, true);
    setRuntimeStatus("Worker error", "error");
    setRunStatus("ERROR", false);
  });
}

function selectLesson(id) {
  const next = lessons.find((lesson) => lesson.id === id);
  if (!next || next.id === currentLesson.id) return;
  state.codeByLesson[currentLesson.id] = activeCode();
  currentLesson = next;
  state.lessonId = id;
  persistState();
  renderLesson();
}

function renderLesson() {
  $("lessonKicker").textContent = "LESSON " + currentLesson.number + " · " + currentLesson.level;
  $("lessonTitle").textContent = currentLesson.title;
  $("lessonDescription").textContent = currentLesson.description;
  $("conceptTitle").textContent = currentLesson.conceptTitle;
  $("conceptText").textContent = currentLesson.conceptText;
  $("challengeText").textContent = currentLesson.challenge;
  $("fileName").textContent = currentLesson.fileName;
  $("lessonTag").textContent = currentLesson.level;
  document.querySelectorAll(".lesson-item").forEach((button) => {
    const active = button.dataset.lessonId === currentLesson.id;
    button.classList.toggle("active", active);
    button.setAttribute("aria-current", active ? "step" : "false");
  });
  const code = state.codeByLesson[currentLesson.id] || currentLesson.starter;
  if (editor) editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: code } });
  $("inputForm").hidden = true;
  setOutput("Run your code to see the output here.");
  showPreview("");
  switchTab("output");
  updateLineCount(code);
  persistState();
}

function updateLineCount(code) {
  const count = (code.match(/\n/g) || []).length + 1;
  $("lineCount").textContent = count + (count === 1 ? " line" : " lines");
}

function runCode(mode) {
  if (runInProgress) return;
  currentMode = mode ? "check" : "run";
  setOutput("");
  $("inputForm").hidden = true;
  $("runtimeHint").textContent = "Execution happens in a browser worker. You can stop a long-running program.";
  showPreview("");
  switchTab("output");
  setRunStatus(mode ? "CHECKING" : "RUNNING", true);
  if (!worker) createWorker();
  worker.postMessage({
    type: "run",
    mode: currentMode,
    code: activeCode(),
    projectMode: state.projectMode,
    projectFiles: state.projectMode ? { ...state.projectFiles, [state.activeProjectFile]: activeCode() } : undefined,
    check: currentLesson.check,
    checkLabel: currentLesson.checkLabel
  });
}

function stopCode() {
  if (!runInProgress) return;
  clearTimeout(runTimer);
  $("inputForm").hidden = true;
  setOutput("Execution stopped. The Python session was reset.", true);
  setRunStatus("STOPPED", false);
  createWorker();
}

function initEditor() {
  editor = new EditorView({
    doc: state.codeByLesson[currentLesson.id] || currentLesson.starter,
    extensions: [
      basicSetup,
      python(),
      oneDark,
      EditorView.theme({
        "&": { backgroundColor: "#101217", color: "#f1f3f7" },
        ".cm-content": { caretColor: "#ff5267", padding: "14px 0" },
        ".cm-cursor": { borderLeftColor: "#ff5267" },
        ".cm-selectionBackground, ::selection": { backgroundColor: "#4a2630" },
        ".cm-activeLine": { backgroundColor: "rgba(255,255,255,.035)" }
      }),
      EditorView.updateListener.of((update) => {
        if (update.docChanged) {
          if (state.projectMode) state.projectFiles[state.activeProjectFile] = update.state.doc.toString();
          else state.codeByLesson[currentLesson.id] = update.state.doc.toString();
          persistState();
          updateLineCount(update.state.doc.toString());
        }
      })
    ],
    parent: $("editor")
  });
}

function init() {
  renderLessonList();
  initEditor();
  renderLesson();
  if (state.projectMode) {
    state.activeProjectFile = Object.hasOwn(state.projectFiles, state.activeProjectFile) ? state.activeProjectFile : "main.py";
    editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: state.projectFiles[state.activeProjectFile] || "" } });
    renderProjectFiles();
    updateLineCount(activeCode());
  }
  $("inputForm").addEventListener("submit", submitInputValues);
  $("projectModeButton").addEventListener("click", () => {
    if (runInProgress) return;
    if (state.projectMode) { state.projectFiles[state.activeProjectFile] = activeCode(); state.projectMode = false; renderProjectFiles(); renderLesson(); }
    else {
      state.codeByLesson[currentLesson.id] = activeCode(); state.projectMode = true;
      if (!state.projectFiles || !Object.keys(state.projectFiles).length) state.projectFiles = { "main.py": 'from helper import greet\n\ngreet("Python Workshop")\n', "helper.py": 'def greet(name):\n    print(f"Hello, {name}!")\n' };
      state.activeProjectFile = Object.hasOwn(state.projectFiles, state.activeProjectFile) ? state.activeProjectFile : "main.py";
      editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: state.projectFiles[state.activeProjectFile] } });
      renderProjectFiles(); updateLineCount(activeCode()); persistState();
    }
  });
  $("loadProjectTemplate").addEventListener("click", loadProjectTemplate);
  $("addProjectFile").addEventListener("click", addProjectFile);
  $("addProjectFolder").addEventListener("click", addProjectFolder);
  $("newProjectFolder").addEventListener("keydown", (event) => { if (event.key === "Enter") addProjectFolder(); });
  $("newProjectFilename").addEventListener("keydown", (event) => { if (event.key === "Enter") addProjectFile(); });
  $("runCode").addEventListener("click", () => runCode(false));
  $("checkChallenge").addEventListener("click", () => runCode(true));
  $("stopCode").addEventListener("click", stopCode);
  $("resetCode").addEventListener("click", () => {
    editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: currentLesson.starter } });
    state.codeByLesson[currentLesson.id] = currentLesson.starter;
    persistState();
    setOutput("Starter code restored.");
  });
  $("outputTab").addEventListener("click", () => switchTab("output"));
  $("previewTab").addEventListener("click", () => switchTab("preview"));
  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      runCode(false);
    }
  });
  createWorker();
}

init();