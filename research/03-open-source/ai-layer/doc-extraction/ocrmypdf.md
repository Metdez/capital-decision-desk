---
title: OCRmyPDF (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/ocrmypdf/OCRmyPDF]
related: [../xai-grok.md, ../comparison.md, docling.md]
updated: 2026-12-05
---

# OCRmyPDF

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [ocrmypdf/OCRmyPDF](https://github.com/ocrmypdf/OCRmyPDF) |
| Stars / license | 35,469 / MPL-2.0 (weak copyleft; fine as a tool, modifications to its files must be shared) |
| Last push / language | 2026-12-05 / Python |

**What it is.** Adds an invisible Tesseract OCR text layer to scanned PDFs and outputs PDF/A (from memory, unverified this pass). Valuable for **archival**: the original scan stays pixel-identical, searchable.

**Fit.** Run once on scanned inspection reports to produce searchable PDFs for human reviewers, then feed Docling (which also OCRs). Optional.

**Verdict.** Nice-to-have for the audit story ("original preserved, text layer searchable").

## Open questions
- Whether Docling should consume the OCRmyPDF output or the raw scan (not tested).
