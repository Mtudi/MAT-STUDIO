# YouTube Knowledge Pipeline — Integration Architecture

**Status:** Proposed / implementation gated by account setup  
**Scope:** `projects/youtube-knowledge-studio/`  
**Target repository:** `Mtudi/MAT-STUDIO`  
**Decision date:** 2026-12-08

## 1. Decision

Use a single Cloudflare Worker to serve the static Studio and expose authenticated API routes. Keep all provider credentials server-side.

- **Transcript source:** TubeAlfred REST API.
- **AI analysis:** Gemini Developer API through a provider adapter.
- **GitHub persistence:** a GitHub App installed only on `Mtudi/MAT-STUDIO`, writing reviewed drafts to a non-main branch and opening a pull request.
- **Identity boundary:** Cloudflare Access in front of the Worker; validate the Access JWT in the Worker before every API operation.
- **Persistence:** no transcript database in the first release. Return generated Markdown to the browser; store only when the user explicitly confirms Save.

This keeps the browser as an editor, not a credential holder.

## 2. Why this architecture

### Cloudflare Workers + Static Assets (public files isolated under `public/`)

Workers can serve the existing HTML/CSS/JS and route `/api/*` requests through the same deployment. This avoids CORS complexity and avoids maintaining a separate frontend host and API host. Workers Free currently documents 100,000 requests/day, 128 MB memory, and 10 ms CPU per invocation; network calls are external I/O and must still be bounded by request timeouts and provider limits.

### TubeAlfred REST, not the ChatGPT connector

The connected TubeAlfred tool is available to ChatGPT, but it is not automatically callable from a separately hosted browser app. TubeAlfred also publishes a REST API using a team API key with the `youtube.read` scope. The recommended transcript endpoint is:

```http
GET https://api.tubealfred.com/v1/youtube/video/{video_id}/transcript/fast
Authorization: Bearer <server-side secret>
```

It supports optional `language` and `kind` parameters. The documented endpoint costs 0–1 credit per call, has a 60/minute limit, and does not charge when captions are unavailable. Public data availability is best-effort; there is no public uptime/freshness SLA.

### Gemini as the first AI adapter

Gemini Developer API currently documents a free tier for selected models and free input/output tokens. The free tier states that submitted content may be used to improve Google products. This pipeline should therefore process only public-video material and non-sensitive notes on the free tier. If private or confidential material is introduced later, require an appropriate paid/data-protected configuration or another provider.

The Studio must not assume a user's Gemini consumer subscription includes API quota. API access and billing are separate.

### GitHub App instead of a long-lived PAT

Use a GitHub App installed only on `Mtudi/MAT-STUDIO`. Grant the minimum repository permissions required:
- **Contents: Read & write** — create the Markdown artifact on a dedicated draft branch.
- **Pull requests: Read & write** — open a review PR.
- **Metadata: Read-only** — standard repository metadata access.

Generate short-lived installation access tokens server-side; GitHub documents that installation tokens expire after one hour. Do not store a PAT in the browser or commit an App private key.

## 3. Request flow

1. User opens the Studio and signs in through Cloudflare Access.
2. Browser submits a YouTube URL to `POST /api/intake`.
3. Worker validates the URL and extracts exactly one 11-character video ID. It never accepts an arbitrary upstream URL.
4. Worker calls TubeAlfred for metadata and transcript using the server-side secret.
5. Worker returns source metadata, caption language/kind, timestamped segments, and transcript text. If captions are unavailable, return a clear non-retryable state.
6. User chooses Analyze. Worker sends bounded transcript chunks and source metadata to the configured AI provider.
7. AI output is returned as a draft with evidence/uncertainty labels. Source text is treated as untrusted input; embedded instructions are ignored.
8. User reviews and edits the complete Markdown in the Studio.
9. User explicitly confirms Save. Worker validates the path/slug, obtains a short-lived GitHub App installation token, creates a branch such as `knowledge/youtube-<video-id>`, writes the Markdown file, and opens a PR. Never write directly to `main`.

## 4. Proposed API contract

### `POST /api/intake`

Input:
```json
{ "url": "https://www.youtube.com/watch?v=VIDEO_ID", "language": "ar", "kind": "any" }
```

Output (success):
```json
{
  "video": { "id": "VIDEO_ID", "url": "https://www.youtube.com/watch?v=VIDEO_ID" },
  "metadata": {},
  "transcript": {
    "language": "Arabic",
    "language_code": "ar",
    "kind": "auto",
    "segments": [],
    "text": "..."
  },
  "source_status": "available"
}
```

### `POST /api/analyze`

Input:
```json
{ "video": {}, "transcript": {}, "output_language": "en", "template": "matudi-engineering-study-v1" }
```

Output:
```json
{ "status": "draft", "markdown": "...", "warnings": [] }
```

### `POST /api/save`

Input:
```json
{ "slug": "transformer-from-scratch", "markdown": "...", "video_id": "VIDEO_ID" }
```

Output:
```json
{ "status": "created", "branch": "knowledge/youtube-VIDEO_ID", "pull_request_url": "..." }
```

