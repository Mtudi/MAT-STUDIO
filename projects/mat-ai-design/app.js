const $ = s => document.querySelector(s);
const shell = $("#shell"), messages = $("#messages"), input = $("#prompt"), toast = $("#toast");
let supabase = null, user = null, busy = false, history = [], authTask = null;
const KEY = "mat-ai-history-v1";
const API_BASE = String(window.MAT_AI_API_BASE || "").replace(/\/$/, "");
function notify(message) {
  toast.textContent = message; toast.classList.add("show");
  clearTimeout(notify.timer); notify.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}
function setStatus(message, connected) {
  $("#connectionStatus").innerHTML = "<i></i> " + message.toUpperCase();
  $("#guestState").textContent = connected ? "CONNECTED" : "OFFLINE";
  $("#composerStatus").textContent = connected ? "FREE GUEST SESSION · READY" : "CONNECT A FREE GUEST SESSION TO START";
  $("#connectBtn").textContent = connected ? "Disconnect guest" : "Connect free access";
  $("#connectBtn").disabled = false;
}
function saveHistory() { try { localStorage.setItem(KEY, JSON.stringify(history.slice(-40))); } catch {} }
function renderMessage(text, role, persist = false) {
  $("#welcome")?.remove();
  const row = document.createElement("div"); row.className = "message " + role;
  const avatar = document.createElement("div"); avatar.className = "mini-avatar"; avatar.textContent = role === "user" ? "M" : "AI";
  const bubble = document.createElement("div"); bubble.className = "bubble"; bubble.textContent = text;
  row.append(avatar, bubble); messages.append(row); messages.scrollTop = messages.scrollHeight;
  if (persist) { history.push({ role: role === "ai" ? "assistant" : "user", content: text }); saveHistory(); }
  return bubble;
}
function restoreHistory() {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(stored)) return;
    history = stored.filter(m => m && ["user", "assistant"].includes(m.role) && typeof m.content === "string").slice(-40);
    for (const m of history) {
      const row = document.createElement("div"); row.className = "message " + (m.role === "user" ? "user" : "ai");
      const av = document.createElement("div"); av.className = "mini-avatar"; av.textContent = m.role === "user" ? "M" : "AI";
      const bubble = document.createElement("div"); bubble.className = "bubble"; bubble.textContent = m.content;
      row.append(av, bubble); messages.append(row);
    }
    if (history.length) $("#welcome")?.remove();
  } catch { history = []; }
}
async function initAuth() {
  if (authTask) return authTask;
  authTask = (async () => {
    try {
      const response = await fetch(API_BASE + "/api/supabase-config", { cache: "no-store" });
      if (!response.ok) throw new Error("Supabase configuration unavailable on this deployment.");
      const config = await response.json();
      if (!config.url || !config.publishableKey) throw new Error("Supabase public configuration is incomplete.");
      await window.__matSupabaseReady;
      if (!window.supabase?.createClient) throw new Error("Supabase client failed to load.");
      supabase = window.supabase.createClient(config.url, config.publishableKey, { auth: { persistSession: true, autoRefreshToken: true } });
      const { data, error } = await supabase.auth.getSession(); if (error) throw error;
      user = data.session?.user || null;
      setStatus(user?.is_anonymous ? "Guest session active" : "Auth ready · guest needed", !!user?.is_anonymous);
      supabase.auth.onAuthStateChange((_event, session) => {
        user = session?.user || null;
        setStatus(user?.is_anonymous ? "Guest session active" : "Auth ready · guest needed", !!user?.is_anonymous);
      });
    } catch (error) {
      authTask = null; setStatus("Auth unavailable", false);
      notify(error.message || "Could not initialize authentication.");
    }
  })();
  return authTask;
}
async function connectGuest() {
  if (!supabase) await initAuth();
  if (!supabase) { notify("Guest authentication is unavailable here. Open MAT AI on the MAT-STUDIO Vercel deployment."); return; }
  $("#connectBtn").disabled = true;
  try {
    if (!user?.is_anonymous) {
      const { data, error } = await supabase.auth.signInAnonymously(); if (error) throw error;
      user = data.user || data.session?.user || null;
    }
    if (!user?.is_anonymous) throw new Error("Supabase did not return an anonymous guest session.");
    setStatus("Guest session active", true); notify("Free guest access connected.");
  } catch (error) { setStatus("Guest sign-in failed", false); notify(error.message || "Guest sign-in failed."); }
  finally { $("#connectBtn").disabled = false; }
}
async function toggleGuest() {
  if (user?.is_anonymous && supabase) {
    try { const { error } = await supabase.auth.signOut(); if (error) throw error; user = null; setStatus("Guest disconnected", false); notify("Guest session disconnected. Local chat history remains on this device."); }
    catch (error) { notify(error.message || "Could not disconnect guest session."); }
    return;
  }
  await connectGuest();
}
async function sendMessage(text) {
  if (busy) return;
  if (!user?.is_anonymous) { notify("Connect free access before sending."); return; }
  busy = true; $("#prompt").disabled = true; $(".send").disabled = true;
  renderMessage(text, "user", true);
  const output = renderMessage("Connecting to a free model…", "ai");
  let full = "", provider = "", usage = null, buffer = "";
  try {
    const sessionResult = await supabase.auth.getSession();
    const token = sessionResult.data?.session?.access_token;
    if (!token) throw new Error("Guest session expired. Reconnect and retry.");
    const response = await fetch(API_BASE + "/api/mat-ai-chat", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        guestToken: token, messages: history.slice(-16), provider: $("#model").value,
        system: "You are MAT AI, a precise and useful assistant. Reply naturally in the user's language, defaulting to Iraqi Arabic when they write Arabic. Be direct, technically careful, and honest. Never claim an action or test that did not happen."
      })
    });
    if (!response.ok) { const data = await response.json().catch(() => ({})); throw new Error(data.error || "Request failed (" + response.status + ")."); }
    if (!response.body?.getReader) throw new Error("Streaming is unavailable in this browser.");
    const reader = response.body.getReader(), decoder = new TextDecoder();
    const consume = frame => {
      for (const line of frame.split(/\r?\n/)) {
        if (!line.startsWith("data:")) continue;
        const raw = line.slice(5).trim(); if (!raw) continue;
        const item = JSON.parse(raw);
        if (item.error) throw new Error(item.error);
        if (item.provider) {
          provider = item.provider;
          $("#routerState").textContent = "LIVE";
          $("#openrouterState").textContent = provider === "openrouter" ? "ACTIVE" : "FALLBACK READY";
          $("#groqState").textContent = provider === "groq" ? "ACTIVE" : "FALLBACK READY";
          $("#connectionStatus").innerHTML = "<i></i> " + provider.toUpperCase() + " ACTIVE";
        }
        if (typeof item.token === "string") { full += item.token; output.textContent = full; messages.scrollTop = messages.scrollHeight; }
        if (item.usage) usage = item.usage;
      }
    };
    while (true) {
      const part = await reader.read(); if (part.done) break;
      buffer += decoder.decode(part.value, { stream: true }).replace(/\r\n/g, "\n");
      let boundary;
      while ((boundary = buffer.indexOf("\n\n")) !== -1) { consume(buffer.slice(0, boundary)); buffer = buffer.slice(boundary + 2); }
    }
    buffer += decoder.decode(); if (buffer.trim()) consume(buffer);
    if (!full.trim()) throw new Error("The provider returned an empty response.");
    history.push({ role: "assistant", content: full }); saveHistory();
    if (usage && Number.isFinite(usage.total_tokens)) {
      $("#tokenCount").textContent = usage.total_tokens.toLocaleString();
      $("#tokenNote").textContent = provider + " · input " + (usage.prompt_tokens ?? "—") + " / output " + (usage.completion_tokens ?? "—");
      $("#tokenMeter").style.width = Math.min(100, usage.total_tokens / 2000 * 100) + "%";
    } else {
      $("#tokenCount").textContent = "Not reported";
      $("#tokenNote").textContent = provider + " · provider did not return exact token usage";
    }
    notify("Response received · " + provider);
  } catch (error) {
    output.textContent = full ? full + "\n\n[Connection interrupted: " + error.message + "]" : "Error: " + error.message;
    notify(error.message || "Request failed.");
  } finally {
    busy = false; $("#prompt").disabled = false; $(".send").disabled = false; input.focus();
  }
}
$("#menu").addEventListener("click", () => shell.classList.toggle("nav-open"));
document.querySelectorAll(".nav button").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll(".nav button").forEach(item => item.classList.remove("active"));
  button.classList.add("active"); shell.classList.remove("nav-open");
  notify(button.dataset.view === "chat" ? "Workspace ready." : "This section is planned for the next iteration.");
}));
document.querySelectorAll("[data-prompt]").forEach(button => button.addEventListener("click", () => { input.value = button.dataset.prompt; input.focus(); }));
$("#connectBtn").addEventListener("click", toggleGuest);
$("#newChat").addEventListener("click", () => {
  if (busy) { notify("Wait for the current response to finish."); return; }
  history = []; saveHistory(); messages.innerHTML = "";
  const welcome = document.createElement("div"); welcome.className = "welcome"; welcome.id = "welcome";
  welcome.innerHTML = '<div class="welcome-art"><span>M</span></div><h2>Make the next move.</h2><p>Connect free guest access to start a new conversation.</p>';
  messages.append(welcome);
});
$("#composer").addEventListener("submit", event => { event.preventDefault(); const text = input.value.trim(); if (!text) return; input.value = ""; sendMessage(text); });
input.addEventListener("keydown", event => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); $("#composer").requestSubmit(); } });
$("#model").addEventListener("change", () => notify("Routing preference: " + $("#model").value));
restoreHistory();
initAuth();
