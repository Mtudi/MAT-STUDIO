# Worker API — MATUDI YouTube Knowledge Studio

Server-side API implementation scaffold. It has passed repository CI checks but is **not deployed**.

## Routes

- `GET /api/health` — non-sensitive liveness check.
- `POST /api/intake` — validates a YouTube URL and retrieves available captions from TubeAlfred.
- `POST /api/analyze` — sends a bounded transcript to Gemini Developer API and returns a Markdown draft.

Every POST route requires a valid Cloudflare Access JWT in `Cf-Access-Jwt-Assertion`. The Worker validates the RS256 signature, key ID, issuer, audience, expiry, and optional not-before claim against Cloudflare's published signing keys.

## Required configuration

### Non-secret Worker variables

Set these in Cloudflare Worker settings:

- `CF_ACCESS_TEAM_DOMAIN`: e.g. `your-team.cloudflareaccess.com` (hostname only, no scheme).
- `CF_ACCESS_AUD`: the Access application's audience tag.
- `GEMINI_MODEL`: defaults to `gemini-3.8-flash` in `wrangler.jsonc`. This model currently has a documented free tier; Google may change quotas and data-use terms.

### Worker secrets

Set through Wrangler or the Cloudflare dashboard Secret type:

- `TUBEALFRED_API_KEY`: TubeAlfred key with the `youtube.read` scope.
- `GEMINI_API_KEY`: Google Gemini Developer API key.

Never add real credentials to `wrangler.jsonc`, source files, GitHub, or chat. For local development use an ignored `.dev.vars` file; never commit it.

## Local setup

1. Install a current Node.js LTS release.
2. From `projects/youtube-knowledge-studio/` (the directory containing `wrangler.jsonc`), run `npx wrangler dev`. Static assets are served only from `./public`; Worker source and configuration stay outside the public asset directory.
3. Configure Cloudflare Access variables and secrets in your local environment. Do not disable JWT verification for a public preview.
4. Run unit tests with `node --test worker/tests/*.test.mjs`.

The local Worker expects Cloudflare Access configuration. A missing or invalid Access assertion correctly returns 401 for API POST routes.

## API examples

```http
POST /api/intake
Content-Type: application/json
Origin: https://your-worker.example
Cf-Access-Jwt-Assertion: <Cloudflare Access JWT>

{"url":"https://www.youtube.com/watch?v=dQw4w9WgXcQ","language":"en","kind":"any"}
```

```http
POST /api/analyze
Content-Type: application/json
Origin: https://your-worker.example
Cf-Access-Jwt-Assertion: <Cloudflare Access JWT>

{
  "video":{"url":"https://www.youtube.com/watch?v=dQw4w9WgXcQ","title":"Example"},
  "transcript":{"language":"English","text":"Transcript text..."}
}
```

## Limits and current gaps

- Request JSON body is limited to 96 KB; transcript is limited to 48,000 characters.
- The Worker does not persist transcript text or generated Markdown.
- No GitHub write route exists yet. GitHub App installation and PR creation remain a separate, human-approved phase.
- Cloudflare Rate Limiting is configured for approximately 8 requests per minute per authenticated user and route. Counters are per Cloudflare location and approximate; this is an abuse-control layer, not a strict global spend cap.
- Gemini model and quota availability can change. No automatic paid-provider fallback is enabled.
- TubeAlfred transcript availability depends on public captions and upstream availability.
- Cloudflare Access requires the correct team domain and audience configuration.
- No deployment, live provider call, Cloudflare runtime test, browser test, or E2E test is claimed.

## Security notes

- The Worker never accepts an arbitrary upstream URL; only a parsed YouTube video ID is used in the TubeAlfred path.
- Provider credentials are read only from Worker environment secrets.
- Transcript content is treated as untrusted model input.
- API responses use `no-store` and JSON content types.
- API POST requests without the exact same-origin `Origin` header are rejected.
- Free Gemini tier content may be used to improve Google products. Do not send confidential material through this configuration.
- The Cloudflare rate limiter is approximate. Add stricter account-level budget controls before exposing the app to a wider audience.