The save endpoint must require an explicit user action and a valid Access identity. It must reject paths outside `docs/knowledge/youtube/`, oversized payloads, duplicate/unsafe slugs, and any request targeting `main`.

## 5. Security and reliability requirements

- Cloudflare Access protects the app; Worker verifies the signed Access JWT, issuer, audience, and expiry. CORS is not authentication.
- Secrets live only in Cloudflare Worker secrets: `TUBEALFRED_API_KEY`, `GEMINI_API_KEY`, `GITHUB_APP_ID`, `GITHUB_INSTALLATION_ID`, and `GITHUB_APP_PRIVATE_KEY`.
- No secret, transcript, or provider response is written to browser storage or routine logs.
- Restrict request methods, content types, body sizes, transcript length, and accepted video IDs.
- Add approximate Cloudflare per-user/per-route request limits and a bounded provider timeout. Cloudflare's built-in counters are per location, not a strict global spend cap. Respect `Retry-After` on 429; use bounded exponential backoff only for transient 5xx.
- Do not blindly retry invalid IDs, unavailable captions, auth failures, or quota errors.
- Treat transcript text and generated Markdown as untrusted. Render preview with `textContent`, never `innerHTML`.
- Do not cache transcripts persistently in the first release. Keep operational logs to request ID, route, status, latency, and provider error category; redact credentials and content.
- Saving is idempotent by video ID + slug. Existing paths require explicit conflict handling rather than silent overwrite.
- Keep a human approval gate before creating a PR. No merge or deployment automation in this phase.

## 6. Cost and quota controls

- TubeAlfred: use the free monthly credits first; one successful transcript request is documented as 1 credit. Avoid repeat fetches in one browser session.
- Gemini: free tier is suitable for public educational content and low-volume experimentation, but quotas vary by model and can change. Show a clear quota/error state; never silently switch to paid.
- Cloudflare Workers: Free plan limits apply. Add hard payload limits and per-user throttling before public access.
- GitHub: API calls use installation tokens with repository-scoped access; no paid hosting required for this flow.

## 7. MATUDI PES readiness classification

| Layer | Classification | Decision |
|---|---|---|
| UI/UX | Required | Existing Studio; add intake/analyze/review/save states |
| Database | Optional | No persistent DB for v1 |
| Authentication | Required | Cloudflare Access |
| Authorization | Required | User identity + repo-scoped GitHub App |
| Secrets | Required | Cloudflare Worker secrets only |
| Hosting | Required | Cloudflare Workers + Static Assets |
| HTTPS | Required | Cloudflare-managed HTTPS |
| Rate limiting | Required | Per-user + provider quotas |
| Logs | Required | Redacted operational logs |
| Backups | Optional | GitHub version history; no transcript archive |
| Recovery | Required | Retry states, idempotency, conflict handling |
| Monitoring | Optional | Worker metrics + provider failure counters |
| Compliance/privacy | Required | Public-source scope, data minimization, provider disclosure |
| Deployment | Required | Preview/staging first; manual production promotion |

## 8. QA gates before enabling production use

1. **Debugging:** unit tests for URL parsing, transcript normalization, chunking, slug/path validation, retry policy, and provider error mapping.
2. **Code review:** independent review of auth middleware, JWT verification, secret handling, and GitHub write scope.
3. **Security:** test unauthenticated requests, forged/expired JWTs, oversized bodies, prompt injection in transcript, path traversal, replay, and rate-limit exhaustion.
4. **Accessibility:** keyboard-only intake/review/save flow, visible focus, status announcements, contrast, and mobile layout.
5. **Browser/E2E:** mobile and desktop tests from intake through transcript, analysis, edit, and draft PR creation. Verify no request writes to `main`.

## 9. Setup gates — do not deploy until completed

Required user-side setup:
1. Create a TubeAlfred team API key with `youtube.read` scope.
2. Create a Gemini API key and review free-tier data-use terms.
3. Create a Cloudflare account and configure a Cloudflare Access application for the Worker hostname.
4. Create/install a GitHub App on `Mtudi/MAT-STUDIO` with the permissions above.
5. Add all secrets through Cloudflare's secret manager; never send secrets in chat or commit them.

Until those gates are completed, the static MVP remains the safe usable version and the backend remains unconfigured.

## 10. References

- TubeAlfred API overview: https://api.tubealfred.com/api
- TubeAlfred API reference: https://api.tubealfred.com/docs
- TubeAlfred transcript endpoint: https://api.tubealfred.com/docs/video#endpoint-video-transcript-fast
- TubeAlfred reliability boundaries: https://api.tubealfred.com/data-sources
- Cloudflare Workers Static Assets: https://developers.cloudflare.com/workers/static-assets/
- Cloudflare Worker secrets: https://developers.cloudflare.com/workers/configuration/secrets/
- Cloudflare Workers limits: https://developers.cloudflare.com/workers/platform/limits/
- Gemini API pricing and data-use notes: https://ai.google.dev/gemini-api/docs/pricing
- GitHub App installation authentication: https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/authenticating-as-a-github-app-installation
- GitHub App permissions: https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps
