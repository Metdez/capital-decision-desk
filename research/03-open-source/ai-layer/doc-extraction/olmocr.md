---
title: olmOCR (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/allenai/olmocr, https://hysenlabs.com/projects/allenai-olmocr, https://faun.dev/toolbox/olmocr-vs-paddleocr]
related: [../xai-grok.md, ../comparison.md, docling.md]
updated: 2026-12-05
---

# olmOCR (Ai2)

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [allenai/olmocr](https://github.com/allenai/olmocr) |
| Stars / license | 19,865 / Apache-2.0 |
| Last push / language | 2026-03-25 / Python |

**What it is.** 7B vision-language model + pipeline: PDF page images to Markdown, strong on hard scans, tables, handwriting. Needs an NVIDIA GPU (12 GB+) or a remote vLLM server; no CPU path ([review](https://hysenlabs.com/projects/allenai-olmocr), [comparison](https://faun.dev/toolbox/olmocr-vs-paddleocr)). Outputs Markdown, not bbox provenance (per reviews; unverified).

**Fit.** No GPU at a hackathon table; no bbox citations. Last push 8 months ago.

**Verdict.** Skip. Revisit at 3 months for the worst scanned pages with a GPU box.

## Open questions
- Does current olmOCR emit coordinates? Not confirmed.
