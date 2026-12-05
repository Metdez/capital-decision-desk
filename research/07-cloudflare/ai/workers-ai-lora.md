---
title: Workers AI LoRA fine-tuned inference
type: concept
domain: platform
confidence: HIGH
sources:
  - https://developers.cloudflare.com/workers-ai/features/fine-tunes/
  - https://developers.cloudflare.com/workers-ai/features/fine-tunes/loras/
  - https://developers.cloudflare.com/workers-ai/features/fine-tunes/public-loras/
  - https://developers.cloudflare.com/workers-ai/changelog/
related:
  - ./models.md
  - ./workers-ai.md
  - ./README.md
updated: 2026-12-05
---

# Workers AI LoRA

You upload a LoRA adapter trained elsewhere and run it on top of a Cloudflare-hosted base model; the base weights are unchanged ([fine-tunes](https://developers.cloudflare.com/workers-ai/features/fine-tunes/)). The feature page calls it open beta and free during that period ([LoRAs](https://developers.cloudflare.com/workers-ai/features/fine-tunes/loras/)).

## Constraints (from the docs)

- Only non-quantized base models with the LoRA badge. In the current catalog the LoRA-flagged models are: `llama-3.2-11b-vision-instruct`, `llama-guard-3-8b`, `mistral-7b-instruct-v0.2-lora`, `qwen2.5-coder-32b-instruct` (active) and `gemma-2b-it-lora`, `gemma-7b-it-lora`, `llama-2-7b-chat-hf-lora`, `llama-3.2-3b-instruct`, `qwq-32b` (deprecated 2026-11-20) ([models.md](./models.md)).
- Adapter rank `r <= 8` (up to 32 also mentioned), file under 300 MB, files named exactly `adapter_config.json` and `adapter_model.safetensors`, at most 100 adapters per account, `model_type` in the config must be `mistral`, `gemma` or `llama`.
- Create with `npx wrangler ai finetune create <model> <name> <folder>` or REST; assets cannot be edited after upload.
- Run by adding `"lora": "<finetune name>"` to the request.
- Public adapters named `cf-public-*` (magicoder, jigsaw-classification, cnn-summarization) target `mistral-7b-instruct-v0.1` / `@hf/mistral/mistral-7b-instruct-v0.2` - models the 2026-05-08 changelog lists as deprecated, so these public adapters are probably unusable now (unverified) ([public LoRAs](https://developers.cloudflare.com/workers-ai/features/fine-tunes/public-loras/), [changelog](https://developers.cloudflare.com/workers-ai/changelog/)).
- The changelog warns LoRA base models may be deprecated in the future and Cloudflare will announce replacements.

## Fit for us

Low priority for a one-day hackathon: no labeled inspection corpus to train on, and the active LoRA bases are 2024-era models. Prefer prompt + JSON schema + [Clairic](./models.md). If we ever fine-tune, a LoRA on `mistral-7b-instruct-v0.2-lora` for NBI-code-to-text classification is the only cheap on-platform route.

## Open questions

- Does `llama-3.2-11b-vision-instruct` LoRA support work for vision fine-tunes of scanned-page reading?
- Is the LoRA beta still free after Dec 2026?
