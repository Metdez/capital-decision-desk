---
title: Pydantic AI deferred tools (pattern)
type: concept
domain: platform
confidence: HIGH
sources: [https://github.com/pydantic/pydantic-ai, https://www.krishnaik.in/ai-tutorials/pydantic-ai/tool-approval, https://github.com/pydantic/pydantic-ai/issues/3274]
related: [../agent-frameworks/pydantic-ai.md, ../reference-architecture.md]
updated: 2026-12-05
---

# Pydantic AI deferred tools

**Mechanism.** Mark a tool `requires_approval=True` (or raise `ApprovalRequired(metadata=...)` conditionally, e.g. cost over a threshold). When the model calls it the function does **not** run; the run ends with `DeferredToolRequests` (so include it in `output_type`). Your app stores messages, shows the pending call, then starts a second run with `DeferredToolResults` carrying approve/deny/override ([tutorial](https://www.krishnaik.in/ai-tutorials/pydantic-ai/tool-approval), written for Pydantic AI 2.51).

**Compared with LangGraph.** Less machinery, but persistence of messages and pending ids is on us (one table: `run_id, messages_json, pending_calls_json, status`). Nested multi-agent approval bubbling is an open rough edge ([issue 3274](https://github.com/pydantic/pydantic-ai/issues/3274)).

**For a one-day build.** Put `apply_action` behind `requires_approval=True`; a simple review page (see [approval-ui-patterns.md](approval-ui-patterns.md)) lists pending rows and posts decisions.

## Open questions
- Whether message history serialisation includes Grok reasoning blocks cleanly on resume (untested).
