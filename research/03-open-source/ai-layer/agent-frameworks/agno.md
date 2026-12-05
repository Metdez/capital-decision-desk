---
title: Agno (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/agno-agi/agno, https://docs.agno.com/models/providers/native/xai/overview]
related: [../xai-grok.md, ../comparison.md]
updated: 2026-12-05
---

# Agno

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [agno-agi/agno](https://github.com/agno-agi/agno) |
| Stars / license | 43,397 / Apache-2.0 |
| Last push / language | 2026-12-05 / Python |

**What it is.** Agent framework (formerly Phidata) with memory, knowledge/RAG, teams, and an AgentOS runtime and UI.

**Grok support: YES, native (verified).** `from agno.models.xai import xAI; Agent(model=xAI(id="grok-4.5"))`; `xAIResponses` for native web/X search. Adapter default id in docs is `grok-4-1-fast-non-reasoning-latest` ([docs](https://docs.agno.com/models/providers/native/xai/overview)).

**Fit.** Batteries-included, fast to demo; AgentOS pushes toward its hosted control plane (check terms, unverified). Approval primitives not evaluated.

**Verdict.** Runner-up for a one-day build; less typed-schema discipline than Pydantic AI.

## Open questions
- Human-in-the-loop support and AgentOS licensing/hosting terms not checked.
