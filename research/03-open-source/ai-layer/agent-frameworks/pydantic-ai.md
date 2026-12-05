---
title: Pydantic AI (repo eval)
type: repo-eval
domain: platform
confidence: HIGH
sources: [https://github.com/pydantic/pydantic-ai, https://pydantic.dev/docs/ai/models/xai, https://www.krishnaik.in/ai-tutorials/pydantic-ai/tool-approval]
related: [../xai-grok.md, ../comparison.md, ../human-in-the-loop/pydantic-ai-deferred-tools.md]
updated: 2026-12-05
---

# Pydantic AI

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [pydantic/pydantic-ai](https://github.com/pydantic/pydantic-ai) |
| Stars / license | 21,548 / MIT |
| Last push / language | 2026-12-05 / Python |

**What it is.** Type-safe agent framework from the Pydantic team: tools are typed functions, outputs are Pydantic models, dependency injection through `RunContext.deps`, deferred tools for human approval.

**Palantir analogue.** AIP Logic functions with typed inputs/outputs; ontology objects map naturally to Pydantic models; Actions map to approval-gated tools.

**Grok support: YES, native (verified).** `Agent('xai:grok-4.7')` or `XaiModel('grok-4.7')` with `XaiProvider`; wraps the official `xai_sdk`; supports `xai_reasoning_effort`. Source: [Pydantic xAI docs](https://pydantic.dev/docs/ai/models/xai). Docs also say xAI redirects retired slugs to `grok-4.3`, so pin the model.

**Fit for us.**
- Output validation against the ontology schema (Bridge, Inspection, Finding, WorkOrder) is the core hackathon need: reject malformed extractions automatically.
- `requires_approval=True` tool or `raise ApprovalRequired(...)` ends the run with `DeferredToolRequests`; persist and resume with `DeferredToolResults`. See [pydantic-ai-deferred-tools.md](../human-in-the-loop/pydantic-ai-deferred-tools.md).
- Far less boilerplate than LangGraph: one file can hold the whole agent.

**Risks.** Approval state is yours to persist (store message history + pending call ids). Multi-agent approval bubbling has open GitHub discussion ([#3274](https://github.com/pydantic/pydantic-ai/issues/3274)).

**Verdict.** 1-day pick. Native Grok provider, typed tools, built-in approval pattern.

## Open questions
- Durable-execution integrations (Temporal/DBOS) exist per memory only (unverified); check before relying on them for the 3-month build.
- Exact interaction of `XaiModel` with Responses-API-only features (file attachments) not tested.
