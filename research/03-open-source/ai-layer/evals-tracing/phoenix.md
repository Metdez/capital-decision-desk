---
title: Arize Phoenix (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/Arize-ai/phoenix, https://www.testmuai.com/blog/langfuse-vs-phoenix, https://pydantic.dev/articles/best-langfuse-alternatives]
related: [../xai-grok.md, ../comparison.md, langfuse.md]
updated: 2026-12-05
---

# Arize Phoenix

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [Arize-ai/phoenix](https://github.com/Arize-ai/phoenix) |
| Stars / license | 12,550 / **Elastic License 2.0 (ELv2), source-available, not OSI** (LICENSE file read) |
| Last push / language | 2026-12-05 / Python |

**License flag.** ELv2 bars offering Phoenix as a hosted or managed service to third parties. Fine for internal use by one team; **problematic if a vendor wraps it into a product sold to cities**. Client and OTel packages are Apache-2.0 per a third-party source.

**What it is.** Local-first tracing/eval UI using OpenInference conventions; smallest footprint (single container, even runs in a notebook). Good for "tracing and evals running on a laptop this afternoon" ([comparison](https://pydantic.dev/articles/best-langfuse-alternatives)).

**Grok support.** Model-agnostic through instrumentors (OpenAI-compatible clients).

**Verdict.** Best one-day tracing UI if license is acceptable; Langfuse for anything intended to be productised.

## Open questions
- Instrumentor package names for Pydantic AI (not verified).
