---
title: Workers AI (pricing, neurons, limits, batch, async, caching, structured output)
type: concept
domain: platform
confidence: HIGH
sources:
  - https://developers.cloudflare.com/workers-ai/
  - https://developers.cloudflare.com/workers-ai/platform/pricing/
  - https://developers.cloudflare.com/workers-ai/platform/limits/
  - https://developers.cloudflare.com/workers-ai/features/batch-api/
  - https://developers.cloudflare.com/workers-ai/features/batch-api/workers-binding/
  - https://developers.cloudflare.com/workers-ai/platform/event-subscriptions/
  - https://developers.cloudflare.com/workers-ai/features/prompt-caching/
  - https://developers.cloudflare.com/workers-ai/features/reject-if-busy/
  - https://developers.cloudflare.com/workers-ai/features/json-mode/
  - https://developers.cloudflare.com/workers-ai/features/function-calling/
  - https://developers.cloudflare.com/workers-ai/configuration/open-ai-compatibility/
  - https://developers.cloudflare.com/workers-ai/platform/data-usage/
  - https://developers.cloudflare.com/workers-ai/changelog/
related:
  - ./models.md
  - ./ai-gateway.md
  - ./workers-ai-lora.md
  - ./README.md
  - ../platform-fit/README.md
updated: 2026-12-05
---

# Workers AI

Serverless GPU inference on Cloudflare's network, called from a Worker through the `env.AI` binding, a REST API, or OpenAI-compatible endpoints ([overview](https://developers.cloudflare.com/workers-ai/)). Model list: [models.md](./models.md).

## Pricing and neurons

- Billed in **Neurons** at **$0.011 per 1,000 Neurons**; free allocation **10,000 Neurons/day** on both Free and Paid Workers plans, reset 00:00 UTC. Above the free amount you need Workers Paid ([pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)).
- The docs now show per-model unit prices (per M tokens, per audio minute, per image tile/step) which map 1:1 to neurons, e.g. gemma-4-26b-a4b-it is $0.10/M input = 9,091 neurons/M and $0.30/M output = 27,273 neurons/M. So the free 10,000 neurons/day is about 1.1M input tokens or 0.37M output tokens on that model (arithmetic from the pricing table).
- Cached input tokens are discounted on models that list a cached price (e.g. deepseek-v4.1-flash $0.006/M cached vs $0.30/M).
- Paid-gated models (kimi, glm-5.x, deepseek-v4 family, inkling-2-small) need Workers Paid **or** prepaid AI Gateway credits ([pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)).
- Pay with AI Gateway credits: set the gateway's "Workers AI billing" to Unified billing and name that gateway in the binding or REST call; credit-funded frontier-model requests get higher rate limits ([same page](https://developers.cloudflare.com/workers-ai/platform/pricing/), [ai-gateway.md](./ai-gateway.md)).
- Data egress or GPU hours are not billed separately; only the per-unit pricing above (as documented). Vectorize, R2, Browser Run etc. bill separately.

## Rate limits ([limits](https://developers.cloudflare.com/workers-ai/platform/limits/))

| Task type | Requests per minute |
|---|---|
| Text generation (default) | 300 |
| Text generation, paid-gated models | 20 (standard billing) / 50 (prepaid AI Gateway credits), per account per model |
| Text embeddings | 3,000 (bge-large-en-v1.5: 1,500) |
| Text classification | 2,000 |
| Image classification / object detection | 3,000 |
| Summarization | 1,500 |
| ASR, image-to-text, text-to-image, translation | 720 |

Wrangler local-mode inference counts toward these limits. Custom limits: request form linked on the page.

## Batch (async) API

