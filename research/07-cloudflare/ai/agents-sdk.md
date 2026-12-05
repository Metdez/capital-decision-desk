---
title: Cloudflare Agents SDK (Agent class, state, scheduling, human-in-the-loop, MCP client, harnesses)
type: concept
domain: platform
confidence: HIGH
sources:
  - https://developers.cloudflare.com/agents/
  - https://developers.cloudflare.com/agents/agent-class/
  - https://developers.cloudflare.com/agents/agent-class/state/
  - https://developers.cloudflare.com/agents/agent-class/schedule-tasks/
  - https://developers.cloudflare.com/agents/agent-class/durable-execution/
  - https://developers.cloudflare.com/agents/agent-class/sub-agents/
  - https://developers.cloudflare.com/agents/concepts/agentic-patterns/human-in-the-loop/
  - https://developers.cloudflare.com/agents/harnesses/think/
  - https://developers.cloudflare.com/agents/harnesses/think/actions/
  - https://developers.cloudflare.com/agents/harnesses/think/context/
  - https://developers.cloudflare.com/agents/model-context-protocol/apis/client-api/
  - https://developers.cloudflare.com/agents/platform/limits/
  - https://blog.cloudflare.com/project-think
  - https://blog.cloudflare.com/introducing-agent-memory
related:
  - ./README.md
  - ./remote-mcp-servers.md
  - ./code-mode.md
  - ./workers-ai.md
  - ./ai-gateway.md
  - ./agent-stack-on-cloudflare.md
  - ../developer-platform/README.md
updated: 2026-12-05
---

# Cloudflare Agents SDK

