# MATUDI PES — Changelog

All notable changes to the MATUDI Professional Execution Standard are recorded here.

## 1.2.0 — 2026-11-29
- Added mandatory Pre-Design & Production Readiness Gate for all new websites, applications, digital products, and substantial redesigns.
- Added a documented 14-layer readiness matrix covering identity, permissions, secrets, infrastructure, HTTPS, abuse controls, logs, monitoring, recovery, payments, email, privacy, database architecture, and UI/UX.
- Required applicability classification (Required / Optional / Not applicable) before design, with reasons and owners.
- Added a production-release recheck with evidence and Prototype / Beta / Production-Ready status; optional services such as payments and email are conditional, not universal blockers.
- Updated the project starter and repository index to make the gate part of every project's default workflow.

## 1.1.0 — 2026-11-27
- Added five-layer QA gates: systematic root-cause debugging, independent code review, risk-based security review, accessibility review, and real-browser/E2E testing.
- Established Playwright as the preferred browser automation path when an executable runtime is available.
- Clarified that CodeRabbit and Trail of Bits tools are optional and must not be claimed as active unless actually available and run.
- Added tool compatibility, licensing, evidence, and release-gate requirements.
- Added the operational QUALITY-GATES.md checklist and updated the project starter.

## 1.0.0 — 2026-11-27
- Established MATUDI PES as the default professional execution framework.
- Added mandatory pre-flight audit and research before implementation.
- Defined design, engineering, motion, accessibility, performance, and QA requirements.
- Added honest test reporting: verified, not verified, and known limitations.
- Added safety rules for destructive, security-sensitive, and paid actions.
- Added continuous-improvement workflow so explicit new standards are incorporated and versioned.
- Required each project to have a project-specific brief and acceptance criteria.
