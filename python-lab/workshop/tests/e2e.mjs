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
  await page.waitForFunction(() => document.querySelector("#runtimeStatus")?.textContent !== "Preparing runtime…", null, { timeout: 30000 }).catch(() => {
    throw new Error("Workshop app did not initialize. " + browserDiagnostics.join("\\n"));
  });
  await page.waitForFunction(() => {
    const status = document.querySelector("#runtimeStatus")?.textContent;
    return ["Python ready", "Runtime error", "Worker error"].includes(status);
  }, null, { timeout: 90000 });
  const status = await page.locator("#runtimeStatus").textContent();
  assert.equal(status, "Python ready", "Python runtime did not initialize: " + await page.locator("#outputText").textContent() + " " + browserDiagnostics.join("\\n"));
});

after(async () => {
  if (browser) await browser.close();
  if (server) await new Promise((resolveClose) => server.close(resolveClose));
});

async function replaceEditor(code) {
  const editor = page.locator(".cm-content");
  await editor.click();
  await page.keyboard.press("Control+A");
  await page.keyboard.insertText(code);
}

test("runs real Python and displays stdout", async () => {
  await replaceEditor('print("MAT-STUDIO works")');
  await page.locator("#runCode").click();
  await page.waitForFunction(() => document.querySelector("#outputText")?.textContent.includes("MAT-STUDIO works"));
});

test("shows Python traceback on runtime errors", async () => {
  await replaceEditor("print(1 / 0)");
  await page.locator("#runCode").click();
  await page.waitForFunction(() => document.querySelector("#outputText")?.textContent.includes("ZeroDivisionError"));
});

test("challenge checks update saved lesson progress", async () => {
  await page.locator("#resetCode").click();
  await page.locator("#checkChallenge").click();
  await page.waitForFunction(() => document.querySelector("#progressText")?.textContent === "1 / 3");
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
  await page.waitForFunction(() => {
    const status = document.querySelector("#runtimeStatus")?.textContent;
    return ["Python ready", "Runtime error", "Worker error"].includes(status);
  }, null, { timeout: 120000 });
  assert.equal(await page.locator("#runtimeStatus").textContent(), "Python ready");
  const restored = await page.locator(".cm-content").textContent();
  assert.equal(restored, saved);
});

test("Stop terminates a long-running worker without freezing the UI", async () => {
  await replaceEditor("while True:\n    pass");
  await page.locator("#runCode").click();
  await page.locator("#stopCode").waitFor({ state: "visible" });
  await page.waitForFunction(() => !document.querySelector("#stopCode")?.disabled, null, { timeout: 15000 });
  await page.locator("#stopCode").click();
  await page.waitForFunction(() => document.querySelector("#outputText")?.textContent.includes("Execution stopped"));
  assert.equal(await page.locator("#runCode").isEnabled(), true);
});