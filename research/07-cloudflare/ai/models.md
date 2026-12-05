---
title: Workers AI model catalog (all 76 models) plus unified third-party catalog
type: dataset
domain: platform
confidence: HIGH
sources:
  - https://developers.cloudflare.com/workers-ai/models/
  - https://developers.cloudflare.com/workers-ai/platform/pricing/
  - https://developers.cloudflare.com/ai/models/
  - https://developers.cloudflare.com/workers-ai/platform/limits/
  - https://developers.cloudflare.com/changelog/post/2026-11-05-planned-model-deprecations/
  - https://developers.cloudflare.com/ai-search/configuration/models/supported-models/
related:
  - ./README.md
  - ./workers-ai.md
  - ./ai-gateway.md
  - ./workers-ai-lora.md
  - ./agent-stack-on-cloudflare.md
  - ../../01-data/bridges/docs/ocr-needs.md
updated: 2026-12-05
---

# Workers AI model catalog (all 76 models)

Scraped 2026-12-05 from the live catalog (`/workers-ai/models/` lists "We found 76 models") and every per-model page (each page's `index.md`). Nothing below is from memory. Each ID is prefixed `@cf/<author>/...`; call it with `env.AI.run("<id>", ...)`.

## How to read the table

- **Context** = context window in tokens as printed on the model page; `n/l` = not listed on the page (embedding, audio, image models usually have none).
- **FC** = "Function calling: Yes" flag. `no` means the page does not carry the flag (not proof the model cannot do tools).
- **Vision / Reason / Batch** come from the capability badges on each page. Batch = supported by the asynchronous Batch API ([workers-ai.md](./workers-ai.md)).
- **LoRA** = page flags LoRA support (see [workers-ai-lora.md](./workers-ai-lora.md)).
- **Status:** `DEPRECATED 2026-11-20` means the page shows a Deprecated date of 11/20/2026. The deprecation changelog says that from that date these models "will stop returning responses" and fail with HTTP 410 Gone, error code 5028 ([changelog](https://developers.cloudflare.com/changelog/post/2026-11-05-planned-model-deprecations/)). Today is 2026-12-05, so treat all 24 as **dead for new work** even though they are still listed in the catalog (I did not call them to confirm). `partner` = third-party model hosted by Cloudflare under a partner flag. `realtime` = websocket/streaming flag.
- **Price** is the "Unit Pricing" row of the model page. Neurons conversion is on the [pricing page](https://developers.cloudflare.com/workers-ai/platform/pricing/) ($0.011 per 1,000 neurons).
- Several models have no listed price (Apertus, EuroLLM, FLUX.1 schnell page, etc.); the pricing page lists FLUX.1 schnell at $0.0000528 per 512x512 tile and $0.0001056 per step.

## Counts

| Slice | Count |
|---|---|
| Models in catalog | 76 |
| Deprecated 2026-11-20 | 24 |
| Active | 52 |
| Text Generation (LLM, incl. vision LLMs) | 41 (16 of them deprecated) |
| Text Embeddings + Multimodal Embeddings | 8 |
| Text-to-Image | 10 (incl. 1 inpainting) |
| Speech-to-text / Text-to-speech | 5 / 4 |
| Image-to-Text (dedicated) | 2 |
| Classification (text 2, image 1) | 3 |
| Translation | 2 |
| Other ("Dumb Pipe": audio turn detection) | 1 |

There is no summarization, object-detection or dedicated OCR/document model left in the catalog. The 2026-05-08 deprecation removed `bart-large-cnn` (summarization) and the pricing/how-it-works pages still reference `@cf/facebook/detr-resnet-50` (object detection) used inside `toMarkdown`, but it is not in the list of 76 ([changelog](https://developers.cloudflare.com/workers-ai/changelog/), [how it works](https://developers.cloudflare.com/workers-ai/features/markdown-conversion/how-it-works/)). Guardrails also uses `@cf/meta/prompt-guard-2-86m`, which is not in the catalog either ([guardrails](https://developers.cloudflare.com/ai-gateway/features/guardrails/)). The pricing page still prices models removed from the catalog (llama-3.1-8b-instruct-fp8-fast, mistral-7b v0.1, gemma-3-12b-it, kimi-k2.5 and others); the 2026-05-08 changelog says these were deprecated on 2026-05-30.

Models that require the Workers Paid plan or prepaid AI Gateway credits: kimi-k2.6, kimi-k2.7-code, glm-5.2, glm-5.3, glm-5.3-flash, deepseek-v4-flash-0731, deepseek-v4.1-flash-1017, deepseek-v4-pro-0813, inkling-2-small ([pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)). Those get 20 requests/min (50 with prepaid credits); other text-generation models get 300/min ([limits](https://developers.cloudflare.com/workers-ai/platform/limits/)).

## The full table

### Automatic Speech Recognition

| Model ID | Author | Context | FC | LoRA | Vision | Reason | Batch | Status | Price (per unit listed) |
|---|---|---|---|---|---|---|---|---|---|
| `@cf/deepgram/flux` | deepgram | n/l | no | no |  |  |  | partner, realtime | $0.0077 per audio minute (websocket) |
| `@cf/deepgram/nova-3` | deepgram | n/l | no | no |  |  | Yes | partner, realtime | $0.0052 per audio minute, $0.0092 per audio minute (websocket) |
| `@cf/openai/whisper` | openai | n/l | no | no |  |  |  | active | $0.000453 per audio minute |
| `@cf/openai/whisper-large-v3-turbo` | openai | n/l | no | no |  |  | Yes | active | $0.000513 per audio minute |
| `@cf/openai/whisper-tiny-en` | openai | n/l | no | no |  |  |  | DEPRECATED 2026-11-20, beta | n/l |

### Dumb Pipe

| Model ID | Author | Context | FC | LoRA | Vision | Reason | Batch | Status | Price (per unit listed) |
|---|---|---|---|---|---|---|---|---|---|
| `@cf/pipecat-ai/smart-turn-v2` | pipecat-ai | n/l | no | no |  |  | Yes | realtime | $0.000338 per audio minute |

### Image Classification

| Model ID | Author | Context | FC | LoRA | Vision | Reason | Batch | Status | Price (per unit listed) |
|---|---|---|---|---|---|---|---|---|---|
| `@cf/microsoft/resnet-50` | microsoft | n/l | no | no |  |  |  | active | $0.00000251 per inference request |

### Image-to-Text

| Model ID | Author | Context | FC | LoRA | Vision | Reason | Batch | Status | Price (per unit listed) |
|---|---|---|---|---|---|---|---|---|---|
| `@cf/llava-hf/llava-1.5-7b-hf` | llava-hf | n/l | no | no |  |  |  | DEPRECATED 2026-11-20, beta | n/l |
| `@cf/moondream/moondream3.1-9B-A2B` | moondream | n/l | no | no | Yes |  |  | active | $0.30/M in, $1.00/M out |

### Multimodal Embeddings

| Model ID | Author | Context | FC | LoRA | Vision | Reason | Batch | Status | Price (per unit listed) |
|---|---|---|---|---|---|---|---|---|---|
| `@cf/google/embeddinggemma-2` | google | 8,192 | no | no |  |  |  | active | $0.0017/M in |

### Text Classification

| Model ID | Author | Context | FC | LoRA | Vision | Reason | Batch | Status | Price (per unit listed) |
|---|---|---|---|---|---|---|---|---|---|
| `@cf/baai/bge-reranker-base` | baai | n/l | no | no |  |  |  | active | $0.00311/M in |
| `@cf/huggingface/distilbert-sst-2-int8` | huggingface | n/l | no | no |  |  |  | active | $0.0263/M in |

### Text Embeddings

| Model ID | Author | Context | FC | LoRA | Vision | Reason | Batch | Status | Price (per unit listed) |
|---|---|---|---|---|---|---|---|---|---|
| `@cf/baai/bge-base-en-v1.5` | baai | 153,600 | no | no |  |  | Yes | active | $0.0666/M in |
| `@cf/baai/bge-large-en-v1.5` | baai | n/l | no | no |  |  | Yes | active | $0.204/M in |
| `@cf/baai/bge-m3` | baai | 60,000 | no | no |  |  |  | active | $0.0118/M in |
| `@cf/baai/bge-small-en-v1.5` | baai | n/l | no | no |  |  | Yes | active | $0.0202/M in |
| `@cf/google/embeddinggemma-300m` | google | n/l | no | no |  |  |  | DEPRECATED 2026-11-20, beta | n/l |
| `@cf/pfnet/plamo-embedding-1b` | pfnet | n/l | no | no |  |  |  | active | $0.0186/M in |
| `@cf/qwen/qwen3-embedding-0.6b` | qwen | 8,192 | no | no |  |  |  | active | $0.0118/M in |

### Text Generation

| Model ID | Author | Context | FC | LoRA | Vision | Reason | Batch | Status | Price (per unit listed) |
|---|---|---|---|---|---|---|---|---|---|
| `@cf/aisingapore/gemma-sea-lion-v4-27b-it` | aisingapore | 128,000 | no | no |  |  |  | active | $0.351/M in, $0.555/M out |
| `@cf/cloudflare/clairic` | cloudflare | 65,536 | no | no | Yes |  |  | preview | $0.10/M in |
| `@cf/cloudflare/clairic-flash` | cloudflare | 65,536 | no | no | Yes |  |  | preview | $0.10/M in |
| `@cf/cloudflare/clef` | cloudflare | 65,536 | no | no | Yes |  |  | active | $0.24/M in |
| `@cf/cloudflare/clef-flash` | cloudflare | 24,576 | no | no | Yes |  |  | active | $0.038/M in |
| `@cf/cloudflare/clef-omni` | cloudflare | 64,000 | no | no | Yes |  |  | active | $0.15/M in |
| `@cf/daily-co/phonellm-mini-alpha-2` | daily-co | 262,140 | Yes | no |  |  |  | active | $0.06/M in, $0.24/M out |
| `@cf/deepseek-ai/deepseek-r1-distill-qwen-32b` | deepseek-ai | 80,000 | no | no |  | Yes |  | DEPRECATED 2026-11-20 | $0.497/M in, $4.881/M out |
| `@cf/deepseek-ai/deepseek-v4-flash-0731` | deepseek-ai | 1,048,576 | Yes | no |  | Yes | Yes | DEPRECATED 2026-11-20 | $0.44/M in, $1.32/M out, $0.014/M cached |
| `@cf/deepseek-ai/deepseek-v4-pro-0813` | deepseek-ai | 1,048,576 | Yes | no |  | Yes |  | DEPRECATED 2026-11-20 | $1.32/M in, $3.96/M out, $0.044/M cached |
| `@cf/deepseek-ai/deepseek-v4.1-flash-1017` | deepseek-ai | 1,048,576 | Yes | no | Yes | Yes |  | active | $0.30/M in, $1.20/M out, $0.006/M cached |
| `@cf/google/gemma-2b-it-lora` | google | 8,192 | no | Yes |  |  |  | DEPRECATED 2026-11-20, beta | n/l |
| `@cf/google/gemma-4-26b-a4b-it` | google | 256,000 | Yes | no | Yes | Yes | Yes | active | $0.10/M in, $0.30/M out |
| `@cf/google/gemma-7b-it-lora` | google | 3,500 | no | Yes |  |  |  | DEPRECATED 2026-11-20, beta | n/l |
| `@cf/ibm-granite/granite-4.0-h-micro` | ibm-granite | 131,000 | Yes | no |  |  |  | active | $0.017/M in, $0.112/M out |
| `@cf/meta-llama/llama-2-7b-chat-hf-lora` | meta-llama | 8,192 | no | Yes |  |  |  | DEPRECATED 2026-11-20, beta | n/l |
| `@cf/meta/llama-3.1-8b-instruct-fp8` | meta | 32,000 | no | no |  |  |  | DEPRECATED 2026-11-20 | $0.152/M in, $0.287/M out |
| `@cf/meta/llama-3.2-11b-vision-instruct` | meta | 128,000 | no | Yes | Yes |  |  | active | $0.0485/M in, $0.676/M out |
| `@cf/meta/llama-3.2-1b-instruct` | meta | 60,000 | no | no |  |  |  | DEPRECATED 2026-11-20 | $0.027/M in, $0.201/M out |
| `@cf/meta/llama-3.2-3b-instruct` | meta | 80,000 | no | Yes |  |  |  | DEPRECATED 2026-11-20 | $0.0509/M in, $0.335/M out |
| `@cf/meta/llama-3.3-70b-instruct-fp8-fast` | meta | 24,000 | Yes | no |  |  | Yes | active | $0.293/M in, $2.253/M out |
| `@cf/meta/llama-4-scout-17b-16e-instruct` | meta | 131,000 | Yes | no | Yes |  | Yes | active | $0.27/M in, $0.85/M out |
| `@cf/meta/llama-guard-3-8b` | meta | 131,072 | no | Yes |  |  |  | active | $0.484/M in, $0.03/M out |
| `@cf/mistral/mistral-7b-instruct-v0.2-lora` | mistral | 15,000 | no | Yes |  |  |  | active | n/l |
| `@cf/mistralai/mistral-small-3.1-24b-instruct` | mistralai | 128,000 | Yes | no |  |  |  | active | $0.351/M in, $0.555/M out |
| `@cf/moonshotai/kimi-k2.6` | moonshotai | 262,144 | Yes | no | Yes | Yes | Yes | DEPRECATED 2026-11-20 | $0.95/M in, $4.00/M out, $0.16/M cached |
| `@cf/moonshotai/kimi-k2.7-code` | moonshotai | 262,144 | Yes | no | Yes | Yes |  | DEPRECATED 2026-11-20 | $0.95/M in, $4.00/M out, $0.19/M cached |
| `@cf/nvidia/nemotron-3-120b-a12b` | nvidia | 256,000 | Yes | no |  | Yes |  | DEPRECATED 2026-11-20 | $0.50/M in, $1.50/M out |
| `@cf/openai/gpt-oss-120b` | openai | 128,000 | Yes | no |  | Yes | Yes | active | $0.35/M in, $0.75/M out |
| `@cf/openai/gpt-oss-20b` | openai | 128,000 | Yes | no |  | Yes | Yes | active | $0.20/M in, $0.30/M out |
| `@cf/qwen/qwen2.5-coder-32b-instruct` | qwen | 32,768 | no | Yes |  |  |  | active | $0.66/M in, $1.00/M out |
| `@cf/qwen/qwen3-30b-a3b-fp8` | qwen | 32,768 | Yes | no |  | Yes | Yes | DEPRECATED 2026-11-20 | $0.0509/M in, $0.335/M out |
| `@cf/qwen/qwen3.8-27b` | qwen | 262,144 | Yes | no | Yes | Yes | Yes | active | $0.45/M in, $3.20/M out, $0.05/M cached |
| `@cf/qwen/qwq-32b` | qwen | 24,000 | no | Yes |  | Yes |  | DEPRECATED 2026-11-20 | $0.66/M in, $1.00/M out |
| `@cf/swiss-ai/apertus-v1.5-8b` | swiss-ai | 262,144 | Yes | no | Yes |  |  | active | n/l |
| `@cf/thinkingmachines/inkling-2-small` | thinkingmachines | 1,048,576 | Yes | no | Yes | Yes |  | active | $0.30/M in, $1.00/M out, $0.10/M cached |
| `@cf/utter-project/eurollm-9b-it` | utter-project | 32,000 | Yes | no |  |  |  | active | n/l |
| `@cf/zai-org/glm-4.7-flash` | zai-org | 131,072 | Yes | no |  | Yes |  | active | $0.0605/M in, $0.40/M out |
| `@cf/zai-org/glm-5.2` | zai-org | 262,144 | Yes | no |  | Yes |  | DEPRECATED 2026-11-20 | $1.40/M in, $4.40/M out, $0.26/M cached |
| `@cf/zai-org/glm-5.3` | zai-org | 1,048,576 | Yes | no |  | Yes |  | active | $1.40/M in, $4.40/M out, $0.26/M cached |
| `@cf/zai-org/glm-5.3-flash` | zai-org | 1,048,576 | Yes | no | Yes | Yes |  | DEPRECATED 2026-11-20 | $0.15/M in, $0.50/M out, $0.03/M cached |

### Text-to-Image

| Model ID | Author | Context | FC | LoRA | Vision | Reason | Batch | Status | Price (per unit listed) |
|---|---|---|---|---|---|---|---|---|---|
| `@cf/black-forest-labs/flux-1-schnell` | black-forest-labs | n/l | no | no |  |  |  | active | n/l |
| `@cf/black-forest-labs/flux-2-dev` | black-forest-labs | n/l | no | no |  |  |  | partner | n/l |
| `@cf/black-forest-labs/flux-2-klein-4b` | black-forest-labs | n/l | no | no |  |  |  | partner | n/l |
| `@cf/black-forest-labs/flux-2-klein-9b` | black-forest-labs | n/l | no | no |  |  |  | partner | n/l |
| `@cf/bytedance/stable-diffusion-xl-lightning` | bytedance | n/l | no | no |  |  |  | DEPRECATED 2026-11-20, beta | $0.00 per step |
| `@cf/leonardo/lucid-origin` | leonardo | n/l | no | no |  |  |  | partner | $0.007 per 512 by 512 tile, $0.000132 per step |
| `@cf/leonardo/phoenix-1.0` | leonardo | n/l | no | no |  |  |  | partner | $0.00583 per 512 by 512 tile, $0.00011 per step |
| `@cf/lykon/dreamshaper-8-lcm` | lykon | n/l | no | no |  |  |  | DEPRECATED 2026-11-20 | n/l |
| `@cf/stabilityai/stable-diffusion-xl-base-1.0` | stabilityai | n/l | no | no |  |  |  | DEPRECATED 2026-11-20, beta | $0.00 per step |

### Text-to-Image (inpainting)

| Model ID | Author | Context | FC | LoRA | Vision | Reason | Batch | Status | Price (per unit listed) |
|---|---|---|---|---|---|---|---|---|---|
| `@cf/runwayml/stable-diffusion-v1-5-inpainting` | runwayml | n/l | no | no |  |  |  | DEPRECATED 2026-11-20, beta | $0.00 per step |

### Text-to-Speech

| Model ID | Author | Context | FC | LoRA | Vision | Reason | Batch | Status | Price (per unit listed) |
|---|---|---|---|---|---|---|---|---|---|
| `@cf/deepgram/aura-1` | deepgram | n/l | no | no |  |  | Yes | partner, realtime | $0.015 per 1k characters |
| `@cf/deepgram/aura-2-en` | deepgram | n/l | no | no |  |  | Yes | partner, realtime | $0.03 per 1k characters |
| `@cf/deepgram/aura-2-es` | deepgram | n/l | no | no |  |  | Yes | partner, realtime | $0.03 per 1k characters |
| `@cf/myshell-ai/melotts` | myshell-ai | n/l | no | no |  |  |  | DEPRECATED 2026-11-20 | $0.000205 per audio minute |

### Translation

| Model ID | Author | Context | FC | LoRA | Vision | Reason | Batch | Status | Price (per unit listed) |
|---|---|---|---|---|---|---|---|---|---|
| `@cf/ai4bharat/indictrans2-en-indic-1B` | ai4bharat | n/l | no | no |  |  |  | active | $0.342/M in, $0.342/M out |
| `@cf/meta/m2m100-1.2b` | meta | n/l | no | no |  |  | Yes | active | $0.342/M in, $0.342/M out |

## Task-specific notes the table cannot hold

- **Clairic / Clairic-flash (preview)** are "extraction models": you send `state` (text) plus `fields` with types (`text`, `date`, `number`, `list`, `estimate`...) and get typed answers with confidence scores; text answers carry source spans (character offsets into `state`). Up to 4 images per request (4 MiB each, 8 MiB total); images are billed as input tokens (32x32 px patch = 1 token). Clairic bills no output tokens. Promo price $0.10/M input until 2026-12-01, then $0.24/M per the pricing page ([Clairic page](https://developers.cloudflare.com/workers-ai/models/clairic/), [concepts](https://developers.cloudflare.com/workers-ai/concepts/extraction-models/), [pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)). Since today is after 2026-12-01 the page's $0.10 figure may be stale; the pricing page says $0.24 (open question).
- **Clef / Clef-flash / Clef-omni** are "decision models": you give `state` and named typed questions (`noul` yes/no probability, `choice`, `score`) and get probabilities per option plus confidence ([concepts](https://developers.cloudflare.com/workers-ai/concepts/decision-models/)). Good fit for "needs human review?", "severity bucket", "which bridge element".
- **gemma-4-26b-a4b-it** is the model `toMarkdown` uses to describe images ([how it works](https://developers.cloudflare.com/workers-ai/features/markdown-conversion/how-it-works/)).
- **moondream3.1-9B-A2B** describes itself as a vision model for "object detection, pointing, OCR, and structured output" ([page](https://developers.cloudflare.com/workers-ai/models/moondream3.1-9B-A2B/)); no context window listed.
- **Embedding dimensions:** bge-small 384, bge-base 768, bge-large 1,024, embeddinggemma-2 768 (supports a shorter `dimensions`, e.g. 256), bge-m3 and qwen3-embedding-0.6b 1,024 per the AI Search supported-models table ([supported models](https://developers.cloudflare.com/ai-search/configuration/models/supported-models/)). Vectorize caps vectors at 1,536 dims ([vectorize.md](./vectorize.md)). Conflict to resolve: the bge-m3 Workers AI page shows a 60,000-token context but AI Search lists 512 input tokens for it, and the Batch API docs use bge-m3 as the example although the bge-m3 page has no Batch badge.
- **Decision on reasoning knobs:** reasoning models expose levels (kimi-k2.6 `none|high`, deepseek-v4 `none|low|high|max`, qwen3.8-27b `low|medium|xhigh`, gpt-oss `low|medium|high`).

## Unified catalog (Workers AI + third-party through AI Gateway)

Since 2026-08-07 the same `env.AI.run()` binding and `/ai/` REST endpoints call third-party models, with AI Gateway providing logging, caching and billing ([changelog](https://developers.cloudflare.com/ai-gateway/changelog/)). The unified catalog at `/ai/models/` reported **319 models** when scraped: 76 `@cf` plus third-party by provider prefix: openai 38, google 32, minimax 18, alibaba 15, anthropic 15, recraft 15, **xai 15**, bytedance 12, black-forest-labs 9, pruna 9, klingai 8, elevenlabs 7, meta 6, lightricks 5, topaz 5, krea 4, inworld 3, moonshotai 3, and smaller sets ([catalog](https://developers.cloudflare.com/ai/models/)).

### xAI (Grok) models in the catalog

Call as `env.AI.run("xai/grok-4.7", {messages})` or `POST /accounts/{id}/ai/v1/chat/completions` with `"model": "xai/grok-4.7"` ([model page](https://developers.cloudflare.com/ai/models/xai/grok-4.7/)). All carry "Zero data retention: Yes" on their pages. Prices are USD per 1M tokens as shown by Cloudflare (provider price pass-through).

| Model ID | Task | Context | Input | Cached input | Output | Source |
|---|---|---|---|---|---|---|
| `xai/grok-4.7` | text + image in, function calling, structured outputs, reasoning low..xhigh | 500,000 | $2.00 (<200k) / $4.00 (>=200k) | $0.50 / $1.00 | $6.00 / $12.00 | [page](https://developers.cloudflare.com/ai/models/xai/grok-4.7/) |
| `xai/grok-4.6` | flagship reasoning, text + image | 500,000 | $2.00 / $4.00 | $0.50 / $1.00 | $6.00 / $12.00 | [page](https://developers.cloudflare.com/ai/models/xai/grok-4.6/) |
| `xai/grok-4.5` | coding/agentic, text + image | 500,000 | $2.00 / $4.00 | $0.30 / $0.60 | $6.00 / $12.00 | [page](https://developers.cloudflare.com/ai/models/xai/grok-4.5/) |
| `xai/grok-4.3` | agentic tool calling, text + image, reasoning none..high | 1,000,000 | $1.25 | $0.20 | $2.50 | [page](https://developers.cloudflare.com/ai/models/xai/grok-4.3/) |
| `xai/grok-4.20-0309-reasoning` | reasoning | 2,000,000 | $2.00 | $0.20 | $6.00 | [page](https://developers.cloudflare.com/ai/models/xai/grok-4.20-0309-reasoning/) |
| `xai/grok-4.20-0309-non-reasoning` | fast single pass | 2,000,000 | $2.00 | $0.20 | $6.00 | [page](https://developers.cloudflare.com/ai/models/xai/grok-4.20-0309-non-reasoning/) |
| `xai/grok-4.20-multi-agent-0309` | multi-agent | 2,000,000 | $2.00 | $0.20 | $6.00 | [page](https://developers.cloudflare.com/ai/models/xai/grok-4.20-multi-agent-0309/) |
| `xai/grok-stt` | speech-to-text, 25 languages, diarization, word timestamps | n/a | $0.001667 per audio minute ($0.003334 streaming) | | | [page](https://developers.cloudflare.com/ai/models/xai/grok-stt/) |
| `xai/grok-tts` | text-to-speech, 5 voices | n/a | $0.000015 per character | | | [page](https://developers.cloudflare.com/ai/models/xai/grok-tts/) |
| `xai/grok-voice` | realtime voice websocket | n/a | $0.05 per audio minute, $0.004 per text message | | | [page](https://developers.cloudflare.com/ai/models/xai/grok-voice/) |
| `xai/grok-imagine-image` | image generation/editing | n/a | $0.02 per image, $0.002 per input image | | | [page](https://developers.cloudflare.com/ai/models/xai/grok-imagine-image/) |
| `xai/grok-imagine-image-2.0`, `-quality`, `grok-imagine-video`, `grok-imagine-video-1.5-preview` | image/video | n/a | see pages | | | [catalog](https://developers.cloudflare.com/ai/models/) |

## Best picks for us (scanned inspection PDFs, structured extraction, RAG, tool-calling agent)

These are recommendations built on the facts above, not Cloudflare claims. Evaluate on a handful of our real scanned reports before committing.

| Need | Pick | Why |
|---|---|---|
| Read scanned / photographed inspection pages | **Grok vision model through AI Gateway** (`xai/grok-4.7` or `grok-4.3`, both text+image) as quality tier; **`@cf/google/gemma-4-26b-a4b-it`** ($0.10/$0.30 per M, vision, 256k, function calling, batch) as cheap on-platform tier; **`@cf/qwen/qwen3.8-27b`** (vision, 262k, batch) as second opinion; `@cf/moondream/moondream3.1-9B-A2B` for OCR/pointing | The dedicated OCR model slot is empty in the catalog, so scans go through a vision LLM. `toMarkdown` does NOT OCR PDFs (see [markdown-conversion.md](./markdown-conversion.md)). AI Search can OCR scanned PDFs for retrieval only ([ai-search.md](./ai-search.md)). Render PDF pages to PNG first (container sandbox or client side); I found no Workers AI PDF-to-image step. |
| Structured extraction with provenance | **Clairic** (typed fields, confidence, character-offset source spans; preview, up to 4 images per call) for field extraction; or JSON mode (`response_format` with a JSON schema) on gemma-4 / gpt-oss-120b / a Grok model | Clairic's spans give citation-style provenance for text; for page/box citations we must carry page numbers ourselves (open question: whether Clairic spans work for image inputs). |
| Human-review routing flags | **Clef-flash / Clef** decision models (`noul`/`choice`/`score` with probabilities) | Probabilities support "route to human if below threshold" |
| Embeddings for RAG | **`@cf/baai/bge-m3`** ($0.0118/M, 1,024 dims, multilingual) or **`@cf/qwen/qwen3-embedding-0.6b`** ($0.0118/M, 1,024 dims, 8,192 tokens, the AI Search default) or **`@cf/google/embeddinggemma-2`** ($0.0017/M, 768 dims, multimodal) + **`@cf/baai/bge-reranker-base`** ($0.00311/M) | All fit Vectorize's 1,536 dim cap. embeddinggemma-2 is 7x cheaper and can embed page images, but is newest and least proven. |
| Tool-calling agent (ontology tools, actions) | **Grok via AI Gateway** (sponsor, strong tool calling per its page) primary; on-platform fallbacks **`@cf/zai-org/glm-4.7-flash`** ($0.0605/$0.40, 131k, FC+reasoning, not paid-gated), **`@cf/openai/gpt-oss-120b`** ($0.35/$0.75, 128k, FC, batch), **`@cf/google/gemma-4-26b-a4b-it`** | glm-4.7-flash, gpt-oss-120b and gemma-4 are not on the paid-gated list so they keep the 300 req/min default and the free 10,000 neurons/day |
| Guardrail / safety classifier | `@cf/meta/llama-guard-3-8b` | What AI Gateway Guardrails uses |
| Voice (stretch) | `@cf/deepgram/flux` STT + `@cf/deepgram/aura-2-en` TTS, or `xai/grok-voice` | See [realtime-voice-agents.md](./realtime-voice-agents.md) |

Avoid for new work: anything marked DEPRECATED 2026-11-20 (kimi-k2.6/2.7-code, glm-5.2, glm-5.3-flash, deepseek-v4-flash/pro, nemotron-3-120b, qwen3-30b, qwq-32b, llama-3.2-1b/3b, llama-3.1-8b, llava, SDXL variants, melotts, whisper-tiny-en, embeddinggemma-300m, gemma/llama-2 LoRA bases).

## Open questions

- Do the 24 models actually return HTTP 410 today? Not tested (no API token used).
- Does `@cf/cloudflare/clairic` now cost $0.24/M input (pricing page) or still $0.10 (model page)?
- Does Clairic's source-span feature apply to image inputs, or only to text in `state`?
- Which engine does AI Search use for `use_ocr`? Docs do not name it.
- bge-m3 context window (60,000 vs 512) and Batch support conflict.
- Is a Grok model usable on the hackathon through Cloudflare Unified Billing, or must we bring the sponsor's xAI key (BYOK)?
- Printed Workers AI prices for models with no unit price (Apertus, EuroLLM, FLUX.1 schnell, Moondream context) are missing on their pages.
