---
title: OCR needs for scanned and OCR-layer documents
type: concept
domain: bridges
confidence: MEDIUM
sources:
  - ../../../../Grokathon-main/data/bridges/docs/SIMULATED_scanned/
  - ../../../../Grokathon-main/data/bridges/docs/PUBLIC_inspection_reports/pittsfield_P-10-023_routine_epa693676.pdf
  - ../../../../Grokathon-main/data/bridges/docs/PUBLIC_town_assessments/lunenburg_bridge_assessment_ranking_BSC_2024-05.pdf
related:
  - ./simulated-scanned.md
  - ./public-inspection-reports.md
  - ./inspection-extraction-schema.md
updated: 2026-12-05
---

# OCR needs

## Which documents need OCR or vision
| Document | Text layer | Need |
|---|---|---|
| 10 SIMULATED_scanned PDFs | none (0 words) | full OCR or a vision LLM |
| PUBLIC Pittsfield P-10-023 (inside EPA SEMS packet) | yes, produced by Adobe "Paper Capture" OCR, so it is a scan with an OCR layer; inner report is pages 4 to 17 of 27 | trust but verify digits; layout text is usable (header and tables came out) |
| 7 other PUBLIC inspection reports | native text | none for text; **photos and sketches are raster images** and carry the evidence |
| PUBLIC Lunenburg study | native text; PDF pages 45, 46, 47 and 62 are blank or divider pages | none; Appendix A (PDF pp. 48 onward) embeds real MassDOT report pages with text |
| 61 + 29 simulated digital PDFs | native text | none; use `pdftotext -raw` |
| Bid tabulations, handbook, templates | native text | none |

## What the scanned set needs (observed on 3 pages)
- **Resolution:** 110 ppi grayscale, small type. Re-OCR at the native image (do not downsample). Upscaling to about 200 ppi before OCR is a cheap test; not run here.
- **Noise and skew:** speckle noise, slight per-row table-band displacement, diagonal watermark across text. Deskew is not the main problem; **table cell segmentation** is. Use a table-aware step (layout analysis) or ask a vision model for structured JSON per page instead of line OCR.
- **Handwriting:** none seen. No signature (the review line is blank in the source too).
- **Watermark:** large light-grey diagonal text overlaps body text. A binarisation threshold that drops light grey will remove most of it; do not train on it.
- **Digit confusion:** 5/S, 1/I, 0/O in IDs. Mitigation: validate against DERIVED_bridges.csv (Item 8 must exist; Items 29, 41, 113 and the 58-62 ratings should equal the table except the known planted deviations), and re-ask the model only for failing fields.

## Recommended pipeline (LLM-first, then deterministic checks)
1. Render each page with `pdftoppm -r 150 -png`.
2. Ask a vision-capable model for the JSON in [inspection-extraction-schema](./inspection-extraction-schema.md), one page group at a time (page 1 = header, ratings, deficiency table; page 2 = remarks, recommendations).
3. Run the validation rules in [inspection-rules](./inspection-rules.md) (structure number exists, severity/urgency pair is legal, frequency present).
4. Score against the digital twin: exact match on structure number, date, five ratings, each deficiency row (component, quantity, unit, severity, urgency). Target and thresholds are a team decision; none is defined in the data.
5. Any field failing the join check goes to a human queue (human sign-off is a judging criterion).

## What I could not verify
- No OCR engine was executed: `tesseract` and `ocrmypdf` are absent and macOS Vision failed to compile (Swift toolchain/SDK mismatch). All quality statements come from viewing three page images.
- Pittsfield P-10-023 OCR accuracy was spot-checked on one page (PDF p.8, inspection date OCT 24, 2023 read correctly) only.

## Open questions
- Is the OCR budget better spent on the 10 simulated scans, or on the real-world Pittsfield and Lunenburg appendices, which are the only real scanned-origin pages?
- Photos in the real reports (PUBLIC set) are never described in text beyond captions. Is image understanding in scope?
