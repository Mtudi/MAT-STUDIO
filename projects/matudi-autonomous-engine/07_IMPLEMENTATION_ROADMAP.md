# Implementation Roadmap

## Phase 0 — Specification validation
- Resolve gaps and contradictory requirements.
- Select one initial use case and define its threat model.
- Define typed contracts and acceptance tests.
- Exit: reviewed architecture, ADRs, test plan, and budget ceiling approved.

## Phase 1 — Minimal deterministic runtime
- Implement intake, state machine, task store, event log, and cancellation.
- Add one model adapter and one safe read-only tool.
- Validate structured outputs.
- Exit: resumable workflow with unit and integration tests.

## Phase 2 — Controlled tool execution
- Add permission gateway, idempotency, approval workflow, and sandbox.
- Add read/write separation and audit events.
- Exit: no unauthorized tool call in security tests; no duplicate side effect in retry tests.

## Phase 3 — Verification and recovery
- Add independent verifier, checkpoints, bounded retries, circuit breakers, and failure injection.
- Exit: documented resilience matrix passes.

## Phase 4 — Multi-worker orchestration
- Introduce specialist workers only where baseline results justify them.
- Add parallel execution only for independent tasks.
- Exit: measurable improvement in success, latency, or cost without unacceptable risk.

## Phase 5 — Evaluation and optimization
- Run fixed benchmark suite.
- Optimize routing, caching, context selection, and model choice.
- Keep quality and safety thresholds as hard constraints.
- Exit: reproducible performance report and rollback path.

## Phase 6 — Production readiness
Complete MATUDI PES classification and QA gates. Add monitoring, backups, recovery drills, privacy controls, deployment controls, and operational documentation as required by the chosen deployment environment.

## Anti-overengineering rule
Do not implement a vector database, multi-agent swarm, complex memory hierarchy, or multiple model providers until a concrete use case and evaluation demonstrate the need.

## Release discipline
Use versioned specs, architecture decision records, reviewed diffs, staging, rollback, and explicit approval for public release or production deployment. A completed phase is not proof that the whole product is production-ready.
