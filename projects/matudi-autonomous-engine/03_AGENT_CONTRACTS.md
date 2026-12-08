# Worker and Agent Contracts

## 1. Contract-first design
A worker is a bounded capability, not an autonomous process with unrestricted authority. Every worker receives a task envelope and returns a typed result. The orchestrator validates the result before changing state.

## 2. Task envelope
```json
{
  "task_id": "uuid",
  "parent_task_id": null,
  "objective": "Specific bounded outcome",
  "inputs": {},
  "constraints": {"deadline": null, "token_budget": 0},
  "permissions": ["read:repository"],
  "acceptance_criteria": ["criterion 1"],
  "expected_output_schema": "TaskResult.v1",
  "idempotency_key": "stable-key"
}
```

## 3. Result envelope
```json
{
  "task_id": "uuid",
  "status": "succeeded|failed|blocked|needs_approval",
  "output": {},
  "evidence": [],
  "tests": [],
  "resource_usage": {"input_tokens": 0, "output_tokens": 0, "latency_ms": 0},
  "errors": [],
  "next_recommendation": null
}
```

## 4. Logical roles
- **Intake:** extracts objective, constraints, assumptions, risk, and missing information.
- **Research:** gathers relevant evidence; records source URL, publisher, date, claim supported, and confidence.
- **Architect / Planner:** decomposes the objective into dependencies, tasks, and acceptance criteria.
- **Executor:** performs one bounded task through approved tools.
- **Verifier / QA:** checks deliverables independently against criteria.
- **Security reviewer:** inspects permissions, data exposure, injection risks, and side effects.
- **Optimizer:** analyzes measured cost, latency, and quality; proposes changes but cannot deploy policy changes.
- **Reporter:** summarizes completed work, evidence, costs, and remaining uncertainty.

## 5. Role separation rules
- Research must not treat search snippets as definitive evidence.
- Planner cannot grant permissions.
- Executor cannot approve its own high-risk action.
- Verifier should not merely repeat the executor's reasoning; use tests, schemas, diffs, or independent sources.
- Optimizer may propose prompt/model/workflow changes; changes require evaluation before promotion.
- Reporter must distinguish planned, attempted, completed, and verified actions.

## 6. Delegation policy
A parent task may spawn children only when each child has a unique objective, bounded inputs, explicit output schema, and measurable completion condition. Enforce maximum depth, worker count, concurrency, and aggregate budget.

## 7. Conflict resolution
When workers disagree: preserve both claims, compare evidence quality and freshness, request a targeted verification, and escalate unresolved high-impact conflicts. Do not silently average incompatible conclusions.