- Send an array of requests with `{ queueRequest: true }`; the call returns `{status:"queued", model, request_id}`, then poll with `env.AI.run(model, {request_id})` until responses arrive. Payload must be under 10 MB ([batch](https://developers.cloudflare.com/workers-ai/features/batch-api/), [binding](https://developers.cloudflare.com/workers-ai/features/batch-api/workers-binding/)).
- Redesigned 2026-03-19 as a pull-based system that processes the queue as capacity frees up, so batch jobs do not fail with out-of-capacity errors ([changelog](https://developers.cloudflare.com/workers-ai/changelog/)).
- Only models with the Batch badge: gemma-4-26b-a4b-it, qwen3.8-27b, gpt-oss-120b/20b, llama-3.3-70b-fp8-fast, llama-4-scout, deepseek-v4-flash, kimi-k2.6, qwen3-30b (several deprecated), bge-base/large/small, m2m100, whisper-large-v3-turbo, nova-3, aura-1/2, smart-turn ([models.md](./models.md)).
- Fits our job of embedding or extracting 170 PDFs overnight without babysitting rate limits.

## Event subscriptions (async notifications)

Workers AI can publish events such as `batch.queued` to a Cloudflare Queue ([event subscriptions](https://developers.cloudflare.com/workers-ai/platform/event-subscriptions/)). Only `batch.queued` was visible in my extract; other event names not confirmed.

## Latency and capacity controls

- **Prompt (prefix) caching:** on by default for select models; send header `x-session-affinity: <session id>` to land on the same instance and raise cache hits ([prompt caching](https://developers.cloudflare.com/workers-ai/features/prompt-caching/)).
- **`rejectIfBusy`:** option on synchronous calls to fail fast instead of waiting in a capacity queue ([reject busy](https://developers.cloudflare.com/workers-ai/features/reject-if-busy/)).

## Structured output and tools

- **JSON mode:** OpenAI-style `response_format` (`json_object` or `json_schema`) ([JSON mode](https://developers.cloudflare.com/workers-ai/features/json-mode/)).
- **Function calling:** "traditional" (you execute tools) and "embedded" (`runWithTools` in `@cloudflare/ai-utils` executes tool code beside inference, including tools generated from an OpenAPI spec) ([function calling](https://developers.cloudflare.com/workers-ai/features/function-calling/)).
- **OpenAI compatibility:** `/ai/v1/chat/completions` and `/ai/v1/embeddings` work with the OpenAI SDK; Responses API on some models ([compat](https://developers.cloudflare.com/workers-ai/configuration/open-ai-compatibility/)). 2026-02-17 fixed tool-call round trips for `/v1/chat/completions` ([changelog](https://developers.cloudflare.com/workers-ai/changelog/)).
- **Extraction and decision model families:** Clairic (extraction) and Clef (decision) ([models.md](./models.md)).
- **`toMarkdown`:** document conversion, see [markdown-conversion.md](./markdown-conversion.md).
- **LoRA:** see [workers-ai-lora.md](./workers-ai-lora.md).
- **Framework adapters:** `createAI` from `agents/models/ai-sdk` or `agents/models/pi-ai` (replaces `workers-ai-provider` and `ai-gateway-provider` per the 2026-10-21 AI Gateway changelog), `@cloudflare/tanstack-ai`, LangChain, etc. ([AI SDK](https://developers.cloudflare.com/workers-ai/configuration/ai-sdk/), [changelog](https://developers.cloudflare.com/ai-gateway/changelog/)).

## Data handling (matters for "adoptable in government")

Cloudflare states zero data retention for standard inference (inputs/outputs not retained after the response), no training on Customer Content, and no sharing with other customers. Storage you direct (R2, Vectorize, Durable Objects, AI Gateway logs/caching, batch queues, uploaded adapters) is retained per that feature ([data usage](https://developers.cloudflare.com/workers-ai/platform/data-usage/)). Third-party providers reached via AI Gateway process data under their own terms (same page). Compliance certifications are the other agent's scope: [../platform-fit/README.md](../platform-fit/README.md).

## Fit for us

Cheap default for embeddings, classification and bulk extraction (batch); GPU-less deployment; free tier covers a hackathon demo. Weak spot: no OCR model and low concurrency on paid-gated frontier models (20 rpm) - route heavy reasoning to Grok through [AI Gateway](./ai-gateway.md). Developer-platform context (Workers, R2, D1, Queues): [../developer-platform/README.md](../developer-platform/README.md).

## Open questions

- Is the 10,000 neurons/day free allocation enough for ~170 PDFs of scanned pages through a vision model? Needs a measured token count per page image.
- Full list of Workers AI event names beyond `batch.queued`.
- Behavior of `x-session-affinity` on third-party (Grok) models via the gateway.
