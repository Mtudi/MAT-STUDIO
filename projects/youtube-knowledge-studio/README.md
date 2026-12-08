# MATUDI YouTube Knowledge Studio

A lightweight, mobile-first workspace for preparing source-backed YouTube case studies for the MAT-STUDIO knowledge base.

## MVP scope

This first version is a static, dependency-free browser app:
- Validates and canonicalizes YouTube video URLs.
- Captures source metadata and transcript text supplied by the user.
- Builds a structured analysis prompt for use in ChatGPT.
- Provides editable case-study sections and a live Markdown preview.
- Copies or downloads the Markdown artifact.

## Current integration boundary

The browser app does **not** call TubeAlfred or an AI provider directly. TubeAlfred has a separate REST API for application developers, but this repository does not yet have a configured API key or backend deployment. Therefore, the current workflow remains:
1. Paste a YouTube URL into the studio.
2. Retrieve metadata/transcript through the connected TubeAlfred workflow in ChatGPT.
3. Paste the transcript and source facts into the studio.
4. Use **Prepare AI prompt** and submit it in ChatGPT for analysis.
5. Review the generated case study, then copy/download it.
6. Add the reviewed Markdown to `docs/knowledge/youtube/` using the GitHub workflow.

No GitHub token, AI provider key, or TubeAlfred credential is stored in browser code. No transcript is uploaded by the static app. Browser local storage is not used.

## Planned secure integration

The backend implementation scaffold now lives in `worker/` and its deployment configuration is `wrangler.jsonc`. It is not deployed. The proposed backend design is documented in [YouTube Knowledge Pipeline Architecture](../../docs/architecture/youtube-knowledge-pipeline.md). It specifies:
- Cloudflare Workers + Static Assets for one frontend/backend origin.
- Cloudflare Access authentication and server-side secret storage.
- TubeAlfred REST for transcript retrieval.
- Gemini Developer API behind an AI-provider adapter.
- A repository-scoped GitHub App for draft-branch commits and pull requests.
- Human review before any GitHub write; no direct writes to `main`.

The backend is **not implemented or deployed**. Setup requires provider keys, Cloudflare Access configuration, and a GitHub App installation. Never paste keys into chat or commit them.

## Run locally

Open `public/index.html` in a modern browser. The `public/` folder is the deployment asset root; Worker source and configuration stay outside it. No build step, package manager, or external dependency is required.

## MATUDI PES readiness classification

| Layer | Classification | MVP decision |
|---|---|---|
| UI/UX | Required | Responsive form and preview |
| Database | N/A | No persistent server data; user exports Markdown |
| Authentication | N/A | Current local-only MVP has no account or private server operation |
| Authorization | N/A | No protected resource is accessed |
| Secrets | Required | No secrets in client; no secret-bearing integration |
| Hosting | Optional | Static hosting can be added after review |
| HTTPS | Required if hosted | Use HTTPS on any public host |
| Rate limiting | N/A | No backend endpoint |
| Logs | Optional | No telemetry or remote logging |
| Backups | Optional | Exported Markdown is versioned in GitHub by the user |
| Recovery | Optional | Reopen the source transcript and rebuild the draft |
| Monitoring | N/A | No server-side service |
| Compliance/privacy | Required | No automatic upload; warn users not to paste private data |
| Deployment | Optional | Not deployed by this change |

## QA status

- Source review: completed for this isolated static MVP.
- JavaScript syntax and interaction checks: pending local validation.
- Browser matrix and mobile device testing: not yet performed.
- Accessibility: semantic labels, visible focus, keyboard operation and live status are implemented; formal WCAG audit pending.
- Security: no external dependencies, no credential fields, no remote API calls; input rendering uses text nodes / escaped Markdown.
- Production readiness: **not claimed**.
