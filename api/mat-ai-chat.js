"use strict";

const { createHmac } = require("crypto");

async function consumePersistentQuota(guestId, ip, env) {
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
  const salt = env.MAT_AI_RATE_LIMIT_SALT;
  if (!serviceKey || !salt || salt.length < 32) throw new Error("Persistent quota is not configured or its HMAC salt is too short.");
  const ipHash = createHmac("sha256", salt).update(ip || "unknown").digest("hex");
  const endpoint = env.SUPABASE_URL.replace(/\/+$/, "") + "/rest/v1/rpc/mat_ai_consume_rate_limit";
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: serviceKey,
      Authorization: "Bearer " + serviceKey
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
function json(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store, private");
  res.setHeader("X-Content-Type-Options", "nosniff");
  return res.end(JSON.stringify(body));
}
function parseOpenAIFrame(frame) {
  const lines = frame.split(/\r?\n/).filter(line => line.startsWith("data:"));
  for (const line of lines) {
    const raw = line.slice(5).trim();
    if (!raw || raw === "[DONE]") continue;
    try {
      const item = JSON.parse(raw);
      if (item.error) throw new Error(item.error.message || "Provider stream error");
      const delta = item.choices && item.choices[0] && item.choices[0].delta;
      const token = delta && typeof delta.content === "string" ? delta.content : "";
      if (item.usage) return { token, usage: item.usage };
      return { token };
    } catch (error) {
      if (error instanceof SyntaxError) continue;
      throw error;
    }
  }
  return {};
}
function providers() {
  const list = [];
  if (process.env.OPENROUTER_API_KEY) list.push({
    id: "openrouter", name: "OpenRouter Free", model: "openrouter/free",
    url: "https://openrouter.ai/api/v1/chat/completions",
    headers: {
      Authorization: "Bearer " + process.env.OPENROUTER_API_KEY,
      "HTTP-Referer": process.env.MAT_STUDIO_ORIGIN || "https://mat-studio.vercel.app",
      "X-Title": "MAT AI"
    },
    extra: { provider: { sort: "throughput", data_collection: "deny", allow_fallbacks: true } }
  });
  if (process.env.GROQ_API_KEY) list.push({
    id: "groq", name: "Groq Free Tier", model: process.env.MAT_AI_GROQ_MODEL || "openai/gpt-oss-120b",
    url: "https://api.groq.com/openai/v1/chat/completions",
    headers: { Authorization: "Bearer " + process.env.GROQ_API_KEY }
  });
  return list;
}
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return json(res, 405, { error: "Method not allowed." }); }
  const origin = req.headers.origin;
  const allowedOrigin = process.env.MAT_STUDIO_ORIGIN || "https://mat-studio.vercel.app";
  if (origin && origin !== allowedOrigin) return json(res, 403, { error: "Origin not allowed." });
  if (req.headers["content-type"] && !String(req.headers["content-type"]).toLowerCase().includes("application/json")) {
    return json(res, 415, { error: "Content-Type must be application/json." });
  }
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const guestToken = typeof body.guestToken === "string" ? body.guestToken : "";
  if (guestToken.length < 20 || guestToken.length > 5000) return json(res, 401, { error: "Start a secure guest session before chatting." });
  const supabaseUrl = process.env.SUPABASE_URL;
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !publishableKey) return json(res, 503, { error: "Guest authentication is not configured on the server." });
  let guest;
  try {
    const verify = await fetch(supabaseUrl.replace(/\/$/, "") + "/auth/v1/user", {
      headers: { apikey: publishableKey, Authorization: "Bearer " + guestToken }
    });
    if (!verify.ok) return json(res, 401, { error: "Guest session expired. Reconnect and try again." });
    guest = await verify.json();
  } catch { return json(res, 503, { error: "Could not verify the guest session." }); }
  if (!guest || !guest.id || guest.is_anonymous !== true) return json(res, 403, { error: "A valid anonymous guest session is required." });
  if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 16) {
    return json(res, 400, { error: "Send between 1 and 16 messages." });
  }
  const messages = [];
  let totalChars = 0;
  for (const item of body.messages) {
    if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string") return json(res, 400, { error: "Invalid message format." });
    const text = item.content.trim();
    if (!text || text.length > 5000) return json(res, 400, { error: "Each message must be between 1 and 5000 characters." });
    totalChars += text.length;
    messages.push({ role: item.role, content: text });
  }
  if (totalChars > 16000 || messages[messages.length - 1].role !== "user") return json(res, 400, { error: "Conversation is too long or does not end with a user message." });
  const system = typeof body.system === "string" ? body.system.trim().slice(0, 4000) : "You are MAT AI, a concise, accurate and helpful assistant. Reply in the user's language.";
  const available = providers();
  if (!available.length) return json(res, 503, { error: "No provider is configured. Add OPENROUTER_API_KEY or GROQ_API_KEY to the server environment." });
  const preferred = body.provider === "groq" || body.provider === "openrouter" ? body.provider : "auto";
  const candidates = preferred === "auto" ? available : [...available.filter(p => p.id === preferred), ...available.filter(p => p.id !== preferred)];
  const forwarded = String(req.headers["x-forwarded-for"] || "");
  const ip = String(req.headers["x-real-ip"] || forwarded.split(",")[0] || "unknown").trim().slice(0, 80);
  let quota;
  try {
    quota = await consumePersistentQuota(guest.id, ip, process.env);
  } catch {
    return json(res, 503, { error: "MAT AI quota protection is temporarily unavailable. Please retry later." });
  }
  if (!quota.allowed) {
    const retry = Math.max(1, Number(quota.retry_after_seconds) || 60);
    res.setHeader("Retry-After", String(retry));
    return json(res, 429, { error: "MAT AI free request limit reached. Wait before trying again.", retry_after_seconds: retry });
  }

  let headersSent = false;
  let clientDisconnected = false;
  let activeController = null;
  res.on("close", () => { clientDisconnected = true; if (activeController) activeController.abort(); });
  let selected = null;
  const send = payload => res.write("data: " + JSON.stringify(payload) + "\n\n");
  try {
    for (const provider of candidates) {
      if (clientDisconnected) break;
      const controller = new AbortController();
      activeController = controller;
      const providerTimeout = setTimeout(() => controller.abort(), 25000);
      let upstream;
      try {
        upstream = await fetch(provider.url, {
          method: "POST",
          headers: { "Content-Type": "application/json", ...provider.headers },
          body: JSON.stringify({
            model: provider.model,
            messages: [{ role: "system", content: system }, ...messages],
            stream: true,
            max_tokens: 1400,
            temperature: 0.35,
            ...(provider.extra || {})
          }),
          signal: controller.signal
        });
      } catch {
        clearTimeout(providerTimeout); activeController = null;
        if (clientDisconnected) break;
        continue;
      }
      if (!upstream.ok || !upstream.body || !upstream.body.getReader) {
        clearTimeout(providerTimeout); activeController = null;
        try { await upstream.body?.cancel(); } catch {}
        continue;
      }
      const reader = upstream.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "", providerText = "", providerUsage = null, providerFailed = false;
      try {
        while (true) {
          const part = await reader.read();
          if (part.done) break;
          buffer += decoder.decode(part.value, { stream: true }).replace(/\r\n/g, "\n");
          let boundary;
          while ((boundary = buffer.indexOf("\n\n")) !== -1) {
            const frame = buffer.slice(0, boundary); buffer = buffer.slice(boundary + 2);
            let parsed;
            try { parsed = parseOpenAIFrame(frame); } catch { providerFailed = true; break; }
            if (parsed.usage) providerUsage = parsed.usage;
            if (parsed.token) {
              if (!headersSent) {
                headersSent = true; selected = provider;
                res.statusCode = 200;
                res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
                res.setHeader("Cache-Control", "no-cache, no-transform");
                res.setHeader("Connection", "keep-alive");
                res.setHeader("X-Accel-Buffering", "no");
                res.setHeader("X-MAT-AI-Provider", provider.id);
                if (typeof res.flushHeaders === "function") res.flushHeaders();
                send({ provider: provider.id, model: provider.model });
              }
              providerText += parsed.token;
              send({ token: parsed.token });
            }
          }
          if (providerFailed) break;
        }
        if (buffer.trim() && !providerFailed) {
          const parsed = parseOpenAIFrame(buffer);
          if (parsed.usage) providerUsage = parsed.usage;
          if (parsed.token) {
            if (!headersSent) {
              headersSent = true; selected = provider;
              res.statusCode = 200; res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
              res.setHeader("Cache-Control", "no-cache, no-transform"); res.setHeader("Connection", "keep-alive");
              res.setHeader("X-Accel-Buffering", "no"); res.setHeader("X-MAT-AI-Provider", provider.id);
              if (typeof res.flushHeaders === "function") res.flushHeaders();
              send({ provider: provider.id, model: provider.model });
            }
            providerText += parsed.token; send({ token: parsed.token });
          }
        }
      } catch { providerFailed = true; }
      clearTimeout(providerTimeout); activeController = null;
      if (clientDisconnected) return res.end();
      if (providerText.trim() && !providerFailed) {
        if (providerUsage) send({ usage: providerUsage });
        send({ done: true, provider: provider.id, model: provider.model });
        return res.end();
      }
      try { await reader.cancel(); } catch {}
      if (headersSent) {
        send({ error: "The selected provider interrupted the response. Please retry; automatic fallback is only safe before text starts." });
        return res.end();
      }
    }
    if (!headersSent) return json(res, 503, { error: "All configured free providers are unavailable or rate-limited. Try again later." });
  } catch {
    if (!headersSent) return json(res, 502, { error: "MAT AI could not complete this request." });
    send({ error: "The connection was interrupted." });
    return res.end();
  }
};
