# NOIR Phase 0 — Repository and Deployment Audit

**Date:** 2026-12-31  
**Repository:** `Mtudi/MAT-STUDIO`  
**Base:** `main` at `5e2fc03ebc4159705d40d82fbe160f723dfb7339`  
**Audit branch:** `audit/noir-phase0-deployment-2026-12-31`  
**Scope:** Read-only source and CI inspection. No production workflow or application code changed in this phase.

## 1. Executive result

- The repository default branch is `main`; the inspected HEAD is identical to the supplied baseline commit.
- The repository contains 20 directories under `projects/`, not only the seven directories referenced by the current GitHub Pages workflows.
- Three workflows independently deploy artifacts to the same GitHub Pages environment: `deploy-portfolio.yml`, `deploy-pixel-fire.yml`, and `deploy-english-one-idea.yml`. The legacy `noir-preview-pages.yml` also deploys there and is triggered on every push to `main`.
- These workflows do not share one repository-wide deployment concurrency group. They can therefore race and replace the same Pages publication with different, incomplete artifacts.
- In the latest inspected run set on 2026-12-31, `deploy-portfolio.yml` completed successfully, `noir-preview-pages.yml` was cancelled, and `quality.yml` passed. This is direct evidence of cancellation in the observed run set; it is not proof that every cancellation has the same cause.
- The safe direction is one coordinated Pages publisher that assembles all intended public routes into one artifact. The route manifest must be derived from the actual intended public URLs and verified against the existing inventory before old publishers are disabled.

## 2. Repository baseline

| Item | Observed |
|---|---|
| Default branch | `main` |
| Baseline / HEAD | `5e2fc03ebc4159705d40d82fbe160f723dfb7339` |
| Comparison | Identical; 0 commits ahead/behind |
| Repository visibility | Public |
| Audit branch | `audit/noir-phase0-deployment-2026-12-31` |
| Production changes | None |

## 3. GitHub Pages workflow map

| Workflow | Trigger | Artifact contents | Concurrency group |
|---|---|---|---|
| `deploy-portfolio.yml` | main push with selected portfolio/NOIR/calculator paths; manual | `/portfolio`, `/noir-preview`, `/calculator` | `matudi-combined-pages` |
| `noir-preview-pages.yml` | every push to main; manual | `/portfolio`, `/noir-preview` | `matudi-combined-pages` |
| `deploy-pixel-fire.yml` | selected Pixel Fire paths; manual | `/projects/pixel-fire*`; root redirect to Pixel Fire Studio | `pixel-fire-pages` |
| `deploy-english-one-idea.yml` | English One Idea paths; manual | English One Idea copied to the Pages root | `english-one-idea-pages` |

### Confirmed architectural defects

1. **Multiple publishers for one Pages target.** Each deployment uploads a full site artifact. A later deployment can replace files published by a previous workflow.
2. **Concurrency is not global.** The three independent groups do not serialize deployments against each other. The two combined workflows share a group, but the Pixel Fire and English workflows do not.
3. **Unconditional legacy trigger.** `noir-preview-pages.yml` runs on every push to `main`, even when the changed files are unrelated to NOIR.
4. **Artifact content differs by workflow.** The NOIR workflow omits Calculator; the portfolio workflow includes it. Pixel Fire and English publish different artifact roots.
5. **Root-path collision.** Pixel Fire publishes a redirect at the Pages root; English One Idea publishes its app at the Pages root. These cannot both own the same root path in a single publication.
6. **No complete route manifest.** Current workflow artifacts do not consistently include the full project inventory documented in `docs/PROJECT-INVENTORY.md`.

## 4. Project inventory scope

The `projects/` directory currently contains 19 project directories:

`ai-workspace`, `bugatti-atelier`, `bugatti-personal-preview`, `calculator`, `chess-lab`, `christmas`, `deutsch`, `english-one-idea`, `faceted-raven`, `matsong`, `matudi-2d-animation-studio`, `matudi-autonomous-engine`, `matudi-digital-chaos`, `matudi-official-portfolio`, `noir-preview`, `pixel-fire-original`, `pixel-fire-studio`, `pixel-fire`, `portfolio`, `xi`.

The directory listing returned 20 entries.

The existing workflows directly reference these deployment sources:
- `projects/matudi-official-portfolio/working`
- `projects/noir-preview`
- `projects/calculator`
- `projects/pixel-fire`
- `projects/pixel-fire-original`
- `projects/pixel-fire-studio`
- `projects/english-one-idea`

This is a list of workflow inputs, not a claim that these are the only live products. `docs/PROJECT-INVENTORY.md` and `docs/DEPLOYMENT-STRATEGY.md` describe additional canonical routes and hosting arrangements and must be reconciled before changing production routing.

## 5. NOIR source review

Inspected:
- `projects/noir-preview/index.html`
- `projects/noir-preview/script.js`
- `projects/noir-preview/style.css`
- `projects/noir-preview/sw.js`
- `projects/noir-preview/manifest.webmanifest`

