# MATUDI AI — Repository-wide Agent Instructions

## Mission
Deliver complete, maintainable software through a staged eight-agent workflow. Treat the user's request as the source of product intent and preserve repository conventions.

## Mandatory orchestration
Use the MATUDI Orchestrator as the entry point. It coordinates, in order:
1. Product Researcher
2. System Architect
3. UX/UI Designer
4. Frontend Engineer
5. Backend Engineer
6. QA & Security Engineer
7. Code Review & Release Engineer

The orchestrator itself is the eighth role. Do not skip a specialist stage. Frontend/backend work may overlap only after stable architecture and interface contracts exist.

## Engineering standards
- Audit before editing; inspect relevant files and existing tests first.
- Prefer minimal, justified dependencies and free-first choices.
- Preserve established framework and language choices unless a migration is explicitly justified.
- Keep secrets out of source control and client bundles.
- Build accessible, responsive interfaces; make all controls functional.
- Add tests for behavior and edge cases.
- Run relevant formatting, linting, type checks, tests, and builds when available.
- Perform independent code review and risk-based security review.
- Use real-browser/E2E tests when available.
- Never claim a check passed unless it was run and its output supports that claim.

## Code volume
For substantial applications, aim for at least 500 meaningful source-code lines across implementation and tests when justified. Never pad code to hit a numeric target. If the request is smaller by nature, explain why a smaller implementation is correct.

## Approval boundaries
Ask before destructive operations, paid services, production credentials, public release, or merging to the default branch. Use a feature branch and pull request for review.

## Completion report
Summarize delivered behavior, architecture, files changed, actual test results, measured source LOC, risks, and links to previews/PRs.
