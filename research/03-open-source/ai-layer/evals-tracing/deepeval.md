---
title: DeepEval (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/confident-ai/deepeval, https://qaskills.sh/blog/deepeval-vs-ragas-llm-evaluation-2026]
related: [../xai-grok.md, ../comparison.md, ragas.md, promptfoo.md]
updated: 2026-12-05
---

# DeepEval

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [confident-ai/deepeval](https://github.com/confident-ai/deepeval) |
| Stars / license | 19,908 / Apache-2.0 |
| Last push / language | 2026-12-04 / Python |

**What it is.** Pytest-style LLM evals: faithfulness, relevancy, contextual precision/recall, hallucination, G-Eval custom criteria ([comparison](https://qaskills.sh/blog/deepeval-vs-ragas-llm-evaluation-2026)). Judge model can be any provider by subclassing its model interface ([source](https://qaskills.sh/blog/ragas-vs-deepeval-2026)). A Grok judge is plausible, not tested. Pushes toward the vendor's cloud dashboard (Confident AI); optional.

**Verdict.** Alternative to promptfoo for Python-native test suites; pick one, not both.

## Open questions
- Telemetry defaults (DeepEval has opt-out telemetry per memory, unverified).
