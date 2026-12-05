---
title: AI Gateway (providers incl. xAI/Grok, caching, rate limits, logging, guardrails, DLP, policies, billing)
type: concept
domain: platform
confidence: HIGH
sources:
  - https://developers.cloudflare.com/ai-gateway/
  - https://developers.cloudflare.com/ai-gateway/usage/providers/grok/
  - https://developers.cloudflare.com/ai-gateway/features/caching/
  - https://developers.cloudflare.com/ai-gateway/features/rate-limiting/
  - https://developers.cloudflare.com/ai-gateway/features/guardrails/
  - https://developers.cloudflare.com/ai-gateway/features/dlp/
  - https://developers.cloudflare.com/ai-gateway/features/policies/
  - https://developers.cloudflare.com/ai-gateway/features/unified-billing/
  - https://developers.cloudflare.com/ai-gateway/features/machine-payments/
  - https://developers.cloudflare.com/ai-gateway/features/routing/
  - https://developers.cloudflare.com/ai-gateway/observability/logging/
  - https://developers.cloudflare.com/ai-gateway/reference/pricing/
  - https://developers.cloudflare.com/ai-gateway/reference/limits/
  - https://developers.cloudflare.com/ai-gateway/changelog/
related:
  - ./models.md
  - ./workers-ai.md
  - ./agent-stack-on-cloudflare.md
  - ./README.md
  - ../platform-fit/README.md
updated: 2026-12-05
---

# AI Gateway

