---
title: Dynamic Workers
type: concept
domain: platform
confidence: HIGH
sources: [https://developers.cloudflare.com/dynamic-workers/, https://developers.cloudflare.com/dynamic-workers/pricing/, https://blog.cloudflare.com/code-mode-mcp]
related: [sandbox-sdk.md, workers-for-platforms.md, durable-objects.md]
updated: 2026-12-05
---

# Dynamic Workers

**What:** Spin up Workers at runtime from code supplied on the fly; lightweight V8 isolates, a lighter alternative to containers for sandboxing untrusted/LLM code. You choose bindings, network access (block or intercept outbound), custom limits, Tail Workers, and can attach Durable Object Facets (own SQLite per dynamic app). Powers "Code Mode" (agent writes TypeScript against a typed API in 1,000 tokens, https://blog.cloudflare.com/code-mode-mcp).

**Pricing (Workers Paid only):** 1,000 unique Dynamic Workers/month included, then $0.002 per Dynamic Worker per day; requests 10M included then $0.30/M; CPU 30M ms included then $0.02/M ms; CPU bills both startup and execution.

## Use for us
Run LLM-generated query/analysis code safely with only a read-only D1/R2 binding. Cheaper than a container for short transforms.

## Open questions
- Is it GA or beta? Docs page does not state it.
