# Research Notes and Technology Evaluation

## Research status
This document is an evaluation agenda, not a completed benchmark or exhaustive literature review. Framework capabilities and maintenance status change; verify official documentation and repository activity on the date of evaluation.

## Candidates to compare
- **LangGraph:** stateful graph orchestration, checkpoints, human-in-the-loop patterns, and durable execution.
- **OpenAI Agents SDK:** agent handoffs, tools, guardrails, and tracing in the OpenAI ecosystem.
- **CrewAI:** role-oriented agents and Flow-based orchestration.
- **Microsoft Agent Framework:** Microsoft's current agent and workflow direction; verify current migration guidance and maturity.
- **Custom deterministic state machine:** lowest abstraction and maximum control, but more engineering responsibility.

## Questions to answer
1. Can the framework persist and resume long-running jobs?
2. Can it guarantee or support idempotent tool execution?
3. How are human approvals represented and enforced?
4. Can provider adapters be replaced without rewriting business logic?
5. What tracing, replay, and debugging capabilities exist?
6. How are concurrency, cancellation, retries, and timeouts handled?
7. What is the operational footprint and learning curve?
8. Which features are stable, preview, deprecated, or vendor-specific?
9. What is the license and deployment model?
10. Does it measurably outperform a simpler baseline on our task set?

## Evidence protocol
For each claim, record: source URL, publisher, retrieval date, relevant version, exact capability, limitations, and whether the claim is official documentation, repository evidence, independent report, or community opinion. Prefer official docs and source repositories for capability/status claims. Use Reddit, Stack Overflow, YouTube, and X to discover operational experience and failure reports—not as sole proof of API behavior.

## Scoring rubric
Score 1–5 for: workflow control, durability, recovery, provider neutrality, observability, security controls, developer experience, deployment flexibility, maintenance risk, and total cost of ownership. Explain each score and confidence. Do not sum scores mechanically if a critical requirement fails.

## Decision rule
Select the simplest option that satisfies mandatory requirements and passes the prototype tests. Record the decision in an ADR with alternatives, trade-offs, evidence, date, and reconsideration triggers.

## Known caution
A framework's existence or feature list does not prove the feature works for our workload. Build a small vertical slice and test outage, resume, cancellation, permissions, and partial side effects before committing to a framework.
