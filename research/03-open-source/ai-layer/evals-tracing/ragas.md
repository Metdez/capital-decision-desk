---
title: Ragas (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/explodinggradients/ragas, https://qaskills.sh/blog/ragas-vs-deepeval-2026]
related: [../xai-grok.md, ../comparison.md, deepeval.md]
updated: 2026-12-05
---

# Ragas

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [explodinggradients/ragas](https://github.com/explodinggradients/ragas) |
| Stars / license | 16,548 / Apache-2.0 |
| Last push / language | 2026-11-14 / Python |

**What it is.** RAG metrics (faithfulness, answer relevancy, context precision/recall) and synthetic test-set generation from your documents. Accepts any LangChain-compatible LLM as judge, including OpenAI-compatible endpoints ([source](https://qaskills.sh/blog/ragas-vs-deepeval-2026)); `ChatOpenAI(base_url="https://api.x.ai/v1")` should therefore work (not tested).

**Use for us.** Faithfulness of committee answers against retrieved passages; synthetic questions from minutes and reports to bootstrap a golden set.

**Verdict.** Optional at 3 months. For a day, promptfoo with hand-written cases is faster.

## Open questions
- Release cadence slowed (last push 3 weeks ago); check for breaking changes.
