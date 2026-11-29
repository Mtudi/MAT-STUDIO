import { loadPyodide } from "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs";

let pyodidePromise;
let pyodideInstance;
let runtimeReady = false;
let pendingExecution = null;

async function getRuntime() {
  if (!pyodidePromise) {
    self.postMessage({ type: "loading" });
    pyodidePromise = loadPyodide();
  }
  pyodideInstance = await pyodidePromise;
  if (!runtimeReady) {
    runtimeReady = true;
    self.postMessage({ type: "ready" });
  }
  return pyodideInstance;
}

function prepareProject(pyodide, message) {
  const files = message.projectFiles && typeof message.projectFiles === "object" ? message.projectFiles : {};
  const names = Object.keys(files);
  if (!names.length || names.length > 30) throw new Error("A project must contain between 1 and 30 Python files.");
  const root = "/home/pyodide/workshop_project";
  pyodide.runPython(`import shutil\nshutil.rmtree(${JSON.stringify(root)}, ignore_errors=True)`);
  pyodide.FS.mkdirTree(root);
  for (const name of names) {
    const parts = name.split("/");
    const filename = parts.pop();
    if (parts.length > 3 || parts.some((part) => !/^[A-Za-z_][A-Za-z0-9_-]{0,39}$/.test(part)) ||
        !/^[A-Za-z_][A-Za-z0-9_]{0,39}\.py$/.test(filename)) {
      throw new Error("Invalid project path: " + name);
    }
    const content = String(files[name] ?? "");
    if (content.length > 50000) throw new Error("Each project file must be 50 KB or smaller.");
    const directory = parts.length ? root + "/" + parts.join("/") : root;
    pyodide.FS.mkdirTree(directory);
    pyodide.FS.writeFile(directory + "/" + filename, content);
  }
  const entry = Object.hasOwn(files, "main.py") ? "main.py" : names[0];
  const modules = names.map((name) => name.endsWith("/__init__.py") ? name.slice(0, -12).replaceAll("/", ".") : name.replace(/\.py$/, "").replaceAll("/", "."));
  pyodide.runPython(\`import os, sys, importlib
_project_root = ${JSON.stringify(root)}
os.chdir(_project_root)
if _project_root not in sys.path: sys.path.insert(0, _project_root)
importlib.invalidate_caches()
for _name in list(sys.modules):
    if any(_name == _module or _name.startswith(_module + ".") for _module in ${JSON.stringify(modules)}):
        sys.modules.pop(_name, None)\`);
  return pyodide.FS.readFile(root + "/" + entry, { encoding: "utf8" });
}
function buildProgram(message) {
  const source = String(message.code || "");
  return message.mode === "check" ? source + "\n\n# Workshop challenge checks\n" + String(message.check || "") : source;
}

function findInputPlan(pyodide, program) {
  pyodide.globals.set("__workshop_source", program);
  try {
    const json = pyodide.runPython(`
import ast
import json

tree = ast.parse(__workshop_source)
calls = sorted(
    (
        node for node in ast.walk(tree)
        if isinstance(node, ast.Call)
        and isinstance(node.func, ast.Name)
        and node.func.id == "input"
    ),
    key=lambda node: (node.lineno, node.col_offset),
)
json.dumps([
    {
        "prompt": (
            node.args[0].value
            if node.args
            and isinstance(node.args[0], ast.Constant)
            and isinstance(node.args[0].value, str)
            else f"Input {index + 1}"
        ),
        "line": node.lineno,
    }
    for index, node in enumerate(calls)
])
`);
    const plan = JSON.parse(json);
    if (plan.length > 20) throw new Error("This workshop currently supports up to 20 input() calls in one run.");
    return plan;
  } finally {
    pyodide.globals.delete("__workshop_source");
  }
}

async function executePython(pyodide, message, program, values) {
  pyodide.setStdout({ batched: (text) => self.postMessage({ type: "stdout", text }) });
  pyodide.setStderr({ batched: (text) => self.postMessage({ type: "stderr", text }) });
  pyodide.setStdin({ isatty: true, stdin: () => values.length ? values.shift() : null });
  pyodide.globals.set("show_html", (html) => self.postMessage({ type: "preview", html: String(html) }));
  pyodide.globals.set("clear_preview", () => self.postMessage({ type: "preview", html: "" }));
  self.postMessage({ type: "running", mode: message.mode });
  try {
    const result = await pyodide.runPythonAsync(program);
    if (result !== undefined && result !== null) {
      const rendered = String(result);
      if (rendered && rendered !== "None") self.postMessage({ type: "result", text: rendered });
      if (result && typeof result.destroy === "function") result.destroy();
    }
    if (message.mode === "check") {
      self.postMessage({ type: "challenge-passed", label: String(message.checkLabel || "Challenge passed.") });
    }
  } catch (error) {
    self.postMessage({ type: "python-error", text: error && error.message ? error.message : String(error) });
  } finally {
    pyodide.setStdin({ error: true });
    self.postMessage({ type: "complete" });
  }
}

self.postMessage({ type: "loading" });
self.onmessage = async (event) => {
  const message = event.data || {};
  if (message.type === "provide-inputs") {
    if (!pendingExecution) return;
    const pending = pendingExecution;
    pendingExecution = null;
    const values = Array.isArray(message.values)
      ? message.values.slice(0, 20).map((value) => String(value).slice(0, 2000))
      : [];
    await executePython(pending.pyodide, pending.message, pending.program, values);
    return;
  }
  if (message.type !== "run") return;
  pendingExecution = null;
  let pyodide;
  try {
    pyodide = await getRuntime();
  } catch (error) {
    self.postMessage({ type: "runtime-error", text: error && error.message ? error.message : String(error) });
    self.postMessage({ type: "complete" });
    return;
  }
  let program;
  try {
    program = message.projectMode ? prepareProject(pyodide, message) : buildProgram(message);
    const inputs = findInputPlan(pyodide, program);
    if (inputs.length) {
      pendingExecution = { pyodide, message, program };
      self.postMessage({ type: "input-plan", inputs });
      return;
    }
    await executePython(pyodide, message, program, []);
  } catch (error) {
    self.postMessage({ type: "python-error", text: error && error.message ? error.message : String(error) });
    self.postMessage({ type: "complete" });
  }
};
self.postMessage({ type: "worker-ready" });
