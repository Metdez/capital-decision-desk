---
title: OpenAI Agents SDK (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/openai/openai-agents-python, https://github.com/openai/openai-agents-python/blob/main/docs/models/index.md]
related: [../xai-grok.md, ../comparison.md]
updated: 2026-12-05
---

# OpenAI Agents SDK (Python)

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [openai/openai-agents-python](https://github.com/openai/openai-agents-python) |
| Stars / license | 31,056 / MIT |
| Last push / language | 2026-12-05 / Python |

**What it is.** Small agent loop with handoffs, guardrails, sessions and built-in tracing.

**Grok support: PARTIAL (generic path verified, xAI-specific not).** Docs: default is the Responses API; for other providers either `set_default_openai_api("chat_completions")` with `OPENAI_BASE_URL`, `OpenAIChatCompletionsModel` with a custom `AsyncOpenAI(base_url=...)`, or the LiteLLM extra ([models doc](https://github.com/openai/openai-agents-python/blob/main/docs/models/index.md)). xAI also serves a Responses API at `https://api.x.ai/v1/responses` ([quickstart](https://docs.grok.com/developers/quickstart)), so the default Responses path may work (not tested).

**Fit.** Good minimal API and tracing hooks (exportable to Langfuse/Phoenix via OpenTelemetry processors, unverified). No native durable human-approval primitive found in this pass.

**Risks.** Tracing defaults point at OpenAI's platform; disable or replace for a government audience (privacy).

**Verdict.** Viable 1-day alternative; weaker than Pydantic AI on approvals and native Grok.

## Open questions
- Does current SDK ship a human-approval/interruption feature? Not checked.
- Responses API tool-call parity on xAI untested.
