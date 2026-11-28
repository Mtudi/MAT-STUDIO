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

function buildProgram(message) {
  const source = String(message.code || "");
  return message.mode === "check"
    ? source + "\n\n# Workshop challenge checks\n" + String(message.check || "")
    : source;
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
  const program = buildProgram(message);
  try {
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
