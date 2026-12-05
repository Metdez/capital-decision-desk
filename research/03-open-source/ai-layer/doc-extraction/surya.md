---
title: Surya (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/datalab-to/surya]
related: [../xai-grok.md, ../comparison.md, marker.md]
updated: 2026-12-05
---

# Surya

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [datalab-to/surya](https://github.com/datalab-to/surya) |
| Stars / license | 21,654 / Apache-2.0 code; **model weights modified OpenRAIL-M** (free for research, personal, startups under $5M funding/revenue; otherwise commercial license) per its README |
| Last push / language | 2026-12-04 / Python |

**What it is.** OCR, layout detection, reading order, table recognition models (powers Marker). Gives line/word bboxes.

**Verdict.** Use only via Marker/standalone if license is acceptable; otherwise Docling's OCR engines (Tesseract/RapidOCR) cover the need.

## Open questions
- Whether a public-sector pilot counts as "commercial" under the weight license.
