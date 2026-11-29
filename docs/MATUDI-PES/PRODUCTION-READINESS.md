# MATUDI PES — Pre-Design & Production Readiness Gate

**Status:** Mandatory for every new website, application, digital product, and substantial redesign.  
**Owner:** MATUDI PES  
**Version:** 1.0.0

This gate must be completed **before visual design or implementation begins**. It is a planning and risk-classification checkpoint, not a claim that every production control must already be implemented before design. The selected controls must then be implemented and verified at the appropriate project stage.

## Gate 0 — Product discovery (before design)

- [ ] Define the problem, product purpose, target users, and measurable outcome.
- [ ] Identify primary user journeys, core features, and explicit non-goals.
- [ ] Define target platforms, browsers, devices, accessibility needs, and connectivity assumptions.
- [ ] Review relevant market leaders, direct competitors, and credible design/technical references.
- [ ] Record constraints: budget, timeline, team capability, hosting, third-party services, licensing, and operating costs.
- [ ] Define acceptance criteria and what evidence will prove the product works.
- [ ] Audit any existing repository, code, data, integrations, and deployment before changing an existing project.

## Gate 1 — Architecture, data, and security decisions

- [ ] Identify data collected, its sensitivity, purpose, retention, and who can access it.
- [ ] Decide whether accounts are needed; define authentication and account recovery.
- [ ] Define roles, permissions, ownership boundaries, and authorization checks.
- [ ] Decide where secrets and API credentials live; prohibit shipping private secrets to browser code or public repositories.
- [ ] Choose the data model, database, access rules, migrations, and data lifecycle.
- [ ] Identify exposed endpoints, abuse cases, threat boundaries, and required rate limits.
- [ ] Decide hosting, deployment, domain, HTTPS, environments, and rollback approach.
- [ ] Define logging, monitoring, alert ownership, backup frequency, recovery objectives, and restore testing.
- [ ] Determine whether payments, email delivery, uploads, external APIs, analytics, or other integrations are actually needed.
- [ ] Define privacy notices, consent, data deletion/export, and applicable legal requirements for the intended audience and jurisdictions.

## Gate 2 — The 14-layer readiness matrix

Mark each layer **Required**, **Optional**, or **Not applicable**, with a short reason. "Optional" does not mean forgotten: it means the product does not need that capability now. Reassess when scope or risk changes.

| # | Layer | What must be decided / verified |
|---|---|---|
| 1 | Authentication | Secure sign-up/sign-in, session lifecycle, password handling or trusted identity provider, recovery, and MFA where risk warrants it. |
| 2 | Authorization | Server/data-side permission enforcement, roles, ownership checks, and least privilege. Hiding a UI button is not authorization. |
| 3 | Secrets management | Keep API keys, service credentials, and passwords out of client bundles and source control; use server-side secret storage and rotation. |
| 4 | Hosting & infrastructure | Suitable, maintained hosting; environment separation; capacity, availability, deployment, and rollback plan. |
| 5 | Domain & HTTPS | Correct domain configuration, valid TLS/HTTPS, secure redirects, and secure cookie settings where relevant. |
| 6 | Rate limiting & abuse controls | Limits and abuse protections for public endpoints, authentication, expensive operations, and third-party API usage. |
| 7 | Logging | Useful structured application/security/error logs with privacy-aware redaction and no secrets or unnecessary personal data. |
| 8 | Monitoring & alerts | Health/error/performance monitoring, actionable alert thresholds, and a clear response owner/runbook. |
| 9 | Backup & recovery | Appropriate backup scope, frequency, retention, access protection, recovery objectives, and a tested restore procedure. |
| 10 | Payments | Only if money is collected: trusted provider, server-verified transactions/webhooks, idempotency, refunds, and reconciliation. Never trust client-reported payment success. |
| 11 | Email services | Only if needed: verified sender/domain, delivery monitoring, templates, bounce handling, and secure account/transactional flows. |
| 12 | Privacy & data protection | Clear privacy information, data minimization, lawful basis/consent where required, retention, deletion, export, and vendor review. |
| 13 | Database architecture | Correct schema, constraints, indexes, migrations, access policies, backups, integrity, and growth considerations. |
| 14 | UI/UX | Usable, accessible, responsive interface; clear states and feedback; tested core journeys and error handling. |

**Note:** The source video groups these as access protection, runtime protection, incident recovery, business services, and foundations. This checklist normalizes the list into 14 individually auditable layers. Logging and monitoring are distinct; database architecture and UI/UX are explicit foundation layers.

## Gate 3 — Design authorization

Design may begin when:
- [ ] Product brief and user journeys are sufficiently clear.
- [ ] Competitor/reference research is recorded or marked unnecessary with a reason.
- [ ] Data, identity, permissions, and secret-handling decisions are understood.
- [ ] A suitable architecture direction and integration map exist.
- [ ] The 14-layer matrix has an applicability decision and owner for each required layer.
- [ ] Risks, assumptions, dependencies, and acceptance criteria are documented.

The visual design must reflect real technical and security constraints. Do not design flows that imply capabilities the planned architecture cannot safely support.

## Gate 4 — Before production release

For every layer marked Required:
- [ ] Implementation is present in the correct layer (client, server, provider, or operations).
- [ ] Configuration is safe for production and does not expose secrets.
- [ ] Relevant positive, negative, permission, failure, and abuse cases have been tested.
- [ ] Evidence and remaining limitations are recorded.
- [ ] Backup restoration, alert delivery, payment verification, and email delivery are tested when applicable.

Run the MATUDI PES five-layer QA process as well: root-cause debugging, independent code review, risk-based security review, accessibility review, and real-browser/E2E testing when available.

## Required status report

For every project, record:

- **Required and verified:** evidence-backed checks that passed.
- **Required but incomplete:** blockers and owner/next action.
- **Not verified:** checks that could not be run, with reason.
- **Optional / not applicable:** concise justification.
- **Release decision:** Prototype, Beta, or Production-Ready.

Never label a project Production-Ready while a critical required control is incomplete or unverified. A checklist is not a substitute for a professional legal, compliance, or penetration-test assessment where one is required.
