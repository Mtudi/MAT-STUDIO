---
name: MATUDI Build Pipeline
description: Start the full eight-agent MATUDI engineering pipeline for the current user request.
agent: MATUDI Orchestrator
---

Take the user's latest request as the project brief and execute the MATUDI eight-agent pipeline.

Mandatory sequence:
1. MATUDI Orchestrator — clarify scope, assumptions, acceptance criteria, and approvals.
2. MATUDI Product Researcher — requirements, users, research, and prioritization.
3. MATUDI System Architect — architecture, data model, interfaces, and security boundaries.
4. MATUDI UX UI Designer — screen map, design system, responsive and accessibility specification.
5. MATUDI Frontend Engineer — implement the frontend against approved contracts.
6. MATUDI Backend Engineer — implement APIs, persistence, and integrations against approved contracts.
7. MATUDI QA Security Engineer — independently test and report actual evidence.
8. MATUDI Code Review Release — review the complete diff and prepare a PR/release candidate.

Do not skip a stage. Frontend and backend may work in parallel only after the architecture and contracts are stable. Return to the orchestrator after each stage for reconciliation.

For substantial software projects, target at least 500 meaningful source-code lines across application modules and tests when justified by scope. Do not inflate line counts with blank lines, comments, duplication, or dead code. Report measured LOC and counting method.

The final deliverable must include working source code, setup documentation, environment-variable examples without secrets, tests, CI configuration where appropriate, a preview or PR link if actually available, and an honest list of limitations. Do not merge or deploy to production without the user's approval.
