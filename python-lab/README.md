# MATUDI Python Lab — Zero to Working Developer

This is a practical learning track for a complete beginner. The goal is not to memorize syntax: the goal is to independently build, debug, test, explain, and deliver useful Python programs.

## How this course works

- The learner starts with no assumed Python knowledge.
- Every concept is introduced in plain language, then demonstrated with a small runnable program.
- Each lesson ends with a tiny task and a practical project.
- The mentor/agent handles setup, research, code review, debugging, tests, and project scaffolding. The learner still writes or edits small pieces and explains the result: this is how skill becomes independent.
- Never claim a program works until it has actually been run and checked.
- Prefer free tools and browser-based previews. Do not require paid subscriptions.

## Learning stages

| Stage | Focus | Evidence of ability |
|---|---|---|
| 0 | Setup and computer basics | Run a Python file and understand where output appears |
| 1 | Core Python | Use variables, types, conditions, loops, functions, and collections |
| 2 | Problem solving | Break a task into steps, handle errors, read tracebacks |
| 3 | Files and automation | Read/write files, JSON, CSV, folders, and automate repetitive work |
| 4 | Professional foundations | Git/GitHub, virtual environments, uv, pyproject, Ruff, type hints |
| 5 | Testing and debugging | Write pytest tests, reproduce bugs, debug systematically |
| 6 | APIs and databases | HTTP, JSON APIs, SQL, SQLite/PostgreSQL |
| 7 | Build useful applications | CLI tools, web APIs with FastAPI, small dashboards where appropriate |
| 8 | Delivery and operations | Logging, configuration, security, packaging, CI, deployment |
| 9 | Portfolio and job readiness | Deliver 3 reviewed projects with documentation, tests, and demos |

## Suggested pace

A realistic target is 12–20 weeks at around 45–90 minutes on most days. Progress depends on practice, not the calendar. We will not skip foundations to chase advanced libraries.

## Professional toolchain (introduced gradually)

- Python 3.12+ (choose a stable version compatible with each project)
- VS Code or browser-based Google Colab/Replit when local setup is inconvenient
- Git and GitHub for version history and portfolio
- uv for environments and dependencies
- Ruff for linting and formatting
- pytest for tests
- ty or mypy for static type checking when useful; do not add multiple checkers without a reason
- GitHub Actions for repeatable CI checks
- FastAPI for backend/API projects
- SQLite first, PostgreSQL when the project needs it

## Curated AI-agent skills

These are engineering skills for the coding agent, not substitutes for learning the language. We use only the relevant skill for the task instead of installing everything indiscriminately.

- [Paldom/python-skills](https://github.com/Paldom/python-skills) — focused skills for Ruff, typing, pytest, packaging, releases, CI, pre-commit, and supply-chain security.
- [wshobson/agents](https://github.com/wshobson/agents) — deeper patterns for Python performance, project structure, async code, error handling, design patterns, and type safety.
- [gvre/skills — python-developer](https://github.com/gvre/skills/blob/main/python-developer/SKILL.md) — modern Python engineering workflow with uv, Ruff, type checking, pytest, packaging, and code review.
- [caneff/agent-skills — setup-python-repo](https://github.com/caneff/agent-skills/blob/main/setup-python-repo/SKILL.md) — repeatable repository setup with uv, Ruff, ty, pytest, pre-commit, and GitHub Actions.
- Our project-specific mentor instructions live in [python-mentor](../.agents/skills/python-mentor/SKILL.md).

## Interactive workshop

Open the [MAT-STUDIO Python Workshop](workshop/) for a real browser-based Python editor, Pyodide execution, output and traceback panel, HTML app preview, lesson challenges, and locally saved progress. See its [README](workshop/README.md) for setup and current limitations.

## Project lab

- [MATSONG AI DJ](projects/matsong-ai-dj/) — a standalone CPython app for audio feature analysis and activity-based playlist ordering. See its [build brief and self-review](projects/matsong-ai-dj/BUILD_SPEC.md).

## First lesson

Start at [Lesson 01 — Your first Python program](lessons/01-first-program.md). For the runnable browser notebook, [open Lesson 01 in Google Colab](https://colab.research.google.com/github/Mtudi/MAT-STUDIO/blob/python-zero-to-builder/python-lab/notebooks/lesson01.ipynb).

## Ground rules

1. Understand before expanding: no copy-paste-only learning.
2. Build small, working increments.
3. Use official documentation and reputable sources.
4. Review security, accessibility (when UI exists), performance, and maintainability proportionately.
5. Keep secrets out of Git.
6. Keep each project reproducible with documented setup and tests.