A proxy/control plane in front of model providers: analytics, logging, caching, rate limiting, routing/fallback, guardrails, DLP, policies and billing. "Available on all plans" ([overview](https://developers.cloudflare.com/ai-gateway/)). Core features (analytics, caching, rate limiting) are free ([pricing](https://developers.cloudflare.com/ai-gateway/reference/pricing/)).

## Is xAI / Grok supported? Yes, three ways

1. **Provider-native endpoint:** `https://gateway.ai.cloudflare.com/v1/{account_id}/{gateway_id}/grok` replaces `https://api.x.ai/v1`; docs show `.../grok/v1/chat/completions` with `Authorization: Bearer {xai_api_token}` and `"model": "grok-4"`, and the OpenAI SDK with `baseURL` pointed at it ([xAI provider page](https://developers.cloudflare.com/ai-gateway/usage/providers/grok/)). The sidebar lists it as "xAI" ([index](https://developers.cloudflare.com/ai-gateway/llms.txt)).
2. **Unified binding/REST:** `env.AI.run("xai/grok-4.7", {messages})` or `POST /accounts/{id}/ai/v1/chat/completions` with `model: "xai/grok-4.7"`, Cloudflare auth only ([model page](https://developers.cloudflare.com/ai/models/xai/grok-4.7/)). 15 xAI models (text, image, video, STT, TTS, voice) are in the catalog: [models.md](./models.md).
3. **Unified Billing:** xAI is on the list of third-party providers Cloudflare can bill from prepaid credits, or you supply your own key ([unified billing](https://developers.cloudflare.com/ai-gateway/features/unified-billing/)). Auto Router also lists `xai/grok-4.5`, `grok-4.6`, `grok-4.7` as candidates ([auto router](https://developers.cloudflare.com/ai-gateway/features/routing/auto-router/)).

Other supported providers (provider pages in the docs index): Anthropic, Azure OpenAI, Baseten, Amazon Bedrock, Cartesia, Cerebras, Cohere, Deepgram, DeepSeek, ElevenLabs, Fal AI, Google AI Studio, Groq, HuggingFace, Ideogram, Mistral, OpenAI, OpenRouter, Parallel, Perplexity, Replicate, Google Vertex AI, Workers AI, plus Custom Providers ([llms.txt](https://developers.cloudflare.com/ai-gateway/llms.txt)). Cloudflare's 2026-04-16 post describes a unified inference layer for "14+ providers" ([blog](https://blog.cloudflare.com/ai-platform)); the catalog today shows about 35 provider prefixes ([catalog](https://developers.cloudflare.com/ai/models/)).

## Features

| Feature | What the docs say | Source |
|---|---|---|
| **Caching** | Off by default. Exact-match only (SHA-256 of provider, endpoint, model, auth header, full body). Text and image responses. `cf-aig-cache-status: HIT/MISS`; per-request TTL header; max TTL 1 month; 25 MB cacheable request. Semantic caching only "planned". Separate **prompt caching** page for provider-side prefix reuse. | [caching](https://developers.cloudflare.com/ai-gateway/features/caching/), [limits](https://developers.cloudflare.com/ai-gateway/reference/limits/) |
| **Rate limiting** | Requests per window, fixed or sliding; returns 429. Set per gateway. | [rate limiting](https://developers.cloudflare.com/ai-gateway/features/rate-limiting/) |
| **Routing** | Auto Router (`cloudflare/auto` picks cheapest adequate model), model aliases (`custom/support-fast`), multi-provider routing, dynamic routes (conditions, percentage splits, rate/budget limit nodes, versions with instant rollback, metadata-driven), retries/fallback | [routing](https://developers.cloudflare.com/ai-gateway/features/routing/), [dynamic](https://developers.cloudflare.com/ai-gateway/features/routing/dynamic-routing/) |
| **Logging** | Enabled by default per gateway: prompt, response, provider, timestamp, status, tokens, cost, duration, user agent; per-request override `cf-aig-collect-log`. New customers (first gateway on/after 2026-09-24) store logs in Workers Logs; older use Legacy Logs (100k logs on Free, 10M per gateway on Paid). Logpush export (4 jobs, 1 MB per log). OpenTelemetry trace export. Custom metadata up to 10 entries / 12 KB per request. Payments through Unified Billing/x402 are always logged (metadata, not bodies). | [logging](https://developers.cloudflare.com/ai-gateway/observability/logging/), [pricing](https://developers.cloudflare.com/ai-gateway/reference/pricing/), [limits](https://developers.cloudflare.com/ai-gateway/reference/limits/), [OTEL](https://developers.cloudflare.com/ai-gateway/observability/otel-integration/) |
| **Guardrails** | Uses `@cf/meta/llama-guard-3-8b` for content hazards S1-S14 and `@cf/meta/prompt-guard-2-86m` for prompt injection (P1); one policy per gateway; each category Flag/Block/Ignore; block returns error 2016 (prompt) or 2017 (response). Does not support streaming requests. Billed as Workers AI inference. | [guardrails](https://developers.cloudflare.com/ai-gateway/features/guardrails/), [model types](https://developers.cloudflare.com/ai-gateway/features/guardrails/supported-model-types/) |
| **DLP** | Scans prompts and responses with Cloudflare One DLP engines; free on all plans; without Zero Trust you get 2 predefined profiles (Financial Information; Social/Insurance/National Identifier numbers); with Zero Trust all profiles incl. custom, datasets, OCR. Does not decode base64 images or attachments. Buffers streamed responses. Cache hits skip DLP. | [DLP](https://developers.cloudflare.com/ai-gateway/features/dlp/), [pricing](https://developers.cloudflare.com/ai-gateway/reference/pricing/) |
| **Policies** (new 2026-12-04) | Who (identity from Cloudflare Access JWT, country, `cf-aig-metadata`) x which models/providers x allow/cap/block, optional CEL conditions; replaces "spend limits". After the first policy exists, unmatched requests get 403. | [policies](https://developers.cloudflare.com/ai-gateway/features/policies/) |
| **Evals** | I could not find an evaluations feature in the current AI Gateway docs index (sidebar has no Evaluations page; the only hits are in guardrails text and a stray "Optimize... evaluations" line). Treat as removed or not documented. | [llms.txt](https://developers.cloudflare.com/ai-gateway/llms.txt), [changelog](https://developers.cloudflare.com/ai-gateway/changelog/) |
| **Unified Billing** | Load credits (credit/debit card only), call providers incl. xAI, one Cloudflare bill; 5% fee on credit purchases, provider per-token rates passed through; rate limit 200 req/60 s per gateway for Cloudflare-managed credentials; optional Zero Data Retention routing; "Require provider credentials" setting blocks fall-through to credits | [unified billing](https://developers.cloudflare.com/ai-gateway/features/unified-billing/), [limits](https://developers.cloudflare.com/ai-gateway/reference/limits/) |
| **BYOK** | Store provider keys on the gateway; credential precedence is request key, then stored key (alias `default`), then Unified Billing | [BYOK](https://developers.cloudflare.com/ai-gateway/configuration/bring-your-own-keys/), [unified billing](https://developers.cloudflare.com/ai-gateway/features/unified-billing/) |
| **Authenticated gateways** | Required for all new gateways since 2026-11-03 (`cf-aig-authorization: Bearer <CF token>`) | [changelog](https://developers.cloudflare.com/ai-gateway/changelog/) |
| **Machine Payments (x402)** | Pay for inference from a stablecoin wallet; US-based account with card on file; `Payment-Method: x402`; only `/ai/run`; eligible models z-ai/glm-4.7-flash, google/gemma-4-26b-a4b-it, openai/gpt-oss-20b, alibaba/qwen3.8-27b | [machine payments](https://developers.cloudflare.com/ai-gateway/features/machine-payments/) |
| **Other** | Web Search API (2026-10-02), WebSocket realtime/non-realtime APIs, Cloudflare Access integration, custom domains, custom costs, User Insights (spend anomaly), Audit logs for config changes | [llms.txt](https://developers.cloudflare.com/ai-gateway/llms.txt), [changelog](https://developers.cloudflare.com/ai-gateway/changelog/) |

Gateway limits: 10 gateways on Free, 20 on Paid, 64-char names ([limits](https://developers.cloudflare.com/ai-gateway/reference/limits/)).

## Why it matters for the hackathon

- **Audit and replay:** every model call becomes a log row (prompt, response, cost, user, metadata we set such as `case_id`, `inspector`, `action_id`), exportable with Logpush. This is the "auditability" judges want (20% adoptable in government) without writing logging code.
- **Grok integration point:** point the Agents SDK or OpenAI SDK at `.../grok` (keeping our xAI key via BYOK or request header) and we immediately get caching, logging, DLP and fallback to a Workers AI model if Grok rate-limits.
- **PII control:** DLP profiles can block SSNs etc. before text leaves for Grok. DLP does not scan base64 images, so scanned-page images are not inspected (limitation above).

## Open questions

- Is there any AI Gateway "evaluations" feature left? (not found)
- Does the gateway cache or log image payloads for scanned pages (25 MB limit; storage cost)? Not documented in what I read.
- Does the hackathon provide an xAI key (BYOK) or should we load Unified Billing credits (5% fee)?
- Exact Guardrails model list for non-text types, and Grok-specific streaming behavior with Guardrails (Guardrails does not support `stream: true`).
