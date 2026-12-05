---
title: Unstructured (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/Unstructured-IO/unstructured, https://unstructured.io/blog/how-to-parse-a-pdf-part-1]
related: [../xai-grok.md, ../comparison.md, docling.md]
updated: 2026-12-05
---

# Unstructured (open-source library)

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [Unstructured-IO/unstructured](https://github.com/Unstructured-IO/unstructured) |
| Stars / license | 15,818 / Apache-2.0 |
| Last push / language | 2026-12-05 / (gh shows HTML; code is Python) |

**What it is.** Typed element list (Title, NarrativeText, Table...) with metadata including page number and bounding-box coordinates under `hi_res` strategy ([blog](https://unstructured.io/blog/how-to-parse-a-pdf-part-1)). Strategies: auto, fast, hi_res, ocr_only.

**Fit.** Comparable provenance to Docling. The company pushes a hosted API; OSS library is the free path. Many connectors (S3, SharePoint) are useful at 3 months for ingestion, not for a day.

**Verdict.** Backup to Docling. No reason to run both.

## Open questions
- Relative table accuracy vs Docling on inspection forms (not tested).
