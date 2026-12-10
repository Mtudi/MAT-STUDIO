# MAT AI — Free Engine

MAT AI is a separate interface and API route inside MAT-STUDIO. It reuses the existing Supabase anonymous guest-auth configuration but does not alter Xi's chat endpoint.

## Architecture

- `projects/mat-ai-design/index.html` — Design 01 / Digital Chaos UI.
- `projects/mat-ai-design/app.js` — guest auth, streaming chat, and local conversation history.
- `api/mat-ai-chat.js` — server-side provider router and request validation.
- `api/supabase-config` — existing public Supabase configuration endpoint.
- Provider credentials are server-only environment variables.

## Provider order

1. OpenRouter Free via `OPENROUTER_API_KEY`, model alias `openrouter/free`.
2. Groq via `GROQ_API_KEY`, default model `openai/gpt-oss-120b` (override with `MAT_AI_GROQ_MODEL`).

When the preferred provider returns an HTTP error or fails before producing its first text token, the router tries the next configured provider. Once text has been streamed, it does not splice another model into the same answer; it reports an interruption instead.

## Required server environment

The deployment already uses these variables for the existing MAT-STUDIO guest chat; verify they remain configured in the Vercel project:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `OPENROUTER_API_KEY`

Optional fallback:

- `GROQ_API_KEY`
- `MAT_AI_GROQ_MODEL` (defaults to `openai/gpt-oss-120b`)

Optional origin override:

- `MAT_STUDIO_ORIGIN` (defaults to `https://mat-studio.vercel.app`)

Do not put provider keys in `app.js`, HTML, localStorage, or GitHub. Do not commit a `.env` file.

## Free-tier and usage notes

Free tiers are provider-controlled quotas, not unlimited token grants. Provider limits, available models, and access rules can change. OpenRouter usage metadata is displayed only when the upstream stream actually returns it; otherwise the UI says usage was not reported. The router does not fabricate token counts.

The API enforces request-size limits and in-process guest/IP throttles. Serverless instances may have independent memory, so these throttles are not a globally consistent quota ledger. Provider-side rate limits remain authoritative.

## Deployment

The app is intended to run on the existing MAT-STUDIO Vercel deployment because the API routes and Supabase configuration endpoint are server-side. A static GitHub Pages preview can show the design but cannot execute these API routes.

Live path after deployment: `https://mat-studio.vercel.app/projects/mat-ai-design/index.html`

## Current scope

- Anonymous guest access through Supabase.
- Streaming text chat.
- OpenRouter-first routing with optional Groq fallback.
- Local conversation history.
- Provider-reported token usage when available.

Not implemented yet: cross-device sync, user accounts, provider quota dashboards, persistent global usage accounting, Gemini server adapter, attachments/vision, tools, or web search.
