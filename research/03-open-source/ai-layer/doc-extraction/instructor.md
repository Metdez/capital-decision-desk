---
title: Instructor (repo eval)
type: repo-eval
domain: platform
confidence: HIGH
sources: [https://github.com/567-labs/instructor, https://python.useinstructor.com/integrations/xai]
related: [../xai-grok.md, ../comparison.md, langextract.md, baml.md]
updated: 2026-12-05
---

# Instructor

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [567-labs/instructor](https://github.com/567-labs/instructor) |
| Stars / license | 14,167 / MIT |
| Last push / language | 2026-12-03 / Python |

**What it is.** Pydantic-validated LLM outputs with automatic retries on validation failure.

**Grok support: YES (verified).** `instructor.from_provider("xai/grok-4.20-reasoning")`, modes JSON (default) and TOOLS ([xAI guide](https://python.useinstructor.com/integrations/xai)). xAI itself documents `response_format: json_schema` with strict tool schemas ([structured outputs](https://docs.x.ai/docs/guides/structured-outputs)), so Instructor is a convenience, not a necessity.

**Grounding pattern (ours).** Add `source_page: int`, `source_quote: str` (verbatim) and optionally `block_id` fields to the extraction model, feed Docling blocks with ids, and **validate in code** that `source_quote` is a substring of the cited block. This gives page+bbox citations without a new library.

**Verdict.** Use if the agent framework is not Pydantic AI; with Pydantic AI, `output_type` already does this.

## Open questions
- None critical.
