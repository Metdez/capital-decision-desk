---
title: Langfuse (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/langfuse/langfuse, https://github.com/langfuse/langfuse/blob/main/LICENSE, https://llm-academy.dev/observability/self-host-langfuse, https://www.testmuai.com/blog/langfuse-vs-phoenix]
related: [../xai-grok.md, ../comparison.md, phoenix.md, ../reference-architecture.md]
updated: 2026-12-05
---

# Langfuse

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [langfuse/langfuse](https://github.com/langfuse/langfuse) |
| Stars / license | 38,236 / NOASSERTION: **MIT outside `ee/` dirs**; enterprise directories under a separate license (LICENSE file read) |
| Last push / language | 2026-12-05 / TypeScript |

**Ownership note.** LICENSE copyright line reads ClickHouse, Inc. (2023-2026); third-party posts say ClickHouse acquired Langfuse in January 2026 (unverified beyond that). Watch for licence drift.

**What it is.** Tracing, prompt management, datasets, evals, LLM-as-judge, cost tracking. Self-host with Docker Compose: app + Postgres + ClickHouse (v3) and optionally Redis ([guide](https://llm-academy.dev/observability/self-host-langfuse)). Core features including LLM-as-judge run self-hosted without a license key ([comparison](https://www.testmuai.com/blog/langfuse-vs-phoenix)).

**Grok support.** Model-agnostic. Python `langfuse.openai` is a drop-in wrapper around the OpenAI client, which works with `base_url=https://api.x.ai/v1` (the wrapper claim is documented; the xAI combination is not tested). Also ingests OpenTelemetry.

**Why it matters for government.** Every agent run becomes a trace: prompt, retrieved passages, tool calls, cost, who approved. Self-hosted means data stays in-house. Audit of *decisions* still lives in our own `proposals`/`audit_log` tables; Langfuse is the audit of *model behaviour*.

**Verdict.** 3-month pick for tracing + datasets. For one day, adding a four-container stack is optional; write traces to an `audit_log` table first.

## Open questions
- Resource footprint of the v3 stack on a laptop (ClickHouse + Postgres + Redis + S3-compatible store; not measured).
- Which features sit behind the enterprise key today (a source said nine; not itemised).
