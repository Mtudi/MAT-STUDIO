# MATUDI PES — Project Starter

Use this checklist at the start of every new project or major project phase.

## Before design — mandatory gate
- Read the latest STANDARD.md, CHANGELOG.md, QUALITY-GATES.md, and PRODUCTION-READINESS.md.
- Define the problem, audience, product purpose, primary journeys, scope, and non-goals.
- Research relevant global leaders, direct competitors, design references, and technical documentation when useful.
- Identify target platforms, devices, browsers, accessibility needs, budget, and operating constraints.
- Classify data and decide authentication, authorization, secret handling, database, hosting, integrations, privacy, and abuse controls.
- Complete the 14-layer readiness matrix in PRODUCTION-READINESS.md: mark each Required / Optional / Not applicable, explain why, and assign an owner/next action.
- Record architecture direction, dependencies, risks, acceptance criteria, and test plan.
- Do not begin visual design or implementation while critical product, data, permission, or architecture decisions remain unresolved.

## Before implementation
- Inspect the current repository/files and preserve existing work.
- Write or update the project brief using PROJECT-BRIEF-TEMPLATE.md.
- Confirm the design direction reflects the real architecture and security constraints.
- Choose the simplest suitable architecture and implementation plan.

## During implementation
- Follow the approved project identity and design direction.
- Keep code maintainable and dependencies justified.
- Make controls functional and states understandable.
- Implement every required readiness layer in the correct system boundary (client, server, provider, or operations).
- Optimize mobile responsiveness, motion, accessibility, and resource use.
- Keep a short list of decisions, risks, and discovered issues.
- When a defect appears, reproduce and trace root cause before changing code.

## Before delivery — required quality gates
- Revisit every layer marked Required in PRODUCTION-READINESS.md; verify its implementation and record evidence.
- Run syntax, lint, type, and build checks that fit the stack.
- Review the complete change set for correctness, security, maintainability, and regressions.
- Run security checks appropriate to the app, auth model, dependencies, and CI workflows.
- Test accessibility: semantic structure, keyboard, focus, labels, contrast, zoom/reflow, reduced motion.
- Run Playwright browser/E2E checks for primary flows when the runtime is available.
- Check responsive layouts and touch behavior at realistic viewport sizes.
- Test key error, empty, loading, and edge states.
- Review performance and resource cleanup.
- Fix issues and rerun failed and impacted checks.
- Record passed, failed, skipped gates and reasons in the delivery report.
- Report verified, not verified, and known limitations honestly.
- Classify the release as Prototype, Beta, or Production-Ready. Do not use Production-Ready while a critical required control is incomplete or unverified.
- Provide the live preview/source link when available.

## Continuous updates
When the user explicitly asks to add a rule to MATUDI PES:
1. Update STANDARD.md.
2. Add a dated entry to CHANGELOG.md.
3. Update the version when the change is meaningful.
4. Update related checklists or guidance documents.
5. Verify the committed files.
6. Apply the new rule to future work.
