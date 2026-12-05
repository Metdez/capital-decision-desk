---
title: Cloudflare AI - hub
type: hub
domain: platform
confidence: HIGH
sources:
  - https://developers.cloudflare.com/workers-ai/
  - https://developers.cloudflare.com/ai-gateway/
  - https://developers.cloudflare.com/agents/
  - https://developers.cloudflare.com/ai-search/
  - https://developers.cloudflare.com/vectorize/
related:
  - ../developer-platform/README.md
  - ../platform-fit/README.md
  - ../../03-open-source/README.md
  - ../../01-data/bridges/docs/ocr-needs.md
updated: 2026-12-05
---

# 07-cloudflare / ai

Everything in Cloudflare's AI product line, scraped from the live docs on 2026-12-05. Sibling folders: [developer-platform](../developer-platform/README.md) (Workers, R2, D1, Workflows, DO) and [platform-fit](../platform-fit/README.md) (security, pricing, compliance).

## Files

| File | What it holds |
|---|---|
| [models.md](./models.md) | All 76 Workers AI models in one table (id, author, task, context, function calling, LoRA, vision, batch, deprecation, price), the 15 xAI Grok models available through Cloudflare, and best picks for us |
| [workers-ai.md](./workers-ai.md) | Neurons pricing, free tier, rate limits, Batch API, caching, JSON mode, tools, data handling |
| [workers-ai-lora.md](./workers-ai-lora.md) | LoRA fine-tuned inference, constraints, relevance |
| [ai-gateway.md](./ai-gateway.md) | Providers (xAI/Grok confirmed), caching, rate limiting, logging, Guardrails, DLP, policies, unified billing, x402 |
| [agents-sdk.md](./agents-sdk.md) | Agent class, state, scheduling, durable execution, human-in-the-loop, MCP client, Think harness, memory |
| [remote-mcp-servers.md](./remote-mcp-servers.md) | `createMcpHandler` (McpAgent deprecated), OAuth 2.1 provider, portals |
| [code-mode.md](./code-mode.md) | Agents write code against tools; durable approvals; Dynamic Workers |
| [vectorize.md](./vectorize.md) | Vector DB limits, pricing, metadata filtering |
| [ai-search.md](./ai-search.md) | Managed RAG (ex-AutoRAG): OCR, hybrid search, MCP endpoint, pricing from 2026-12-01 |
| [markdown-conversion.md](./markdown-conversion.md) | `toMarkdown`: PDFs yes (text layer), scans no |
| [browser-run-for-ai.md](./browser-run-for-ai.md) | Browser Run (ex-Browser Rendering) Quick Actions, sessions, handoff, pricing |
| [realtime-voice-agents.md](./realtime-voice-agents.md) | Agents voice, Realtime, Deepgram and Grok voice models |
| [ai-security-and-crawlers.md](./ai-security-and-crawlers.md) | AI Security for Apps (Firewall for AI), AI Labyrinth, AI Crawl Control, pay per crawl |
| [launches-2025-2026.md](./launches-2025-2026.md) | Timeline of AI launches: sandboxes, Agent Memory, x402, NLWeb, Think, etc. |
| [agent-stack-on-cloudflare.md](./agent-stack-on-cloudflare.md) | Foundry/AIP-style stack on Cloudflare with mermaid diagram and Grok wiring |

## Headline findings

1. xAI/Grok is a first-class AI Gateway provider (native `/grok` endpoint) and a unified-catalog model family (`xai/grok-4.7`, 15 models).
2. `toMarkdown` does not OCR scanned PDFs; AI Search (`use_ocr`) or a vision LLM must.
3. 24 Workers AI models were retired on 2026-11-20 (HTTP 410); the catalog still lists them.
4. `McpAgent` is deprecated; use stateless `createMcpHandler`.
5. Clairic (typed extraction with confidence and source spans) and Clef (decision probabilities) are new Cloudflare models suited to review routing.

## Open questions

- Hands-on test of OCR/vision quality on our scanned reports is still needed.
- Which Grok access path will the hackathon provide?
- Cloudflare AI pricing against budget is covered by [platform-fit](../platform-fit/README.md), not here.
