"use strict";

const encoder = new TextEncoder();
const json = (body, status, headers = {}) => new Response(JSON.stringify(body), {
  status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...headers }
});
function cors(origin, env) {
  const allowed = env.MAT_STUDIO_ORIGIN || "https://mat-studio.vercel.app";
  if (origin && origin !== allowed) return null;
  return { "Access-Control-Allow-Origin": allowed, "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Vary": "Origin" };
}
async function consumePersistentQuota(guestId, ip, env) {
  if (!env.SUPABASE_SERVICE_ROLE_KEY || !env.MAT_AI_RATE_LIMIT_SALT || env.MAT_AI_RATE_LIMIT_SALT.length < 32) {
    throw new Error("Persistent quota is not configured.");
  }
  const key = await crypto.subtle.importKey(
    "raw", encoder.encode(env.MAT_AI_RATE_LIMIT_SALT),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(ip || "unknown"));
  const ipHash = Array.from(new Uint8Array(signature), byte => byte.toString(16).padStart(2, "0")).join("");
  const endpoint = env.SUPABASE_URL.replace(/\/+$/, "") + "/rest/v1/rpc/mat_ai_consume_rate_limit";
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: "Bearer " + env.SUPABASE_SERVICE_ROLE_KEY
    },
    body: JSON.stringify({
      p_guest_id: guestId,
      p_ip_hash: ipHash,
      p_guest_limit: 12,
      p_guest_window_seconds: 900,
      p_ip_limit: 50,
      p_ip_window_seconds: 86400
    })
  });
  if (!response.ok) throw new Error("Persistent quota service unavailable.");
  const result = await response.json();
  if (!result || typeof result.allowed !== "boolean") throw new Error("Invalid persistent quota response.");
  return result;
}
function parseFrame(frame) {
  for (const line of frame.split(/\r?\n/)) {
    if (!line.startsWith("data:")) continue;
    const raw = line.slice(5).trim();
    if (!raw || raw === "[DONE]") continue;
    let item;
    try { item = JSON.parse(raw); } catch { continue; }
    if (item.error) throw new Error(item.error.message || "Provider stream error");
    const token = item.choices?.[0]?.delta?.content;
    if (item.usage || typeof token === "string") return { token: typeof token === "string" ? token : "", usage: item.usage || null };
  }
  return {};
}
function providerList(env) {
  const out = [];
  if (env.OPENROUTER_API_KEY) out.push({
    id: "openrouter", model: "openrouter/free", url: "https://openrouter.ai/api/v1/chat/completions",
    headers: { Authorization: "Bearer " + env.OPENROUTER_API_KEY, "HTTP-Referer": env.MAT_STUDIO_ORIGIN || "https://mat-studio.vercel.app", "X-Title": "MAT AI" },
    extra: { provider: { sort: "throughput", data_collection: "deny", allow_fallbacks: true } }
  });
  if (env.GROQ_API_KEY) out.push({
    id: "groq", model: env.MAT_AI_GROQ_MODEL || "openai/gpt-oss-120b", url: "https://api.groq.com/openai/v1/chat/completions",
    headers: { Authorization: "Bearer " + env.GROQ_API_KEY }
  });
  return out;
}
async function firstToken(provider, messages, system) {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 25000);
  let handedOff = false;
  try {
    const response = await fetch(provider.url, {
      method: "POST", headers: { "Content-Type": "application/json", ...provider.headers },
      body: JSON.stringify({ model: provider.model, messages: [{ role: "system", content: system }, ...messages], stream: true, max_tokens: 1400, temperature: 0.35, ...(provider.extra || {}) }),
      signal: abort.signal
    });
    if (!response.ok || !response.body) { try { await response.body?.cancel(); } catch {} return null; }
    const reader = response.body.getReader(), decoder = new TextDecoder();
    let buffer = "";
    while (true) {
      const part = await reader.read();
      if (part.done) return null;
      buffer += decoder.decode(part.value, { stream: true }).replace(/\r\n/g, "\n");
      let boundary;
      while ((boundary = buffer.indexOf("\n\n")) !== -1) {
        const frame = buffer.slice(0, boundary); buffer = buffer.slice(boundary + 2);
        let parsed;
        try { parsed = parseFrame(frame); } catch { return null; }
        if (parsed.token) {
          handedOff = true;
          return { reader, decoder, buffer, first: parsed.token, usage: parsed.usage, abort, timer };
        }
      }
    }
  } catch { return null; }
  finally { if (!handedOff) clearTimeout(timer); }
}
function streamResponse(first, provider, headers) {
  const body = new ReadableStream({
    async start(controller) {
      const send = item => controller.enqueue(encoder.encode("data: " + JSON.stringify(item) + "\n\n"));
      let buffer = first.buffer, text = "";
      try {
        send({ provider: provider.id, model: provider.model });
        text += first.first; send({ token: first.first });
        if (first.usage) send({ usage: first.usage });
        const consume = frame => {
          const parsed = parseFrame(frame);
          if (parsed.token) { text += parsed.token; send({ token: parsed.token }); }
          if (parsed.usage) send({ usage: parsed.usage });
        };
        let boundary;
        while ((boundary = buffer.indexOf("\n\n")) !== -1) { consume(buffer.slice(0, boundary)); buffer = buffer.slice(boundary + 2); }
        while (true) {
          const part = await first.reader.read();
          if (part.done) break;
          buffer += first.decoder.decode(part.value, { stream: true }).replace(/\r\n/g, "\n");
          while ((boundary = buffer.indexOf("\n\n")) !== -1) { consume(buffer.slice(0, boundary)); buffer = buffer.slice(boundary + 2); }
        }
        buffer += first.decoder.decode();
        if (buffer.trim()) consume(buffer);
        if (!text.trim()) throw new Error("Provider returned an empty response.");
        send({ done: true, provider: provider.id, model: provider.model });
        controller.close();
      } catch (error) {
        send({ error: error.message || "Provider stream interrupted." });
        controller.close();
      } finally {
        clearTimeout(first.timer);
      }
    },
    cancel() { clearTimeout(first.timer); first.abort.abort(); }
  });
  return new Response(body, { status: 200, headers: { ...headers, "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store, no-transform", "X-Accel-Buffering": "no" } });
}
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const headers = cors(origin, env);
    if (!headers) return json({ error: "Origin not allowed." }, 403);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    const pathname = new URL(request.url).pathname;
    if (request.method === "GET" && pathname.endsWith("/api/supabase-config")) {
      if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) return json({ error: "Supabase public configuration is missing." }, 503, headers);
      return json({ url: env.SUPABASE_URL, publishableKey: env.SUPABASE_PUBLISHABLE_KEY }, 200, headers);
    }
    if (request.method !== "POST") return json({ error: "Method not allowed." }, 405, { ...headers, Allow: "GET, POST, OPTIONS" });
    if (!String(request.headers.get("Content-Type") || "").toLowerCase().includes("application/json")) return json({ error: "Content-Type must be application/json." }, 415, headers);
    let body;
    try { body = await request.json(); } catch { return json({ error: "Invalid JSON body." }, 400, headers); }
    const guestToken = typeof body.guestToken === "string" ? body.guestToken : "";
    if (guestToken.length < 20 || guestToken.length > 5000) return json({ error: "Start a secure guest session before chatting." }, 401, headers);
    if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) return json({ error: "Guest authentication is not configured." }, 503, headers);
    let guest;
    try {
      const verify = await fetch(env.SUPABASE_URL.replace(/\/$/, "") + "/auth/v1/user", { headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY, Authorization: "Bearer " + guestToken } });
      if (!verify.ok) return json({ error: "Guest session expired. Reconnect and retry." }, 401, headers);
      guest = await verify.json();
    } catch { return json({ error: "Could not verify the guest session." }, 503, headers); }
    if (!guest?.id || guest.is_anonymous !== true) return json({ error: "A valid anonymous guest session is required." }, 403, headers);
    if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 16) return json({ error: "Send between 1 and 16 messages." }, 400, headers);
    let total = 0;
    const messages = [];
    for (const item of body.messages) {
      if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string") return json({ error: "Invalid message format." }, 400, headers);
      const content = item.content.trim();
      if (!content || content.length > 5000) return json({ error: "Each message must be between 1 and 5000 characters." }, 400, headers);
      total += content.length; messages.push({ role: item.role, content });
    }
    if (total > 16000 || messages[messages.length - 1].role !== "user") return json({ error: "Conversation is too long or does not end with a user message." }, 400, headers);
    const system = typeof body.system === "string" ? body.system.trim().slice(0, 4000) : "You are MAT AI, a concise, accurate and helpful assistant.";
    const all = providerList(env);
    if (!all.length) return json({ error: "Add OPENROUTER_API_KEY or GROQ_API_KEY as Worker secrets." }, 503, headers);
    const preferred = ["openrouter", "groq"].includes(body.provider) ? body.provider : "auto";
    const ordered = preferred === "auto" ? all : [...all.filter(p => p.id === preferred), ...all.filter(p => p.id !== preferred)];
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    let quota;
    try {
      quota = await consumePersistentQuota(guest.id, ip, env);
    } catch {
      return json({ error: "MAT AI quota protection is temporarily unavailable. Please retry later." }, 503, headers);
    }
    if (!quota.allowed) {
      const retry = Math.max(1, Number(quota.retry_after_seconds) || 60);
      return json({ error: "MAT AI free request limit reached. Wait before trying again.", retry_after_seconds: retry }, 429, { ...headers, "Retry-After": String(retry) });
    }

    for (const provider of ordered) {
      const first = await firstToken(provider, messages, system);
      if (first) return streamResponse(first, provider, headers);
    }
    return json({ error: "All configured free providers are unavailable, rate-limited, or timed out before responding." }, 503, headers);
  }
};
