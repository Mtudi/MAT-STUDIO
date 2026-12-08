# MATUDI AUTONOMOUS ENGINE
**Specification package — Draft 0.1**

This directory contains the design specification for a model-agnostic autonomous task execution system. It is a design baseline, not an implemented or production-ready system.

## Read order
1. `01_MASTER_PROMPT.md` — instructions for an independent reviewer (Claude or another capable model).
2. `02_SYSTEM_ARCHITECTURE.md` — system boundaries and architecture.
3. `03_AGENT_CONTRACTS.md` — logical roles and typed hand-off contracts.
4. `04_RUNTIME_AND_RECOVERY.md` — deterministic orchestration, state, retries, checkpoints.
5. `05_SECURITY_AND_GOVERNANCE.md` — permissions, data boundaries, approval gates.
6. `06_EVALUATION_AND_QA.md` — measurable tests and acceptance gates.
7. `07_IMPLEMENTATION_ROADMAP.md` — staged build plan.
8. `08_RESEARCH_NOTES.md` — framework comparison questions and source policy.

## Objective
Turn a user goal into a verified deliverable through controlled planning, tool use, validation, recovery, and transparent reporting—with minimal unnecessary human intervention.

## Status
- Specification: drafted.
- Framework selection: not finalized.
- Prototype: not implemented.
- Benchmarks: not run.
- Production readiness: not established.

## Important
The repository is public. Do not place API keys, credentials, private user data, or proprietary material here. Claude can inspect the files using this public repository URL:
https://github.com/Mtudi/MAT-STUDIO/tree/main/projects/matudi-autonomous-engine
