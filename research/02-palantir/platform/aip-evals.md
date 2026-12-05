---
title: AIP Evals
type: concept
domain: platform
confidence: HIGH
sources: [https://www.palantir.com/docs/foundry/aip-evals/overview/, https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm]
related: [aip-logic.md, aip-agent-studio.md, functions.md]
updated: 2026-12-05
---

# AIP Evals

Test environment for AIP Logic functions, chatbot functions and code-authored functions, built for LLM non-determinism ([overview](https://www.palantir.com/docs/foundry/aip-evals/overview/)). Vocabulary:
- **Evaluation suite**: test cases + target functions + evaluation functions.
- **Target function**: function under test (multiple per suite).
- **Evaluation function**: compares actual vs expected output.
- **Test cases**: inputs with expected outputs.
- **Metrics**: per-case results, comparable in aggregate or between runs and versions.
Also supports experiments over parameter combinations and model comparison ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)). For us: a labelled set of bridge reports with known deterioration flags gives a regression suite.

## Open-source equivalent candidates
promptfoo, DeepEval, Ragas, Langfuse, Arize Phoenix, OpenAI Evals, Inspect AI, MLflow evaluate, Braintrust (OSS parts), pytest.

## Open questions
- Built-in evaluator types (exact match, LLM-as-judge, rubric) not enumerated from the page.
