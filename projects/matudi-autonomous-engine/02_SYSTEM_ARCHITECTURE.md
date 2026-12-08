# System Architecture

## 1. System boundary
The engine accepts a task request, optional files/context, permissions, budget, and deadline. It returns a deliverable plus evidence, execution history, cost summary, and unresolved limitations.

It does not inherently guarantee correctness, unrestricted autonomy, or self-improvement. Reliability comes from constrained workflows, tool validation, persistence, and independent evaluation.

## 2. Logical layers
1. **User interface / API** — receives requests and exposes status, approvals, cancellation, and results.
2. **Intake & policy** — normalizes the request, classifies risk, identifies missing inputs, and establishes limits.
3. **Orchestrator** — deterministic state machine controlling task transitions.
4. **Planning & reasoning workers** — produce structured plans and resolve bounded subproblems.
5. **Tool gateway** — validates permissions and schemas before invoking external tools.
6. **Execution workers** — perform bounded tasks, preferably idempotently.
7. **Verification** — checks outputs against acceptance criteria using independent methods where possible.
8. **Persistence & event log** — stores state, checkpoints, tool results, decisions, and audit events.
9. **Observability & evaluation** — records latency, cost, retries, failures, quality, and intervention.

## 3. Control-plane principle
The orchestrator owns task state and permissions. A model may recommend the next action, but it cannot directly mutate workflow state or bypass the tool gateway. State transitions are validated by code.

## 4. Execution loop
`OBSERVE → UNDERSTAND → PLAN → AUTHORIZE → EXECUTE → VERIFY → ADAPT → DELIVER`

Each iteration must have a stop condition: task complete, budget exhausted, deadline reached, approval required, irrecoverable failure, or insufficient information.

## 5. Topology options
- **Single agent + tools:** baseline; low coordination overhead.
- **Sequential specialists:** clear stages and hand-offs.
- **Hierarchical:** orchestrator delegates bounded subtasks to workers.
- **Parallel:** only for independent work; requires conflict handling and deterministic merge.
- **Event-driven:** useful for long-running jobs and asynchronous external events.

Choose the least complex topology meeting measured quality, latency, reliability, and cost targets.

## 6. Logical roles, not mandatory processes
Intake, research, planning, execution, QA, security review, and reporting are responsibilities. They need not each be a separate agent or model call. Promote a role to an independent worker only when isolation, parallelism, specialization, or measurable quality gain justifies it.

## 7. Provider abstraction
Define a provider-neutral interface for model calls: model identifier, messages, structured output schema, tool-call proposal, token usage, latency, finish reason, and error. Provider-specific features must be capability-detected and have fallbacks.

## 8. Persistence
Persist task state, plan version, completed task IDs, checkpoints, tool results, approvals, and idempotency keys. A restart must resume from the last valid checkpoint without repeating unsafe side effects.

## 9. Design constraints
- No unbounded agent-to-agent loops.
- No uncontrolled recursive delegation.
- No parallel writes to shared mutable state without locks or conflict resolution.
- No hidden side effects inside verification.
- No model-generated code executed outside a sandbox.
- Every task has an owner, deadline, budget, expected output, and verification method.
