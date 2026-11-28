import { loadPyodide } from "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs";

let pyodidePromise;
let pyodideInstance;
let runtimeReady = false;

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

self.postMessage({ type: "loading" });

self.onmessage = async (event) => {
  const message = event.data || {};
  if (message.type !== "run") return;

  try {
    const pyodide = await getRuntime();
    pyodide.setStdout({ batched: (text) => self.postMessage({ type: "stdout", text }) });
    pyodide.setStderr({ batched: (text) => self.postMessage({ type: "stderr", text }) });
    pyodide.globals.set("show_html", (html) => {
      self.postMessage({ type: "preview", html: String(html) });
    });
    pyodide.globals.set("clear_preview", () => {
      self.postMessage({ type: "preview", html: "" });
    });

    self.postMessage({ type: "running", mode: message.mode });
    const source = String(message.code || "");
    const program = message.mode === "check"
      ? source + "\n\n# Workshop challenge checks\n" + String(message.check || "")
      : source;

    try {
      const result = await pyodide.runPythonAsync(program);
      if (result !== undefined && result !== null) {
        const rendered = String(result);
        if (rendered && rendered !== "None") {
          self.postMessage({ type: "result", text: rendered });
        }
        if (result && typeof result.destroy === "function") result.destroy();
      }
      if (message.mode === "check") {
        self.postMessage({ type: "challenge-passed", label: String(message.checkLabel || "Challenge passed.") });
      }
    } catch (error) {
      self.postMessage({
        type: "python-error",
        text: error && error.message ? error.message : String(error)
      });
    }
    self.postMessage({ type: "complete" });
  } catch (error) {
    self.postMessage({
      type: "runtime-error",
      text: error && error.message ? error.message : String(error)
    });
    self.postMessage({ type: "complete" });
  }
};

self.postMessage({ type: "worker-ready" });