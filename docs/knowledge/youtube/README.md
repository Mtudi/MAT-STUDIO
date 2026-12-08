# MATUDI YouTube Knowledge Base

A source-first library for turning useful YouTube material into reusable engineering knowledge.

## Workspace

- [YouTube Knowledge Studio](../../../projects/youtube-knowledge-studio/index.html) — local-first intake, study editor, live Markdown preview, prompt preparation, and Markdown export.

## Purpose

Do not save transcripts as an end in themselves. Extract concepts, implementation patterns, trade-offs, tools, references, and lessons that can be reused in MAT-STUDIO projects.

## Workflow

1. **Register the source** — canonical URL, video ID, title, channel, publication date, duration, language, and retrieval date.
2. **Retrieve evidence** — video metadata, chapter markers, and transcript when available. Record whether captions are manual or auto-generated.
3. **Analyze** — separate what the creator explicitly demonstrates from interpretation and recommendations.
4. **Extract reusable knowledge** — concepts, algorithms, architecture, code/tools, constraints, failure modes, and practical exercises.
5. **Verify** — check technical claims against primary documentation, papers, repositories, or runnable examples where appropriate.
6. **Publish** — create one concise Markdown case study using [the template](TEMPLATE.md); link related concepts rather than duplicating them.
7. **Review later** — re-check volatile product/API details before applying them to a live project.

## Quality rules

- Never present an auto-generated transcript as a perfect quotation or authoritative technical specification.
- Keep source facts, transcript-derived claims, independent verification, and personal interpretation visibly distinct.
- A video title or creator claim is not proof that the implementation matches a production system.
- Preserve useful source links, chapter timestamps, and repository/paper references.
- Do not commit copied full transcripts, credentials, private data, or copyrighted material beyond what is necessary for analysis.
- Mark missing evidence as **Unverified** rather than filling gaps with assumptions.
- Prefer small, focused files that are searchable and reusable.

## Current case studies

- [ChatGPT beginner workflow and product features](chatgpt-beginner-workflow-2026.md)
- [Transformer / small language model from first principles](transformer-from-scratch.md)

## Future automation boundary

The current workflow is **assisted/manual**: TubeAlfred can retrieve metadata and transcripts when connected, while analysis and GitHub publication are performed with review. This repository does not yet contain a self-running YouTube ingestion service. Do not describe it as automated until a tested integration exists.
