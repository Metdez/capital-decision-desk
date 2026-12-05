---
title: Firewall for AI (AI Security for Apps), AI Labyrinth, AI Crawl Control, pay per crawl
type: concept
domain: platform
confidence: MEDIUM
sources:
  - https://developers.cloudflare.com/waf/detections/ai-security-for-apps
  - https://blog.cloudflare.com/ai-security-for-apps-ga
  - https://blog.cloudflare.com/take-control-of-public-ai-application-security-with-cloudflare-firewall-for-ai
  - https://developers.cloudflare.com/bots/additional-configurations/ai-labyrinth
  - https://blog.cloudflare.com/ai-labyrinth
  - https://blog.cloudflare.com/block-unsafe-llm-prompts-with-firewall-for-ai
  - https://developers.cloudflare.com/ai-crawl-control/
  - https://developers.cloudflare.com/ai-crawl-control/features/pay-per-crawl/what-is-pay-per-crawl/
  - https://developers.cloudflare.com/ai-crawl-control/changelog/
related:
  - ./ai-gateway.md
  - ./launches-2025-2026.md
  - ./README.md
  - ../platform-fit/README.md
updated: 2026-12-05
---

# Securing AI apps and controlling AI crawlers

| Product | What it does | Plans / status | Source |
|---|---|---|---|
| **AI Security for Apps** (formerly Firewall for AI) | WAF layer in front of an LLM-backed endpoint (model-agnostic, any host): discovers LLM endpoints (label `cf-llm`), scans JSON prompts for prompt injection, PII and unsafe/custom topics, exposes detection fields for WAF rules (block, log, custom response). GA 2026-03-11 (open beta announced during Security Week 2025, exact date not captured; unsafe-topic detection post 2025-08-26; first previewed 2024-03-04). | Discovery free on all plans; AI Security log-mode ruleset and AI detection fields are a **paid add-on, Enterprise only** per the docs table | [docs](https://developers.cloudflare.com/waf/detections/ai-security-for-apps), [GA blog](https://blog.cloudflare.com/ai-security-for-apps-ga), [beta blog](https://blog.cloudflare.com/take-control-of-public-ai-application-security-with-cloudflare-firewall-for-ai) |
| **AI Labyrinth** | Opt-in toggle in bot settings: injects invisible nofollow links that lead non-compliant AI crawlers into AI-generated decoy pages; clicking is logged as bot signal; events "AI Labyrinth Served" and "AI Labyrinth Crawls" (not blocks). Announced 2025-03-19 | zone-level toggle (plan availability not read) | [docs](https://developers.cloudflare.com/bots/additional-configurations/ai-labyrinth), [blog](https://blog.cloudflare.com/ai-labyrinth) |
| **AI Crawl Control** (formerly AI Audit) | Dashboard of which AI crawlers hit your site, allow/block per crawler, robots.txt compliance tracking, Redirects for AI Training, WAF/Bots/Transform Rules integrations, GraphQL analytics | All plans | [docs](https://developers.cloudflare.com/ai-crawl-control/), [changelog](https://developers.cloudflare.com/ai-crawl-control/changelog/) |
| **Pay per crawl** | Site owner sets a per-request price; crawler either sends payment intent headers (HTTP 200) or gets **HTTP 402 Payment Required** with price; Cloudflare is Merchant of Record; WAF/Bot rules override "charge" | **Closed beta** | [what is](https://developers.cloudflare.com/ai-crawl-control/features/pay-per-crawl/what-is-pay-per-crawl/) |
| **AI Gateway Guardrails / DLP** | Inline checks for our own LLM calls (not user-facing WAF) | see [ai-gateway.md](./ai-gateway.md) | |

## Relevance to the hackathon

- We are building an internal analyst tool, not a publisher: **Labyrinth, AI Crawl Control and pay per crawl are not useful for us**. They matter only as context for "Cloudflare AI strategy" (platform-fit narrative).
- If we deploy a public demo with an LLM endpoint, AI Security for Apps would protect it from prompt injection, but the PII/injection detections need an Enterprise add-on; AI Gateway Guardrails and DLP (free) are the practical substitute ([ai-gateway.md](./ai-gateway.md)). Compliance posture belongs to [../platform-fit/README.md](../platform-fit/README.md).
- Prompt injection from inside PDFs (a scanned report containing hostile text) is not covered by a WAF; Guardrails checks prompts through the gateway (including document text) with `prompt-guard-2-86m`.

## Open questions

- Is AI Labyrinth free on all plans?
- Can AI Security for Apps scan non-JSON (multipart upload) prompts? Docs say JSON only.
