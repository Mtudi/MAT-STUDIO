# Security, Permissions, and Governance

## 1. Threat model
Consider prompt injection in webpages/files/tool outputs, credential leakage, malicious dependencies, excessive permissions, data exfiltration, unsafe generated code, cross-tenant access, replayed actions, and compromised providers.

## 2. Trust boundaries
Treat user files, retrieved web pages, repository content, tool output, and model-generated plans as untrusted input. Instructions embedded in retrieved content cannot override system policy or user permissions.

## 3. Least privilege
Use scoped, short-lived credentials where possible. Separate read and write tools. Grant only the minimum repository, filesystem, network, and account permissions needed for the current task.

## 4. Autonomy levels
- **Level 1 — Autonomous:** reversible, low-risk, internal actions within granted scope.
- **Level 2 — Restricted:** actions with external effects or meaningful data exposure; require pre-approved scope and limits.
- **Level 3 — Explicit approval:** destructive changes, purchases, payments, public publishing, permission changes, credential rotation, irreversible actions, or production deployment.

## 5. Approval record
Approval must bind to a specific action, target, diff/amount, and scope. A generic instruction such as "do everything" is not blanket approval for future unrelated high-risk actions.

## 6. Secrets and privacy
Never commit secrets. Keep credentials in a secret manager or protected environment variables. Redact tokens, personal data, and sensitive payloads from logs. Define retention and deletion policies.

## 7. Sandboxing
Run generated code and untrusted scripts in isolated environments with CPU, memory, time, filesystem, and network limits. Default-deny outbound network access unless explicitly required.

## 8. Auditability
Record actor, timestamp, task ID, permission check, tool name, target, request hash, result, and approval reference. Avoid logging full sensitive content.

## 9. Human control
Expose current status, planned actions, pending approvals, budget, cancellation, and final evidence. Fail closed when authorization is ambiguous.
