---
title: BAML (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/BoundaryML/baml, https://docs.boundaryml.com/ref/llm-client-providers/openai-generic]
related: [../xai-grok.md, ../comparison.md, instructor.md]
updated: 2026-12-05
---

# BAML (Boundary)

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [BoundaryML/baml](https://github.com/BoundaryML/baml) |
| Stars / license | 9,619 / Apache-2.0 |
| Last push / language | 2026-12-05 / Rust (DSL compiler, Python/TS clients) |

**What it is.** A DSL for typed LLM functions with a tolerant output parser, generating clients for Python/TS.

**Grok support: via `openai-generic` provider (verified generic path).** Set `base_url "https://api.x.ai/v1"` (docs say the base URL should end in `/v1` for `/chat/completions`) ([provider doc](https://docs.boundaryml.com/ref/llm-client-providers/openai-generic)). No dedicated xAI page found.

**Fit.** Neat for language-agnostic teams, but adds a compile step and a DSL to learn in a one-day build.

**Verdict.** Skip for the hackathon.

## Open questions
- Whether a dedicated xAI provider now exists.
