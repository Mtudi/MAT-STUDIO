import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = resolve(fileURLToPath(new URL("../", import.meta.url)));
let server;
let browser;
let page;
let baseUrl;
const browserDiagnostics = [];

const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8"
};

before(async () => {
  server = createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
      const target = resolve(root, "." + pathname);
      if (target !== root && !target.startsWith(root + sep)) {
        response.writeHead(403).end("Forbidden");
        return;
      }
      const body = await readFile(target);
      response.writeHead(200, { "content-type": mime[extname(target)] || "application/octet-stream" });
      response.end(body);
    } catch {
      response.writeHead(404).end("Not found");
    }
  });
  await new Promise((resolveListen) => server.listen(0, "127.0.0.1", resolveListen));
  baseUrl = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
  page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.on("console", (message) => { if (message.type() === "error") browserDiagnostics.push("console: " + message.text()); });
  page.on("requestfailed", (request) => browserDiagnostics.push("request: " + request.url() + " " + (request.failure()?.errorText || "")));
  page.on("pageerror", (error) => browserDiagnostics.push("pageerror: " + error.stack));
  await page.goto(baseUrl + "/index.html");
  await page.waitForFunction(() => document.querySelector(".cm-content") && document.querySelector("#runtimeStatus")?.textContent === "Ready to run", null, { timeout: 30000 }).catch(() => {
    throw new Error("Workshop UI or worker did not initialize. " + browserDiagnostics.join("\n"));
  });
});

after(async () => {
  if (browser) await browser.close();
  if (server) await new Promise((resolveClose) => server.close(resolveClose));
});

async function submitInputs(values) {
  const form = page.locator("#inputForm");
  await form.waitFor({ state: "visible", timeout: 15000 });
  const fields = form.locator("input");
  assert.equal(await fields.count(), values.length, "Unexpected number of input() prompts.");
  for (let index = 0; index < values.length; index += 1) await fields.nth(index).fill(values[index]);
  await form.locator('button[type="submit"]').click();
}

async function replaceEditor(code) {
  const editor = page.locator(".cm-content");
  await editor.click();
  await page.keyboard.press("Control+A");
  await page.keyboard.insertText(code);
}

test("runs real Python and displays stdout", async () => {
  await replaceEditor('print("MAT-STUDIO works")');
  await page.locator("#runCode").click();
  await page.waitForFunction(() => document.querySelector("#outputText")?.textContent.includes("MAT-STUDIO works"), null, { timeout: 120000 });
});

test("shows Python traceback on runtime errors", async () => {
  await replaceEditor("print(1 / 0)");
  await page.locator("#runCode").click();
  await page.waitForFunction(() => document.querySelector("#outputText")?.textContent.includes("ZeroDivisionError"));
});

test("challenge checks update saved lesson progress", async () => {
  await page.locator("#resetCode").click();
  await page.locator("#checkChallenge").click();
  await page.waitForFunction(() => document.querySelector("#progressText")?.textContent === "1 / 4");
});

test("input() collects a value and completes the interactive lesson challenge", async () => {
  await page.locator('[data-lesson-id="lesson-04"]').click();
  await page.locator("#checkChallenge").click();
  await submitInputs(["Matudi"]);
  await page.waitForFunction(() => document.querySelector("#outputText")?.textContent.includes("Hello, Matudi!"));
  await page.waitForFunction(() => document.querySelector("#progressText")?.textContent === "2 / 4");
});

test("input() supports multiple sequential values and numeric conversion", async () => {
  await replaceEditor('name = input("Your name? ")\nage = int(input("Your age? "))\nprint(f"{name}: {age + 1}")');
  await page.locator("#runCode").click();
  await submitInputs(["Ada", "36"]);
  await page.waitForFunction(() => document.querySelector("#outputText")?.textContent.includes("Ada: 37"));
});

test("Python can render a real HTML app preview in the sandboxed iframe", async () => {
  await replaceEditor('show_html("<h1>Workshop preview</h1>")');
  await page.locator("#runCode").click();
  await page.waitForFunction(() => !document.querySelector("#appPreview")?.hidden);
  const preview = page.frameLocator("#appPreview");
  assert.equal(await preview.locator("h1").textContent(), "Workshop preview");
});

test("code survives reload on the same device", async () => {
  const saved = 'print("saved across reload")';
  await replaceEditor(saved);
  await page.reload();
  await page.waitForFunction(() => document.querySelector(".cm-content") && document.querySelector("#runtimeStatus")?.textContent === "Ready to run", null, { timeout: 30000 });
  const restored = await page.locator(".cm-content").textContent();
  assert.equal(restored, saved);
});

test("Stop terminates a long-running worker without freezing the UI", async () => {
  await replaceEditor("while True:\n    pass");
  await page.locator("#runCode").click();
  await page.waitForFunction(() => document.querySelector("#runStatus")?.textContent === "EXECUTING", null, { timeout: 120000 });
  await page.locator("#stopCode").click();
  await page.waitForFunction(() => document.querySelector("#outputText")?.textContent.includes("Execution stopped"));
  assert.equal(await page.locator("#runCode").isEnabled(), true);
});

