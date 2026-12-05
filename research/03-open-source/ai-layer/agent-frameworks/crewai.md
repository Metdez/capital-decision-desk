---
title: CrewAI (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/crewAIInc/crewAI, https://docs.crewai.com/v1.15.16/en/learn/llm-connections]
related: [../xai-grok.md, ../comparison.md]
updated: 2026-12-05
---

# CrewAI

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [crewAIInc/crewAI](https://github.com/crewAIInc/crewAI) |
| Stars / license | 61,535 / MIT |
| Last push / language | 2026-12-04 / Python |

**What it is.** Role-based multi-agent "crews" and flows.

**Grok support: PARTIAL.** CrewAI docs: native SDK integrations for OpenAI, Anthropic, Gemini, Azure, Bedrock; LiteLLM fallback for everything else ([LLM connections](https://docs.crewai.com/v1.15.16/en/learn/llm-connections)). xAI is reachable through LiteLLM (`xai/<model>`) but this exact string was not verified in CrewAI docs.

**Fit.** Role-play crews add token cost and nondeterminism; our problem (extract, propose, approve, audit) is a pipeline, not a crew debate. Weak auditability story compared with typed tools + explicit approval.

**Verdict.** Skip.

## Open questions
- Native xAI provider added since? Not found in docs search.
