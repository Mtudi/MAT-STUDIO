# Worker API — MATUDI YouTube Knowledge Studio

This is an implementation scaffold for the secure server-side API. It is not deployed.

## Routes

- `GET /api/health` — non-sensitive liveness check.
- `POST /api/intake` — validates a YouTube URL and retrieves available captions from TubeAlfred.
- `POST /api/analyze` — sends a bounded transcript to the configured Gemini Developer API and returns a Markdown draft.

Every POST route requires a valid Cloudflare Access JWT in `Cf-Access-Jwt-Assertion`. The Worker validates RS256 signature, key ID, issuer, audience, expiry, and optional not-before claim against Cloudflare's published signing keys.

## Required configuration

### Non-secret Worker variables

Set these in the Cloudflare Worker settings:

- `CF_ACCESS_TEAM_DOMAIN`: e.g. `your-team.cloudflareaccess.com` (hostname only; no scheme).
- `CF_ACCESS_AUD`: the Access application's audience tag.
- `GEMINI_MODEL`: model identifier. Wrangler currently defaults to `gemini-3.8-flash`; confirm model availability and free-tier eligibility in Google AI Studio before use.

### Worker secrets

Set through Wrangler or the Cloudflare dashboard Secret type:

- `TUBEALFRED_API_KEY`: TubeAlfred key with the `youtube.read` scope.
- `GEMINI_API_KEY`: Google Gemini Developer API key.

Never add real credentials to `wrangler.jsonc`, source files, GitHub, or chat. For local development use an ignored `.dev.vars` file; never commit it.

## Local setup

1. Install a current Node.js LTS release.
2. From this directory, run `npx wrangler dev`. Static assets are served only from `./public`; Worker source and configuration stay outside the public asset directory.
3. Configure local Access test credentials only in your local environment. Do not disable JWT verification for a public preview.
4. Run the unit tests with `node --test worker/tests/*.test.mjs`.

The local Worker expects Cloudflare Access variables and secrets. A missing Access assertion correctly returns 401 for API POST routes.

## API examples

```http
POST /api/intake
Content-Type: application/json
Cf-Access-Jwt-Assertion: <Cloudflare Access JWT>

{"url":"https://www.youtube.com/watch?v=dQw4w9WgXcQ","language":"en","kind":"any"}
```

```http
POST /api/analyze
Content-Type: application/json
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
- No hard per-user rate limiter is configured in this scaffold. Cloudflare Access protects identity, but deployment must add an enforced rate-limit control before public production use.
- Gemini model identifier is configurable; free-tier model access and quota vary by account and may change.
- TubeAlfred transcript availability depends on public captions and upstream availability.
- Cloudflare Access JWT validation requires correct team domain and audience configuration.
- No deployment, live provider call, Cloudflare runtime test, browser test, or E2E test is claimed.

## Security notes

- The Worker applies an approximate Cloudflare rate limit of 8 requests per minute per authenticated user and route. Cloudflare documents that these limits are per location and approximate, not a strict global quota.\n- The Worker never accepts an arbitrary upstream URL; only a parsed YouTube video ID is used in the TubeAlfred path.
- Provider credentials are read only from Worker environment secrets.
- Transcript content is explicitly treated as untrusted model input.
- API responses use no-store and JSON content types.
- Requests without the exact same-origin Origin header are rejected.
- Do not process confidential transcripts with a free Gemini tier; Google's free-tier data-use terms differ from paid service terms.
