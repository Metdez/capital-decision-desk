---
title: Docling (repo eval)
type: repo-eval
domain: platform
confidence: HIGH
sources: [https://github.com/docling-project/docling, https://docling-project.github.io/docling/reference/docling_document, https://docling.org/ocr, https://doclingocr.com/guide/docling-performance, https://github.com/docling-project/docling-serve, https://github.com/docling-project/docling-mcp]
related: [../xai-grok.md, ../comparison.md, ../reference-architecture.md, unstructured.md, langextract.md]
updated: 2026-12-05
---

# Docling

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [docling-project/docling](https://github.com/docling-project/docling) |
| Stars / license | 71,477 / MIT |
| Last push / language | 2026-12-04 / Python |
| Companions | [docling-serve](https://github.com/docling-project/docling-serve) 1,949 stars, MIT, pushed 2026-12-03; [docling-mcp](https://github.com/docling-project/docling-mcp) 806 stars, MIT, pushed 2026-11-23 |

**What it is.** PDF/DOCX/etc. to a unified `DoclingDocument` (layout, reading order, tables, OCR). Every item carries provenance: `page_no`, `bbox` (l, t, r, b) and `charspan` ([reference](https://docling-project.github.io/docling/reference/docling_document)). That is exactly the citation unit government wants: **page + box**.

**Pipelines.** Standard (layout + TableFormer + OCR engine) gives per-cell geometry; an optional VLM pipeline (granite-docling) trades provenance precision for messy layouts ([guide](https://doclingocr.com/guide/docling-performance), third-party).

**Scanned PDFs on CPU.** Third-party benchmarks: Tesseract about 4.6 s/page, RapidOCR (onnxruntime) 5.2 s/page, EasyOCR about 24 s/page ([docling.org/ocr](https://docling.org/ocr)). Turn OCR off for born-digital PDFs (`--no-ocr`). A 40-page scanned report is therefore about 3-4 minutes on CPU: pre-process the demo corpus, do not OCR live.

**Grok support.** Not an LLM tool; Grok sits downstream. Docling's VLM pipeline can call an OpenAI-compatible remote model (unverified for xAI).

**Verdict.** Primary extractor. Store `DoclingDocument` JSON plus page PNGs; show the cited bbox over the page image in the review UI.

## Open questions
- Quality on the simulated scanned bridge reports (not run; see data folder for the actual files).
- Licenses of the downloaded layout/table model weights (code is MIT; weights not checked).
