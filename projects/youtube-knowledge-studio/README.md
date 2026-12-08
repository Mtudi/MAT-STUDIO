# MATUDI YouTube Knowledge Studio

A mobile-first workspace for turning public YouTube videos into reusable engineering case studies for the MAT-STUDIO knowledge base.

## Current capabilities

- Validates and canonicalizes supported YouTube URLs.
- Fetches available captions through the TubeAlfred REST API when the Worker is deployed and configured.
- Sends a bounded transcript to Gemini Developer API for a structured Markdown draft.
- Lets the user edit the generated Markdown, preview it, copy it, or download it.
- Keeps the manual ChatGPT prompt workflow as a fallback.
- Keeps provider credentials out of browser code.

## Integration status

The backend scaffold is implemented in `worker/index.mjs`, configured in `wrangler.jsonc`, and served with static assets from `public/`. It is **not deployed or configured with live credentials**.

The current automated flow, once configured:
1. User opens the app through Cloudflare Access.
2. User enters a YouTube URL and chooses **Fetch transcript via TubeAlfred**.
3. Worker validates the video ID and fetches available captions from TubeAlfred.
4. User chooses **Run AI analysis**; Worker sends the transcript and minimal source metadata to Gemini.
5. User reviews and edits the complete Markdown draft, then copies or downloads it.
6. Saving to GitHub remains manual for now. A GitHub App write/PR workflow is not implemented.

## Data and privacy boundary

- No transcript database or browser local storage is used.
- When API mode is enabled, transcript text is sent to TubeAlfred for caption retrieval and to Gemini for analysis. The Worker does not persist it.
- Gemini's free tier may use submitted content to improve Google products. Do not process confidential, private, or sensitive transcripts on the free tier.
- No API key is placed in browser code. Provider keys belong in Cloudflare Worker Secrets.
- Human review is required. AI-generated claims are not independently verified.

## Run locally

For the manual editor only, open `public/index.html` in a modern browser.

For the API flow, use Wrangler from this directory (`npx wrangler dev`) and configure Cloudflare Access test settings plus the required secrets. See [Worker setup](worker/README.md). Do not disable authentication for a public preview.

## MATUDI PES readiness classification

| Layer | Classification | Current decision |
|---|---|---|
| UI/UX | Required | Responsive editor, fetch/analyze controls, editable draft |
| Database | N/A | No server-side persistence in this release |
| Authentication | Required | Cloudflare Access JWT validation on API POST routes |
| Authorization | Required | Access audience validation; no GitHub write permission yet |
| Secrets | Required | TubeAlfred and Gemini keys are Worker Secrets |
| Hosting | Required | Cloudflare Workers + Static Assets planned |
| HTTPS | Required | Cloudflare-managed HTTPS on deployment |
| Rate limiting | Required | Approx. 8 requests/minute per user and route; not a strict global quota |
| Logs | Required | Cloudflare observability enabled; avoid logging transcript/provider payloads |
| Backups | Optional | Reviewed Markdown is exported and versioned in GitHub |
| Recovery | Required | Bounded provider timeouts and clear error mapping |
| Monitoring | Optional | Worker metrics and provider failure monitoring still need review |
| Compliance/privacy | Required | Public-source scope; free-tier Gemini data-use disclosure |
| Deployment | Required | Not deployed; staging and manual promotion still required |

## QA status

- GitHub Actions Worker CI: **passed** — Node syntax check, URL/API guard tests, Wrangler JSON validation, and static asset checks.
- Existing static project quality workflow: **passed**.
- Live TubeAlfred/Gemini calls: not tested; no credentials configured.
- Cloudflare deployment and Access policy: not configured or tested.
- Browser/mobile E2E: not performed.
- Formal WCAG audit: not performed.
- Production readiness: **not claimed**.

## Related documentation

- [Secure pipeline architecture](../../docs/architecture/youtube-knowledge-pipeline.md)
- [Worker API and setup](worker/README.md)
