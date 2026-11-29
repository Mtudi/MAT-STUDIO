# MATUDI AI — Eight-Agent GitHub Pipeline

This folder contains eight specialist profiles for GitHub Copilot custom agents.

## The eight agents
| # | Agent | Responsibility |
|---|---|---|
| 1 | MATUDI Orchestrator | Owns the workflow, delegates, reconciles, and reports |
| 2 | MATUDI Product Researcher | Product discovery, research, requirements |
| 3 | MATUDI System Architect | Architecture, data, interfaces, security boundaries |
| 4 | MATUDI UX UI Designer | UX, visual system, accessibility, responsive behavior |
| 5 | MATUDI Frontend Engineer | Frontend implementation |
| 6 | MATUDI Backend Engineer | APIs, persistence, integrations |
| 7 | MATUDI QA Security Engineer | Independent QA, security, accessibility, E2E |
| 8 | MATUDI Code Review Release | Final review and release readiness |

## Start a project
1. Open this repository in a GitHub Copilot environment that supports custom agents and agent handoffs.
2. Select MATUDI Orchestrator.
3. Paste the project request, or run the repository prompt at .github/prompts/matudi-build.prompt.md.
4. Follow the orchestrator's handoffs. Review approval gates before external, paid, destructive, or production actions.

## Important execution note
These are agent instruction profiles and handoff definitions, not eight permanently running hosted services. Sequential execution depends on the Copilot client/runtime supporting custom agents and handoffs. This repository configuration does not itself provision model API keys, background workers, or a hosted agent server.

## Code-size policy
Substantial software projects should target at least 500 meaningful source lines across implementation and tests when appropriate. No artificial padding is allowed; smaller tasks should remain small and the measured count must be reported honestly.

## Security
Never commit API keys. Configure model/provider credentials through the approved environment or secret manager. Do not merge or deploy without explicit approval.
