# MAT AI — Free Engine

MAT AI is a separate interface and API route inside MAT-STUDIO. It reuses the existing Supabase anonymous guest-auth configuration but does not alter Xi's chat endpoint.

## Architecture

- `projects/mat-ai-design/index.html` — Design 01 / Digital Chaos UI.
- `projects/mat-ai-design/app.js` — guest auth, streaming chat, and local conversation history.
- `api/mat-ai-chat.js` — server-side provider router and request validation.
- `api/supabase-config` — existing public Supabase configuration endpoint.
- `cloudflare/worker.js` + `wrangler.toml` — alternative edge API host if Vercel preview builds remain blocked.
- Provider credentials are server-only environment variables.

## Provider order

1. OpenRouter Free via `OPENROUTER_API_KEY`, model alias `openrouter/free`.
2. Groq via `GROQ_API_KEY`, default model `openai/gpt-oss-120b` (override with `MAT_AI_GROQ_MODEL`).

When the preferred provider returns an HTTP error or fails before producing its first text token, the router tries the next configured provider. Once text has been streamed, it does not splice another model into the same answer; it reports an interruption instead.

## Router alternatives considered

- **Custom MAT AI router (current):** minimal dependencies, direct provider control, and the same request contract on Vercel and Cloudflare. It currently covers OpenRouter Free and optional Groq.
- **OmniRoute:** much broader provider catalog, quota-aware routing, caching, and token compression. It is a strong later candidate, but it introduces a separately hosted gateway and its own deployment/configuration lifecycle. See [OmniRoute](https://github.com/cheaper-inference/OmniRoute).
- **LiteLLM:** mature OpenAI-compatible gateway with routing and fallback, but a separate Python service and additional operational components are unnecessary for this first personal version. See [LiteLLM](https://github.com/BerriAI/litellm).

Decision: keep MAT AI's first release small and auditable. Revisit OmniRoute or LiteLLM if the provider list grows enough to justify a dedicated gateway service.

## Required server environment

The deployment already uses these variables for the existing MAT-STUDIO guest chat; verify they remain configured in the Vercel project:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only; required for persistent quotas)
- `MAT_AI_RATE_LIMIT_SALT` (server-only HMAC salt; generate with `openssl rand -hex 32`)
- `OPENROUTER_API_KEY`

Optional fallback:

- `GROQ_API_KEY`
- `MAT_AI_GROQ_MODEL` (defaults to `openai/gpt-oss-120b`)

Optional origin override:

- `MAT_STUDIO_ORIGIN` (defaults to `https://mat-studio.vercel.app`)

Do not put provider keys in `app.js`, HTML, localStorage, or GitHub. Do not commit a `.env` file.

## Persistent request quotas

Before enabling either API host, apply `supabase/migrations/202612100001_mat_ai_rate_limits.sql` in the Supabase SQL Editor. It creates an RLS-protected table and an atomic Postgres RPC. The API uses the server-only `SUPABASE_SERVICE_ROLE_KEY` to call that RPC; never expose this key to the browser. Set `MAT_AI_RATE_LIMIT_SALT` to the same high-entropy random secret on every host. IP addresses are HMAC-SHA256 hashed before storage; raw IPs are not written to the quota table. If the RPC or secrets are unavailable, the API fails closed with HTTP 503 rather than silently dropping protection.

Default application limits are 12 requests per guest per 15 minutes and 50 requests per hashed IP per 24 hours. These are request-abuse controls, not token allowances. Expired rows should be periodically removed using Supabase Cron or a scheduled SQL job: `delete from public.mat_ai_rate_limits where window_started_at < now() - interval '2 days';`.

## Free-tier and usage notes

Free tiers are provider-controlled quotas, not unlimited token grants. Provider limits, available models, and access rules can change. OpenRouter usage metadata is displayed only when the upstream stream actually returns it; otherwise the UI says usage was not reported. The router does not fabricate token counts.

The API enforces request-size limits and atomic, persistent guest/IP request limits in Supabase Postgres. Provider-side token quotas and rate limits remain authoritative; MAT AI does not promise unlimited free tokens.

## Deployment

The default app path is intended to be served from the existing MAT-STUDIO Vercel project. Current deployment inspection found Vercel deployments marked `READY` for `matudi-digital-chaos` and `matudi-ai-workspace-preview` on this branch, but their build logs show the repository root as the entrypoint, near-empty build output, and no prepared application files. Both preview projects also report no environment variables. These deployments are therefore not verified MAT AI previews and must not be presented as a working app. Other Vercel checks on the branch have also reported account-level `build-rate-limit` failures.

### Existing MATUDI AI Engine — alternative integration candidate

A separate `matudi-ai-engine` Vercel production deployment exists from the `Mtudi/MAT-CORE` repository. Its project environment lists Gemini provider configuration and a server-side engine token. The existing `mat-studio` Vercel project also has server-side `MATUDI_ENGINE_URL` and `MATUDI_ENGINE_TOKEN` variables, alongside OpenRouter and public Supabase configuration. This offers a potential route that avoids depending on the inactive Supabase project for provider access.

This engine is not yet integrated into MAT AI, and a live chat request through it has not been verified. The MAT AI preview projects do not have these environment variables. Do not assume the existing engine is an operational substitute until an authenticated end-to-end request is tested. The existing engine API is non-streaming and currently has a separate owner/session model, so integration requires an explicit authentication and UX decision.

### Alternative: Cloudflare Workers

A platform-neutral Worker adapter is included at `cloudflare/worker.js`, with `wrangler.toml`. Cloudflare's official Workers Free limits currently list 100,000 requests/day and 10 ms CPU per request; network wait time is not counted as CPU time. See [Cloudflare Workers limits](https://developers.cloudflare.com/workers/platform/limits/).

1. Install Wrangler and authenticate: `npm install -g wrangler`, then `wrangler login`.
2. Add server secrets (never commit them):
   - `wrangler secret put SUPABASE_URL`
   - `wrangler secret put SUPABASE_PUBLISHABLE_KEY`
   - `wrangler secret put SUPABASE_SERVICE_ROLE_KEY`
   - `wrangler secret put MAT_AI_RATE_LIMIT_SALT`
   - `wrangler secret put OPENROUTER_API_KEY`
   - `wrangler secret put GROQ_API_KEY` (optional fallback)
3. Deploy the Worker: `wrangler deploy`.
4. Set `window.MAT_AI_API_BASE` before loading `app.js` to the returned Worker origin, e.g. `https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev`. The client uses this origin for both `/api/supabase-config` and `/api/mat-ai-chat`.
5. Set `MAT_STUDIO_ORIGIN` in `wrangler.toml` to the exact browser origin serving MAT AI (Vercel or GitHub Pages), then deploy again. The Worker exposes only the public Supabase URL and publishable key from its environment; it never returns provider secrets.

Cloudflare hosting is prepared in source only. It has not been deployed because no Cloudflare account connection or authorization is available in this workflow. A static GitHub Pages preview cannot execute API routes by itself.

Live path after Vercel deployment: `https://mat-studio.vercel.app/projects/mat-ai-design/index.html`

## Current scope

- Anonymous guest access through Supabase.
- Streaming text chat.
- OpenRouter-first routing with optional Groq fallback.
- Local conversation history.
- Provider-reported token usage when available.

Not implemented yet: cross-device sync, non-anonymous user accounts, provider quota dashboards, persistent token-usage accounting, Gemini server adapter, attachments/vision, tools, or web search. Persistent guest/IP request-abuse quotas are implemented separately; they do not measure provider token consumption. Quota-row cleanup is documented but not scheduled.
