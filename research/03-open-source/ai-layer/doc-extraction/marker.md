---
title: Marker (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/datalab-to/marker, https://github.com/datalab-to/surya, https://gyanaangan.in/blog/docling-vs-marker-vs-unstructured-in-2026-build-a-reliable-pdf-to-rag-ingestion-pipeline]
related: [../xai-grok.md, ../comparison.md, docling.md, surya.md]
updated: 2026-12-05
---

# Marker

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [datalab-to/marker](https://github.com/datalab-to/marker) |
| Stars / license | 41,188 / Apache-2.0 code |
| Last push / language | 2026-12-04 / Python |

**License flag.** Code Apache-2.0, but sibling Surya's README says model weights use a modified OpenRAIL-M "free for research, personal use, and startups under $5M funding/revenue" ([Surya README](https://github.com/datalab-to/surya)). Marker uses those models; I did not confirm Marker's own weight terms. **Check before any government commercial deployment.**

**What it is.** PDF to Markdown/JSON/HTML. JSON is a block tree per page; each block has a polygon (4 corners) ([README](https://github.com/datalab-to/marker)). `--use_llm` hybrid mode accepts OpenAI-compatible endpoints and Ollama (so a Grok base URL is plausible, unverified) and defaults to a Gemini model.

**Verdict.** Good quality and bbox output; weight-license uncertainty makes Docling the safer default.

## Open questions
- Marker weight license text and whether it matches Surya.
