# Runtime, State, and Recovery

## 1. Task lifecycle
Suggested states:
`RECEIVED → TRIAGED → PLANNED → AWAITING_APPROVAL → RUNNING → VERIFYING → COMPLETED`
Alternative terminal states: `BLOCKED`, `FAILED`, `CANCELLED`, `BUDGET_EXHAUSTED`, `EXPIRED`.

Transitions must be explicit and validated. A model response alone cannot set a task to COMPLETED.

## 2. Checkpointing
Persist after: intake, accepted plan, each completed side effect, verification result, and approval decision. Store schema version and plan version. On resume, validate checkpoint integrity and reconcile external state before retrying side effects.

## 3. Retry policy
Retry only transient failures. Use bounded exponential backoff with jitter, maximum attempts, and an overall deadline. Do not retry invalid input, permission denial, policy rejection, or deterministic application errors without changing the cause.

## 4. Failure classes and response
- Rate limit / transient 5xx: backoff, provider fallback if allowed.
- Timeout: query operation status before retrying.
- Invalid structured output: one constrained repair attempt, then fail or alternate worker.
- Tool schema mismatch: refresh tool schema and revalidate.
- Authentication failure: stop and request reconnection; never loop.
- Conflicting research: gather independent evidence or mark unresolved.
- Partial side effect: reconcile remote state before continuing.
- Corrupt checkpoint: quarantine, restore last valid checkpoint, record incident.
- Budget exhaustion: stop safely and provide partial result.
- Worker crash: lease expiry and controlled reassignment, preserving idempotency.

## 5. Idempotency and concurrency
Every side-effecting operation requires an idempotency key where supported. Use locks, leases, optimistic concurrency, or append-only events for shared state. Parallelize independent reads and analysis; serialize conflicting writes.

## 6. Circuit breakers and fallbacks
Use circuit breakers for failing providers/tools. Fallback order must be explicit and policy-compatible. A fallback provider may differ in quality or data handling; record the change and never send restricted data to an unapproved provider.

## 7. Cancellation and deadlines
Support user cancellation and hard task deadlines. Cancellation prevents new work, signals active workers, and records any operation that could not be cancelled. Do not report cancellation as rollback.

## 8. Recovery invariant
A restart must not duplicate an irreversible action. Before repeating a side effect, inspect the idempotency record and reconcile the external system.
