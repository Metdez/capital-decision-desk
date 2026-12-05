---
title: Code Mode (agents write code against tools) and Dynamic Workers
type: concept
domain: platform
confidence: MEDIUM
sources:
  - https://developers.cloudflare.com/agents/tools/codemode/
  - https://developers.cloudflare.com/agents/tools/codemode/how-it-works/
  - https://developers.cloudflare.com/agents/tools/sandbox/
  - https://blog.cloudflare.com/code-mode
  - https://blog.cloudflare.com/code-mode-mcp
  - https://blog.cloudflare.com/enterprise-mcp
  - https://blog.cloudflare.com/durable-object-facets-dynamic-workers
related:
  - ./agents-sdk.md
  - ./remote-mcp-servers.md
  - ./agent-stack-on-cloudflare.md
  - ./README.md
updated: 2026-12-05
---

# Code Mode

Pattern: instead of N separate tool calls, the model writes one JavaScript async function that calls typed tool methods, loops, filters and returns only the result. Intermediate data never re-enters the model context ([concept](https://developers.cloudflare.com/agents/tools/codemode/)).

- **Origin:** announced 2025-09-26 as "Code Mode: the better way to use MCP" (MCP schema converted to a TypeScript API; sandbox only has bindings to the MCP servers) ([blog](https://blog.cloudflare.com/code-mode)). 2026-02-20: server-side Code Mode, whole Cloudflare API in 2 tools / about 1,000 tokens ([blog](https://blog.cloudflare.com/code-mode-mcp)). 2026-04-14: portal-level Code Mode; 52 tools (about 9,400 tokens) collapse to 2 tools (about 600 tokens) ([blog](https://blog.cloudflare.com/enterprise-mcp)).
- **Package:** `@cloudflare/codemode`; **experimental, may break** (docs warning).
- **Model sees one tool `codemode({code})`**; inside, `codemode.search()`, `describe()`, `step()`, `run()`; returns `completed`, `paused` (pending approvals) or `error` with an execution ID ([how it works](https://developers.cloudflare.com/agents/tools/codemode/how-it-works/)).
- **Durable runtime:** records every connector call, **pauses before sensitive calls for human approval** (`requiresApproval`, `approve()`, `reject()`), supports replay, rollback (compensating `revert`), execution history and reusable snippets ([durable runtime](https://developers.cloudflare.com/agents/tools/codemode/durable-runtime/)). The AI Search human-in-the-loop tutorial uses exactly this: read-only `search`, approval-gated `saveDocument`, undo ([tutorial](https://developers.cloudflare.com/ai-search/how-to/human-in-the-loop-knowledge-base/)).
- **Where code runs:** a **Dynamic Worker** (V8 isolate loaded at runtime, milliseconds, a few MB; blog claims ~100x faster and up to 100x more memory efficient than a container) with no network except the bindings you hand it ([Project Think](https://blog.cloudflare.com/project-think), [Dynamic Workers + DO facets](https://blog.cloudflare.com/durable-object-facets-dynamic-workers)). For shell/Linux needs use the container **Sandbox** tool instead ([sandbox](https://developers.cloudflare.com/agents/tools/sandbox/)).
- **Integrations:** AI SDK (`createCodeTool`), TanStack AI, browser iframe executor, MCP connections, OpenAPI services (typed connector methods, auth kept in the host Worker).

## Why it fits our build

Our ontology has many object types and link types; instead of exposing 40 tools, expose a typed `ontology` connector (`ontology.bridges.query({...})`) and let the model compose joins in one execution, with every write method marked `requiresApproval`. Execution history is a natural audit record (code that ran + inputs + approver).

## Open questions

- Does Grok write reliable TypeScript for Code Mode vs. Workers AI models? Needs a quick bake-off.
- Execution history retention and export format (for audit) not read.
- Pricing of Dynamic Workers invocations not read (developer-platform scope).
