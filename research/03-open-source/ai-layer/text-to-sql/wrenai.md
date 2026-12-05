---
title: WrenAI (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/Canner/WrenAI, https://github.com/Canner/WrenAI/blob/main/LICENSE, https://sudiptapathak.com/blog/dissecting-open-source-nl2sql]
related: [../xai-grok.md, ../comparison.md, vanna.md]
updated: 2026-12-05
---

# WrenAI

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [Canner/WrenAI](https://github.com/Canner/WrenAI) |
| Stars / license | 18,477 / NOASSERTION: **multi-licensed** |
| Last push / language | 2026-12-04 / Python |

**License flag.** Root LICENSE maps `core/**`, `sdk/**`, `skills/**`, `examples/**` and root files to Apache-2.0, `docs/**` to CC BY 4.0, and says AGPL-3.0 modules "may in the future" be added. Older third-party comparisons list WrenAI as AGPL-3.0 and its UI as commercial; treat as **AGPL/commercial risk until you read the current LICENSE per package**.

**What it is.** Semantic layer (MDL: models, relationships, metrics) plus Wren Engine (Rust/DataFusion) that validates and transpiles generated SQL. This is the closest open analogue to an ontology-aware text-to-SQL layer ([architecture post](https://sudiptapathak.com/blog/dissecting-open-source-nl2sql)).

**Grok support.** Not verified. Typically configurable via OpenAI-compatible endpoints (unverified).

**Verdict.** Interesting for 3-month (semantic layer on top of the ontology). Too heavy and license-uncertain for a hackathon.

## Open questions
- Which packages are Apache vs AGPL today; does the UI ship under the Apache path?
