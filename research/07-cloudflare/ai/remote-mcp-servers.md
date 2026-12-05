---
title: Remote MCP servers on Workers (createMcpHandler, McpAgent, OAuth)
type: concept
domain: platform
confidence: HIGH
sources:
  - https://developers.cloudflare.com/agents/model-context-protocol/
  - https://developers.cloudflare.com/agents/model-context-protocol/guides/remote-mcp-server/
  - https://developers.cloudflare.com/agents/model-context-protocol/apis/handler-api/
  - https://developers.cloudflare.com/agents/model-context-protocol/apis/agent-api/
  - https://developers.cloudflare.com/agents/model-context-protocol/protocol/authorization/
  - https://developers.cloudflare.com/agents/model-context-protocol/guides/securing-mcp-server/
  - https://developers.cloudflare.com/agents/model-context-protocol/protocol/governance/
  - https://developers.cloudflare.com/agents/tools/payments/x402/
  - https://blog.cloudflare.com/code-mode-mcp
related:
  - ./agents-sdk.md
  - ./code-mode.md
  - ./ai-search.md
  - ./agent-stack-on-cloudflare.md
  - ./README.md
updated: 2026-12-05
---

# Remote MCP servers on Cloudflare

## Current guidance (important change)

- **`McpAgent` is deprecated and feature-frozen.** Docs say migrate to `createMcpHandler` from `agents/mcp/server`, a **stateless** handler: a fresh MCP SDK v2 `McpServer` per request, no Durable Object, session or WebSocket. Keep durable data in KV, D1 or a DO ([McpAgent](https://developers.cloudflare.com/agents/model-context-protocol/apis/agent-api/), [handler](https://developers.cloudflare.com/agents/model-context-protocol/apis/handler-api/)). Older tutorials and blog posts (2025) use `McpAgent`; do not copy them.
- Transport is Streamable HTTP ([guide](https://developers.cloudflare.com/agents/model-context-protocol/guides/remote-mcp-server/)). Install `agents @modelcontextprotocol/server zod` (versions pinned by your `agents` release).
- Template: `npm create cloudflare@latest -- remote-mcp-server-authless --template=cloudflare/ai/demos/remote-mcp-authless`; deployed at `<name>.<account>.workers.dev/mcp`; test with AI Playground, MCP Inspector ([guide](https://developers.cloudflare.com/agents/model-context-protocol/guides/remote-mcp-server/)).
- Declare `inputSchema` and `outputSchema` for every tool and return `structuredContent`; strict clients reject mismatches ([MCP overview](https://developers.cloudflare.com/agents/model-context-protocol/)).

## OAuth 2.1 (who can call which tool)

- `@cloudflare/workers-oauth-provider` implements both roles: `OAuthAuthorizationServer` (sign-in, tokens) and `OAuthResourceServer` around `createMcpHandler`, validating tokens over a Service Binding ([authorization](https://developers.cloudflare.com/agents/model-context-protocol/protocol/authorization/)).
- Consent page must show client name, scopes and redirect host; helper APIs `describeConsent`, `beginConsent` (single-use handle, `__Host-` cookie, anti-framing headers), `approveConsent`, `denyConsent` ([securing](https://developers.cloudflare.com/agents/model-context-protocol/guides/securing-mcp-server/)).
- Scope-per-operation with `insufficientScope()` step-up challenge (same guide + overview).
- Upstream sign-in can be GitHub, Google, Auth0, WorkOS etc. (via third-party provider; list not confirmed in what I read).

## Governance and cost controls

- **MCP server portals** (Cloudflare One / Access) centralise many MCP servers behind one endpoint with identity, device-posture and per-tool policies, and log requests and tool executions ([governance](https://developers.cloudflare.com/agents/model-context-protocol/protocol/governance/)). Portals support Code Mode proxying (2 tools regardless of server count) ([enterprise MCP](https://blog.cloudflare.com/enterprise-mcp)).
- **Paid tools:** `paidTool` charges per tool call via x402 ([x402 MCP](https://developers.cloudflare.com/agents/tools/payments/x402/charge-for-mcp-tools/)). Irrelevant for the hackathon.
- Cloudflare itself ships a Code Mode MCP server for its whole API: 2 tools (`search`, `execute`), about 1,000 tokens ([blog](https://blog.cloudflare.com/code-mode-mcp)).

## What we would expose

An "ontology MCP server" with tools such as `get_bridge(id)`, `list_inspections(bridge_id)`, `search_documents(query)`, `propose_action(type, args)` (writes a pending Action), reading from D1/Vectorize/AI Search. AI Search also exposes every instance as a built-in MCP endpoint ([ai-search.md](./ai-search.md)). Architecture: [agent-stack-on-cloudflare.md](./agent-stack-on-cloudflare.md).

## Open questions

- Does Grok (xAI API) support remote MCP tools natively, or must our agent translate MCP tools to function calls? Not checked here (xAI docs out of scope).
- Which Cloudflare-maintained example shows `OAuthResourceServer` + `createMcpHandler` end to end? Only the docs snippets were read.
- Is a stateless handler enough for approval flows (it cannot push elicitation requests to the client)? The McpAgent page says server-to-client requests need a staged migration.