npm package `agents`. Each agent instance is a **Durable Object**: globally unique per name, SQLite storage, WebSockets, scheduled work, recoverable execution ([overview](https://developers.cloudflare.com/agents/)). Docs were restructured in 2026: the SDK is now a runtime (Lifecycle + capabilities) with "harnesses" (agent loops) on top.

## Pieces

| Piece | What it is | Source |
|---|---|---|
| **`Agent` class** | `class MyAgent extends Agent<Env, State>`; hooks `onStart`, `onRequest`, `onConnect`, `onMessage`, `onEmail`, `onClose`, `onError`; reach with `routeAgentRequest()` or `getAgentByName()`; clients use `useAgent`, `useAgentChat`, `AgentClient` | [agent class](https://developers.cloudflare.com/agents/agent-class/) |
| **State** | `initialState`, `this.setState()`, `validateStateChange()` (throw to reject client changes), `onStateChanged()`; stored in SQLite, survives restarts, synced to every connected client | [state](https://developers.cloudflare.com/agents/agent-class/state/) |
| **Scheduling** | `this.schedule(30, "cb", payload)` (delay), `schedule(new Date(...))`, cron string, `scheduleEvery(300, ...)`; stored in SQLite, survive eviction | [schedule](https://developers.cloudflare.com/agents/agent-class/schedule-tasks/) |
| **Durable execution** | `runFiber()`, `startFiber()`, `keepAlive()`, `stash()` checkpoints, `onFiberRecovered()` after eviction. Eviction causes: ~70-140 s idle, deploys, 15 min alarm timeout | [durable execution](https://developers.cloudflare.com/agents/agent-class/durable-execution/) |
| **Workflows** | `AgentWorkflow` with `step.do()` and `waitForApproval()` for waits of months | [HITL](https://developers.cloudflare.com/agents/concepts/agentic-patterns/human-in-the-loop/) |
| **Sub-agents** | `this.subAgent(Class, name)` child DOs with isolated SQLite and typed RPC; "agents as tools" streams a child as a tool call | [sub-agents](https://developers.cloudflare.com/agents/agent-class/sub-agents/) |
| **Channels** | chat (`AIChatAgent`), voice (beta), email, Slack, webhooks, push notifications | [index](https://developers.cloudflare.com/agents/llms.txt) |
| **Tools** | workspace filesystem, sandbox (container), browser, web fetch, web search, MCP, AI Search, Code Mode, payments (x402/MPP), skills | [tools list](https://developers.cloudflare.com/agents/) |
| **Models** | `createAI` from `agents/models/ai-sdk` or `agents/models/pi-ai` calls Workers AI, any AI Gateway catalog model (e.g. `xai/grok-4.7`), dynamic routes, via the `AI` binding or account id + token | [models](https://developers.cloudflare.com/agents/models/) |
| **Harnesses** | agent loops: **Think** (opinionated chat agent: persistent memory, tools, hooks, streaming, scheduled tasks, Workflows, sub-agent RPC), **Pi Durable**, OpenCode, Claude Code and Codex (CLI in a container), Exo, Nanocode, self-modifying | [harnesses](https://developers.cloudflare.com/agents/harnesses/) |
| **Limits** | 1 GB state per agent; 30 s CPU per agent, refreshed on each request/message/schedule; wall-clock per step unlimited; tens of millions of concurrent agents | [limits](https://developers.cloudflare.com/agents/platform/limits/) |

## Human-in-the-loop (our "Actions" requirement)

Three patterns ([HITL](https://developers.cloudflare.com/agents/concepts/agentic-patterns/human-in-the-loop/)):

| Pattern | Layer | Wait | API |
|---|---|---|---|
| MCP elicitation | MCP server asks the user mid-call | minutes | `configureElicitationHandlers()` |
| Workflow approval | durable application task | months/years | `waitForApproval(step, {timeout})`, approver recorded (`approval.approvedBy`) |
| Code Mode approval | connector call inside model-written code | until expiry | `requiresApproval`, `approve()`, `reject()` ([code-mode.md](./code-mode.md)) |

Think adds `action()`: server-side tools with **idempotency ledger**, **inline or durable approvals** (the turn parks and resumes even from a dashboard with no live socket), per-turn **authorization**, and reply attachments; marked experimental ([actions](https://developers.cloudflare.com/agents/harnesses/think/actions/)). This is the closest match to a Foundry "Action" with sign-off.

## MCP client

`await this.addMcpServer("github", url)` connects to a remote MCP server; returns `state: "authenticating"` with an `authUrl` when the server needs OAuth; `getMcpServers()` lists tools. Uses `@modelcontextprotocol/client` (Agents SDK v0.20.0+), auto-negotiates stateless vs legacy servers ([MCP client](https://developers.cloudflare.com/agents/model-context-protocol/apis/client-api/)). Our ontology tools can be one MCP server consumed by the agent: [remote-mcp-servers.md](./remote-mcp-servers.md).

## Memory

- Think "context blocks": labelled prompt blocks, writable memory blocks, searchable knowledge via `AgentSearchProvider`; experimental ([context](https://developers.cloudflare.com/agents/harnesses/think/context/)).
- **Agent Memory** (managed service, private beta): profiles with `ingest`, `remember`, `recall`, `list`, `forget`; backed by a Durable Object, Vectorize and Workers AI per memory context ([blog](https://blog.cloudflare.com/introducing-agent-memory)). Not needed for a one-day build; SQLite state suffices.

## Project Think and the "execution ladder"

Preview of the next Agents SDK: durable fibers, sub-agents, persistent tree-structured sessions with compaction, sandboxed code (Dynamic Workers + codemode), an "execution ladder" (workspace, isolate, npm, browser, sandbox), self-authored extensions ([Project Think](https://blog.cloudflare.com/project-think)). More in [launches-2025-2026.md](./launches-2025-2026.md).

## Fit and risks for us

- Strong fit: per-bridge or per-school agent instance with its own SQLite state, scheduled re-inspection checks, approval gating via Workflow, audit trail from SDK diagnostics channels and tracing ([observability](https://developers.cloudflare.com/agents/runtime/observability/diagnostics-channels/)).
- The API surface is moving quickly (Lifecycle, Think and Code Mode are labelled experimental; McpAgent deprecated). Pin versions and copy a template from the docs ([quick start](https://developers.cloudflare.com/agents/getting-started/quick-start/)).
- Platform costs (Durable Objects, Workers) belong to [../developer-platform/README.md](../developer-platform/README.md).

## Open questions

- Think vs plain `Agent` + AI SDK for a 1-day build: which has fewer sharp edges? Not tested.
- Can Think's `action()` approvals write a signer identity to an immutable audit store, or only our own SQLite table?
- Is `useAgentChat` compatible with the Grok model through `createAI` with tool calls (tool_call_id round trips were fixed for Workers AI only in 2026-02)?
