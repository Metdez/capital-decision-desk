---
title: Agent Memory (cross-reference)
type: concept
domain: platform
confidence: MEDIUM
sources: [https://developers.cloudflare.com/agent-memory/, https://developers.cloudflare.com/web-search/]
related: [durable-objects.md, ../ai/README.md]
updated: 2026-12-05
---

# Agent Memory and Web Search API

Both are AI-layer products, detailed by the AI agent in [../ai/README.md](../ai/README.md). Short facts: **Agent Memory** is a managed service with an `agent_memory` binding that ingests conversations, extracts facts/events/instructions/tasks into scoped profiles and namespaces, and recalls them. **Web Search API** runs through AI Gateway (providers Ceramic.ai, Exa, Linkup), via REST or the AI binding, billed with AI Gateway credits at list price.

## Use for us
Memory: per-user preferences for the agent. Web search: pull current MassDOT/BPS news. Optional.

## Open questions
- Beta/GA status of each.
