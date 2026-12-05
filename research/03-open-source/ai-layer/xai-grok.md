---
title: xAI Grok API facts and framework compatibility
type: concept
domain: platform
confidence: MEDIUM
sources: [https://docs.x.ai/docs/models, https://docs.x.ai/docs/models/grok-4.7, https://docs.x.ai/docs/guides/function-calling, https://docs.x.ai/docs/guides/structured-outputs, https://docs.x.ai/docs/guides/files, https://docs.x.ai/docs/guides/files/chat-with-files, https://docs.grok.com/developers/quickstart, https://www.developersdigest.tech/models/data-retention/xai, https://privateaiapi.com/xai-api-data-retention]
related: [comparison.md, recommendation.md, reference-architecture.md]
updated: 2026-12-05
---

# xAI Grok API facts and framework compatibility

Read 2026-12-05. The docs site now brands itself "SpaceXSI Docs" (docs.x.ai and docs.grok.com); the API host is still `https://api.x.ai/v1`. Model lineups change fast: **re-check `GET /v1/models` on the day.**

## Models and price (per 1M tokens)

Source: [docs.x.ai/docs/models](https://docs.x.ai/docs/models) and Alexandria's xAI docs reader (same data, prices under 200k prompt tokens).

| Model | Context | Input | Cached input | Output | Note |
|---|---|---|---|---|---|
| `grok-4.7` | 500k | $2.00 | $0.50 | $6.00 | "Flagship", Text+Image in, configurable reasoning (low/medium/high/xhigh, default high), 150 req/s, 50M tokens/min, batch API supported |
| `grok-4.6` | 500k | $2.00 | $0.50 | $6.00 | |
| `grok-4.5` | 500k | $2.00 | $0.30 | $6.00 | |
| `grok-4.3` | 1M | $1.25 | $0.20 | $2.50 | cheaper, long context |
| `grok-4.20-0309-reasoning` / `-non-reasoning` / `-multi-agent-0309` | 1M | $1.25 | $0.20 | $2.50 | |

Above 200k prompt tokens prices double. Docs say older slugs were retired and some redirect to `grok-4.3` (per [Pydantic AI docs](https://ai.pydantic.dev/docs/ai/models/xai)), so older tutorials using `grok-beta`, `grok-3`, `grok-4-1-fast` will break or silently change. Knowledge cutoff of Grok 4.7: May 2026.

**Cost sanity.** A 40-page report at about 1,500 tokens/page is about 60k tokens: about $0.12 input per full read at grok-4.7. Cheap enough to re-read documents rather than build elaborate caches for a demo.

## API surface

- **OpenAI compatible** at `base_url="https://api.x.ai/v1"`; Responses API (`/v1/responses`, recommended in the quickstart), chat completions, files, batches, images ([quickstart](https://docs.grok.com/developers/quickstart)). Official `xai-sdk` Python also exists ([xai-org/xai-sdk-python](https://github.com/xai-org/xai-sdk-python), 654 stars, Apache-2.0, pushed 2026-10-30).
- **Function calling**: standard JSON-schema tools, `tool_choice` auto/required/none/specific, parallel calls on by default; with streaming the call arrives whole in one chunk ([guide](https://docs.x.ai/docs/guides/function-calling)). Built-in server-side tools (web/X search, document search) run on xAI servers; custom tools pause and return to you.
- **Structured outputs**: `response_format: {type: "json_schema"}`; tool-call arguments always strictly conform (strict implicitly true). Supported subset: string/number/integer/boolean/null/enum/const/array/object/anyOf; `allOf` single subschema; `$ref` non-circular only; `additionalProperties` defaults to **false**; `minLength` guaranteed up to 2,048, `minItems` 256; `pattern` via regex subset; `if/then/else`, `not`, multi-`allOf` are best-effort only. Structured outputs together with tools: Grok 4 family only ([guide](https://docs.x.ai/docs/guides/structured-outputs)). **Implication:** recursive Pydantic models (circular `$ref`) are not supported; flatten citation/block trees.
- **Files and PDFs**: attach with `{"type":"input_file","file_url"|"file_id": ...}` in the Responses API; the platform adds an `attachment_search` server-side tool, so the model *searches* documents agentically (document content does not sit in the message history). Max 512 MB per file; PDF, txt, md, csv, json and code supported; needs agentic models (grok-4.20, 4.5, 4.6, 4.7); no batch (`n>1`); billed per search tool invocation in addition to tokens ([files](https://docs.x.ai/docs/guides/files), [chat with files](https://docs.x.ai/docs/guides/files/chat-with-files)).
- **Images**: jpg/jpeg or png only, max 20 MiB each, unlimited count ([models page](https://docs.x.ai/docs/models)). **Implication for scanned PDFs:** rasterise pages to PNG and send as images, or OCR first; do not assume the Files API OCRs scans (not documented either way; untested).
- `logprobs` ignored on grok-4.20+.

## Privacy (relevant to government adoption)

Third-party trackers citing docs.x.ai: 30-day default retention for abuse audit, no training on API data without permission, Zero Data Retention (ZDR) enable-able by team admins in the Console (turning it on disables stored responses, Files, Collections, Batch and deferred completions), US-only regional processing ([DevelopersDigest](https://www.developersdigest.tech/models/data-retention/xai), [privateaiapi](https://privateaiapi.com/xai-api-data-retention)). One other source says ZDR is enterprise-only ([basenor](https://www.basenor.com/blogs/news/grok-build-api-zero-data-retention-your-privacy-questions-answered)); sources conflict. **Verify on docs.x.ai before claiming anything to judges.** Hackathon data is public/simulated, so this matters for the adoption narrative, not for the demo itself.

## Framework support matrix

| Framework | Grok path | Evidence |
|---|---|---|
| Pydantic AI | native `xai:grok-4.7`, `XaiModel`, uses xai-sdk | verified, [docs](https://pydantic.dev/docs/ai/models/xai) |
| LangGraph / LangChain | `langchain-xai` `ChatXAI` | verified, [docs](https://docs.langchain.com/oss/python/integrations/chat/xai) |
| Vercel AI SDK | `@ai-sdk/xai` | verified, [xAI overview uses it](https://docs.x.ai/docs/overview) |
| Mastra | `xai/grok-4.7` router id | verified, [docs](https://mastra.ai/models/providers/xai) |
| Agno | `agno.models.xai.xAI`, `xAIResponses` | verified, [docs](https://docs.agno.com/models/providers/native/xai/overview) |
| smolagents | `LiteLLMModel("xai/...")` | verified, [docs](https://huggingface.co/docs/smolagents/v1.22.0/examples/using_different_models) |
| Instructor | `from_provider("xai/...")` | verified, [docs](https://python.useinstructor.com/integrations/xai) |
| promptfoo | `xai:grok-4.7`, `xai:responses:` | verified, [docs](https://www.promptfoo.dev/docs/providers/xai) |
| OpenAI Agents SDK | custom `base_url` + chat completions model, or LiteLLM | generic path verified; xAI untested |
| CrewAI | LiteLLM fallback | generic verified; xAI string unverified |
| BAML | `openai-generic` with base_url | generic verified |
| LangExtract | OpenAI provider with base_url | third-party field notes; untested |
| Langfuse / OpenLLMetry / Ragas / DeepEval | judge or traced client via OpenAI-compatible base URL | plausible, untested |
| GraphRAG, LightRAG, Graphiti, Docling VLM, Marker `--use_llm` | OpenAI-compatible endpoint | plausible, unverified for xAI |

## Gotchas to test in the first hour
1. Strict schema: no recursion, `additionalProperties:false` default; run a Pydantic model through `model_json_schema()` and a live call.
2. Grok 4-family reasoning models reject `stop`, `presence_penalty`, `frequency_penalty` (promptfoo and smolagents docs).
3. Tool calling + structured output together on the same request.
4. Timeouts: reasoning models can be slow; official examples set a very long client timeout (3600 s).
5. Rate limits are generous (150 req/s on grok-4.7) but depend on account tier.

## Open questions
- Does xAI document OCR for scanned PDFs in Files/attachment_search? Not found.
- Does the hackathon provide credits/keys and which models do they enable?
- Embeddings: no xAI embedding model found in this pass; vector RAG needs another embedder (local sentence-transformers or Docling-chunk + BM25).
