---
title: LangExtract (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/google/langextract, https://www.nutrient.io/blog/langextract-vs-llamaindex-extraction-comparison, https://dev.to/amankumar_apiclaw/googles-langextract-on-a-custom-openai-compatible-api-model-ids-that-route-to-ollama-strict-8dd]
related: [../xai-grok.md, ../comparison.md, docling.md, instructor.md]
updated: 2026-12-05
---

# LangExtract (Google)

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [google/langextract](https://github.com/google/langextract) |
| Stars / license | 39,480 / Apache-2.0 (not an officially supported Google product) |
| Last push / language | 2026-12-01 / Python |

**What it is.** Few-shot extraction with **source grounding**: each extraction carries exact character offsets (`char_interval`) into the input text; `None` flags an unsupported (hallucinated) span; long-document chunking and multi-pass ([overview](https://alphasignal.ai/repo/google-s-langextract-quietly-hit-36k-stars-solving-ai-hallucinations-in), [comparison](https://www.nutrient.io/blog/langextract-vs-llamaindex-extraction-comparison)). Includes an HTML visualiser of highlighted spans.

**Limit.** Offsets point into text, so on scans "the grounding is only as good as the OCR upstream" ([Nutrient](https://www.nutrient.io/blog/langextract-vs-llamaindex-extraction-comparison)). Combine: Docling gives text + page/bbox per block; LangExtract extracts findings and offsets; map offset back to block to recover page+bbox.

**Grok support: PARTIAL.** Default Gemini; OpenAI provider works against any OpenAI-compatible gateway; pass `api_key` explicitly and keep `/v1` in `base_url` ([field notes](https://dev.to/amankumar_apiclaw/googles-langextract-on-a-custom-openai-compatible-api-model-ids-that-route-to-ollama-strict-8dd), a gateway vendor's blog). A Grok model id may need the explicit provider setting. Not run.

**Verdict.** Best source-grounding library for text. Use for the extraction step if time allows; otherwise the quote-substring validation pattern in [instructor.md](instructor.md) is a 20-line equivalent.

## Open questions
- Does structured-output mode work with Grok through the OpenAI provider (strict schemas)?