test("mobile layout stays within the viewport and key controls expose accessible labels", async () => {
  const width = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(width <= 1, "Page has unexpected horizontal overflow: " + width + "px");
  assert.equal(await page.locator("#outputText").getAttribute("aria-live"), "polite");
  assert.equal(await page.locator("#appPreview").getAttribute("title"), "Your Python app preview");
});
test("multi-file project mode runs imports and persists created files", async () => {
  await page.locator("#projectModeButton").click();
  await page.locator("#runCode").click();
  await page.waitForFunction(() => document.querySelector("#outputText")?.textContent.includes("Hello, Python Workshop!"), null, { timeout: 120000 });

  await page.locator("#newProjectFilename").fill("extra.py");
  await page.locator("#addProjectFile").click();
  await replaceEditor('def announce():\n    print("Imported project module works")');
  await page.locator('.project-file').filter({ hasText: "main.py" }).click();
  await replaceEditor("from extra import announce\nannounce()");
  await page.locator("#runCode").click();
  await page.waitForFunction(() => document.querySelector("#outputText")?.textContent.includes("Imported project module works"));

  await page.reload();
  await page.waitForFunction(() => document.querySelector(".cm-content") && document.querySelector("#runtimeStatus")?.textContent === "Ready to run", null, { timeout: 30000 });
  assert.equal(await page.locator("#projectFilesPanel").isVisible(), true);
  assert.equal(await page.locator(".project-file").filter({ hasText: "extra.py" }).count(), 1);
  assert.ok((await page.locator(".cm-content").textContent()).includes("from extra import announce"));
});



test("project folders support package imports, rename, and safe deletion", async () => {
  if (await page.locator("#projectFilesPanel").isHidden()) await page.locator("#projectModeButton").click();
  await page.locator("#newProjectFolder").fill("utils");
  await page.locator("#addProjectFolder").click();
  await page.waitForFunction(() => document.querySelectorAll(".project-file").length >= 3);
  await page.locator("#newProjectFilename").fill("utils/helper.py");
  await page.locator("#addProjectFile").click();
  await replaceEditor('def value():\n    return "package import works"');
  await page.locator(".project-file").filter({ hasText: "main.py" }).click();
  await replaceEditor("from utils.helper import value\nprint(value())");
  await page.locator("#runCode").click();
  await page.waitForFunction(() => document.querySelector("#outputText")?.textContent.includes("package import works"));

  page.once("dialog", (dialog) => dialog.accept("helpers"));
  await page.getByRole("button", { name: "Rename folder utils" }).click();
  await page.waitForFunction(() => [...document.querySelectorAll(".project-folder-name")].some((el) => el.textContent.includes("helpers/")));
  assert.equal(await page.locator(".project-file").filter({ hasText: "helpers/helper.py" }).count(), 1);
  await replaceEditor("from helpers.helper import value\nprint(value())");
  await page.locator("#runCode").click();
  await page.waitForFunction(() => document.querySelector("#outputText")?.textContent.includes("package import works"));

  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Delete folder helpers" }).click();
  await page.waitForFunction(() => ![...document.querySelectorAll(".project-file")].some((el) => el.textContent.includes("helpers/")));
  assert.ok(await page.locator(".project-file").count() >= 1);

  await page.locator("#newProjectFilename").fill("temp.py");
  await page.locator("#addProjectFile").click();
  page.once("dialog", (dialog) => dialog.accept("renamed.py"));
  await page.getByRole("button", { name: "Rename file temp.py" }).click();
  assert.equal(await page.locator(".project-file").filter({ hasText: "renamed.py" }).count(), 1);
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Delete file renamed.py" }).click();
  assert.equal(await page.locator(".project-file").filter({ hasText: "renamed.py" }).count(), 0);
});


test("starter templates load real multi-file projects and execute imports", async () => {
  if (await page.locator("#projectFilesPanel").isHidden()) await page.locator("#projectModeButton").click();

  await page.locator("#projectTemplateSelect").selectOption("calculator");
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator("#loadProjectTemplate").click();
  assert.equal(await page.locator(".project-file").filter({ hasText: "calculator.py" }).count(), 1);
  await page.locator("#runCode").click();
  await submitInputs(["5", "+", "3"]);
  await page.waitForFunction(() => document.querySelector("#outputText")?.textContent.includes("Result: 8"));

  await page.locator("#projectTemplateSelect").selectOption("todo");
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator("#loadProjectTemplate").click();
  assert.equal(await page.locator(".project-file").filter({ hasText: "tasks.py" }).count(), 1);
  await page.locator("#runCode").click();
  await page.waitForFunction(() => document.querySelector("#outputText")?.textContent.includes("Practice for 20 minutes"));
  await page.waitForFunction(() => document.querySelector("#outputText")?.textContent.includes("Total: 3 task(s)"));

  await page.locator("#projectTemplateSelect").selectOption("quiz");
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator("#loadProjectTemplate").click();
  assert.equal(await page.locator(".project-file").filter({ hasText: "quiz.py" }).count(), 1);
  await page.locator("#runCode").click();
  await submitInputs(["def", "length", "bool"]);
  await page.waitForFunction(() => document.querySelector("#outputText")?.textContent.includes("Final score: 3/3"));
});
