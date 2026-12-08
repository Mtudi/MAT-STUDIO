# Evaluation, QA, and Acceptance Criteria

## 1. Baselines
Run comparable tasks against:
1. Single model call, no tools.
2. Single agent with tools.
3. Sequential workflow.
4. Hierarchical multi-worker workflow.
5. Parallel workflow where tasks are independent.

Use the same task set, model budget, tool access, and evaluation rubric. Report variance and sample size.

## 2. Metrics
- Task success rate against independently checked criteria.
- Critical error rate and severity.
- Human intervention rate.
- End-to-end latency (median and p95).
- Cost per successful task, including model and tool costs.
- Retry and recovery success rates.
- Duplicate side-effect rate (target zero).
- Policy/permission violation rate (target zero).
- Evidence coverage and citation correctness.
- User-rated usefulness, tracked separately from objective correctness.

## 3. Test categories
- Unit tests: schemas, state transitions, policy checks, retry logic.
- Integration tests: model adapters, tool gateway, persistence.
- End-to-end tests: representative tasks from intake to delivery.
- Security tests: prompt injection, permission escalation, secret leakage, path traversal, unsafe code execution.
- Resilience tests: provider outage, rate limit, timeout, malformed output, tool failure, process restart, partial side effect, budget exhaustion.
- Concurrency tests: duplicate jobs, conflicting writes, worker lease expiry.
- Accessibility and UI tests if a user interface is built.

## 4. Failure injection matrix
For each injected failure, specify expected state, recovery action, maximum retries, whether user approval is required, and evidence that no duplicate side effect occurred.

## 5. Acceptance gates
A prototype is acceptable only when:
- State transitions are deterministic and tested.
- Tool calls are permission-checked.
- Side effects are idempotent or reconciled.
- Budget and deadline limits are enforced.
- Failure injection tests pass for declared supported cases.
- No critical security issue remains open.
- Results distinguish actual tests from simulations.
- Baselines demonstrate that added multi-agent complexity provides measurable benefit.

## 6. MATUDI PES alignment
Classify production layers as Required / Optional / Not Applicable: UI/UX, database, authentication, authorization, secrets, hosting, HTTPS, rate limiting, logging, backups, recovery, monitoring, compliance/privacy, deployment.

QA gates: debugging/root-cause analysis, independent code review, security review, accessibility, browser/E2E where applicable and available.

## 7. Reporting
Publish raw task set, environment, model/provider versions, prompts, tool versions, sample size, scoring rubric, failures, and confidence intervals. Never call a benchmark "proof" based on one successful run.