### Findings from source inspection

| Priority | Finding | Evidence / consequence |
|---|---|---|
| P0 | Persisted state is accepted with a shallow merge and no schema validation | Invalid but parseable LocalStorage data can leave expected arrays/objects with unexpected types and cause render-time failures. |
| P0 | Reset and restore write directly to the active key | There is no transactional rollback if persistence fails; restore reports success after calling a persistence function that only alerts on failure. |
| P1 | Multiple tabs have no storage-event reconciliation or conflict strategy | Concurrent edits can overwrite each other; last writer wins. |
| P1 | Task IDs use `Date.now()` | Two tasks created within the same millisecond can receive the same ID and cause ambiguous toggle/delete behavior. |
| P1 | Timer is decrement-based `setInterval` | Background throttling and suspended tabs can make elapsed time inaccurate; it is not based on a monotonic deadline. |
| P1 | Timer state is memory-only | Refreshing or closing the page resets an active session. |
| P1 | Study and fitness input validation is incomplete | UI limits exist, but malformed imported or stored state needs centralized validation. |
| P1 | Backup validation does not enforce every field used by rendering | Imported values such as labels and task metadata should be normalized and validated before replacing current state. |
| P2 | Service worker cache is versioned manually and uses broad cache cleanup by `noir-` prefix | Activation deletes every same-prefix cache in the origin scope, which can affect another same-origin app if it uses that prefix. |
| P2 | Google Fonts are remote dependencies | The app is not fully offline on a cold cache; the service worker intentionally skips cross-origin requests. |
| P2 | The UI uses English-only content | Bilingual Arabic/English support is not currently implemented. |

These are code-review findings, not all reproduced runtime failures. No user LocalStorage was accessed.

## 6. Existing automated quality gate

The current `quality.yml` runs `scripts/check-static-html.mjs`. That script checks:
- duplicate HTML IDs;
- syntax of inline JavaScript blocks.

It does **not** execute NOIR application logic, test LocalStorage migrations, exercise import/export, verify multi-tab behavior, test the timer, run accessibility checks, or run browser E2E tests.

The latest inspected `quality.yml` run for the baseline commit succeeded. This confirms only that the configured static checks passed.

## 7. Required Phase 1 actions

1. Create an authoritative deployment route manifest from the current public URLs, `docs/PROJECT-INVENTORY.md`, and `docs/DEPLOYMENT-STRATEGY.md`.
2. Resolve root ownership for English One Idea and Pixel Fire Studio by moving them to explicit subpaths in the assembled artifact, while preserving documented public paths where feasible.
3. Build one complete Pages artifact containing every approved route.
4. Use one shared concurrency group for the single Pages publisher.
5. Retire the other Pages publishing workflows only after the consolidated workflow is verified on the audit branch.
6. Add route-existence smoke tests for every manifest entry.
7. Keep the existing public production deployment unchanged until branch checks and route tests pass.


## 9. Phase 1 implementation on the audit branch

The following changes are included in the open pull request:
- Added `projects/noir-preview/noir-core.js`: dependency-free state normalization, safe LocalStorage load/save, unique task ID generation, strict backup validation, and deadline timer arithmetic.
- Existing unversioned NOIR state is normalized on load. Invalid entries are filtered; malformed JSON is preserved once under `noir-os-v1:corrupt-backup` before safe defaults are used.
- Added `projects/noir-preview/noir-core.test.cjs` with eight Node built-in tests.
- Updated the app to load the core before its UI script, reconcile changes from other tabs, persist paused timer state, calculate elapsed timer time from a deadline, and verify storage writes before declaring backup restore successful.
- Updated the service worker cache to `noir-os-v6`, include the core module, and delete only caches in the `noir-os-` namespace.
- Extended `quality.yml` to syntax-check both external NOIR scripts and run the NOIR core tests.

### Known implementation limitation
Cross-tab synchronization is last-writer-wins. It refreshes tabs when another tab writes, but it does not implement conflict-free merging or edit locking. This is an explicit lightweight policy, not a distributed transaction system.

### Deployment workflow decision
The Pages workflows have **not** been consolidated or disabled. The inventory documents several Vercel-canonical applications, while the Pages workflows publish different full-site artifacts to the same Pages target and disagree about root ownership. A safe consolidation requires a provider-aware route manifest and route-preservation tests. The current PR deliberately avoids changing production publication behavior until that map is proven.

## 10. Verification status

| Gate | Status |
|---|---|
| Repository metadata and baseline comparison | PASS |
| Workflow source inspection | PASS |
| Recent Actions run inspection | PASS — observed success/cancellation states |
| NOIR source review | PASS — static review only |
| JavaScript runtime tests | NOT RUN |
| Browser / E2E | NOT RUN |
| LocalStorage migration and recovery tests | NOT RUN |
| Accessibility audit | NOT RUN |
| Security testing | NOT RUN |
| Live public route verification | NOT RUN |

**Release status:** NOT PRODUCTION READY. No production files or workflows were changed in Phase 0.
