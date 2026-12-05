---
title: Sandboxes and Sandbox SDK
type: concept
domain: platform
confidence: HIGH
sources: [https://developers.cloudflare.com/sandbox/, https://blog.cloudflare.com/agents-week-in-review, https://blog.cloudflare.com/faster-agent-sandboxes]
related: [containers.md, dynamic-workers.md, durable-objects.md]
updated: 2026-12-05
---

# Sandboxes (Sandbox SDK)

**What:** An isolated place to run untrusted or agent-generated code. Two environments: (1) Containers-based full Linux computer (shell, filesystem, background processes, resumes where it left off) and (2) [Dynamic Workers](dynamic-workers.md) isolates. "Sandboxes GA" announced in Agents Week 2026 (https://blog.cloudflare.com/agents-week-in-review). `@cloudflare/sandbox` 1.0 is a set of helpers used inside your own Durable Object class, not a base class (https://blog.cloudflare.com/faster-agent-sandboxes); 0.x has a migration guide. Outbound Workers give a programmable zero-trust egress proxy that injects credentials without exposing them to the code. `@cloudflare/computer` combines Dynamic Workers, Containers and a synchronized filesystem.

**Pricing/limits:** no separate price; billed as [Containers](containers.md) plus [Dynamic Workers](dynamic-workers.md) (docs "Pricing and limits" table).

## Use for us
The AI agent layer's code-execution tool: let the agent write SQL/pandas against the bridge and school data in a sandbox with egress disabled; return only results. Good fit for "auditability": log each exec. Example in docs: running coding agents (Claude Code, Codex) in a per-task sandbox.

## Open questions
- Which exact SDK 1.x API for file mounting R2 buckets?
