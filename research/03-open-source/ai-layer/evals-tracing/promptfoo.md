---
title: promptfoo (repo eval)
type: repo-eval
domain: platform
confidence: HIGH
sources: [https://github.com/promptfoo/promptfoo, https://www.promptfoo.dev/docs/providers/xai]
related: [../xai-grok.md, ../comparison.md, ragas.md, deepeval.md]
updated: 2026-12-05
---

# promptfoo

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [promptfoo/promptfoo](https://github.com/promptfoo/promptfoo) |
| Stars / license | 28,023 / MIT |
| Last push / language | 2026-12-05 / TypeScript |

**What it is.** Declarative YAML test suites for prompts/agents: assertions, LLM-as-judge, side-by-side model comparison, red-teaming; CLI + CI friendly.

**Grok support: YES, first-party provider (verified).** `xai:grok-4.7` with `reasoning_effort`, `xai:responses:<model>` recommended for server-side tools ([docs](https://www.promptfoo.dev/docs/providers/xai)).

**Use for us.** A golden set of ~30 committee questions and ~15 inspection pages with expected findings and required citations: assertions like "answer contains structure number", "every claim has a cited page", "refuses to approve without human". Run on every prompt change. Cheapest way to show judges an eval harness.

**Verdict.** Use. 1-day (10 test cases) and 3-month (CI gate).

## Open questions
- Custom assertion to check bbox/page citations validity (we would write it).
