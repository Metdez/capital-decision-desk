---
title: SIMULATED scanned inspection reports (10 image-only PDFs)
type: document-set
domain: bridges
confidence: MEDIUM
sources:
  - ../../../../Grokathon-main/data/bridges/docs/SIMULATED_scanned/
  - ../../../../Grokathon-main/data/bridges/docs/SIMULATED_inspection_reports/
related:
  - ./README.md
  - ./ocr-needs.md
  - ./simulated-inspection-reports.md
  - ./inspection-extraction-schema.md
updated: 2026-12-05
---

# SIMULATED scanned inspection reports

**Provenance: SIMULATED.** Image-only renderings of reports that also exist as clean digital PDFs. Same watermark and footer as the digital set.

## What it is
10 PDFs named `{...}_SCANNED.pdf`, 4 to 5 pages each. Every page is a single full-page grayscale JPEG, 935 x 1210 px, 110 ppi, roughly 120 to 190 KB, with no text layer. Test result for all 10: `pdftotext` returns **0 words**, `pdfimages -list` shows one 8-bit gray JPEG per page. `tesseract` and `ocrmypdf` are not installed on this machine, and the macOS Vision route failed on a Swift toolchain/SDK mismatch, so **no OCR engine was run**. Quality notes below come from reading page images directly (Read tool, vision) on 3 pages: B-16-061 page 1, W-22-007 page 2, B-16-649 page 3.

## Twin map (ground truth exists for every scan)
Every scan has a digital twin with the same name minus `_SCANNED` in `SIMULATED_inspection_reports/`, so OCR accuracy can be scored field by field against a clean text layer.
| Scanned | Notable content (from twin) | Prior exists |
|---|---|---|
| B-16-061 (4RM) 2024-03-20 | Critical fascia beam finding with urgency ASAP | yes |
| B-16-586 (58K) 2023-03-13 | Graffiti marked Minor/Immediate | no |
| B-16-129 (4VM) 2020-04-18 | 6-month frequency, 3 Severe rows | yes |
| B-16-385 (4VW) 2022-09-20 | all-Minor, stable | yes |
| B-16-095 (4VC) 2022-03-24 | routine | no |
| B-16-649 (91G) 2024-12-14 | railing, diaphragm, pier findings | no |
| A-13-014 (0FN) 2023-07-25 | ratings 6/5/7/5 vs prior 7/6/7/5 | yes |
| P-10-060 (079) 2025-01-18 | substructure 6 vs prior 7 | yes |
| S-17-009 (3G6) 2022-11-12 | routine | no |
| W-22-007 (AUH) 2024-06-15 | "Overall the superstructure is in very good condition", 24 months | yes |
6 of 10 have a prior report, so the set also tests OCR feeding [change-detection](./change-detection.md).

## What the scans look like (observed)
- Layout is identical to the digital report: bordered tables, bold section titles, diagonal "SYNTHETIC - NOT A REAL INSPECTION" watermark crossing the text on every page.
- Degradations: speckle noise over the whole page, mild blur, table borders drawn as slightly displaced and skewed segments (each table row band is offset by a pixel or two, so cell lines look broken and cells do not align perfectly), faint grey page tint. No full-page rotation seen, no stamps, no handwriting, no coffee stains.
- All text was still legible to a vision model. Risky glyphs at this resolution: "5" vs "S" (Item 19 detour value 5 renders like "S" on B-16-061 page 1), "1" vs "I", "0" vs "O" inside structure numbers such as `B160614RMDOTNBI`, and the unit "LF" next to quantities such as "27 LF" (rendered italic-looking in one row).

## Fields to protect (verify against the digital twin or DERIVED_bridges.csv)
Item 8 structure number, BR. DEPT. NO., BIN, date, Items 58-62 digits, quantity+unit, severity, urgency, and the frequency in months. Cross-check rule: after OCR, the structure number must exist in DERIVED_bridges.csv and Items 29/41/113 must equal the table. A mismatch routes the page to human review rather than auto-accept. See [ocr-needs](./ocr-needs.md).

## Owner decisions it informs
Backlog digitisation: most municipal and legacy MassDOT reports arrive as PDFs or paper scans. This set says how much of the intake can be automated, and where a human must confirm digits.

## Open questions
- Which OCR engine does the build stack use (Tesseract, a cloud OCR, or a vision LLM)? Accuracy numbers above are qualitative only.
- Pages 2 to 5 of the other 7 scans were not viewed; degradation is assumed uniform because the images share size and compression, which is **not verified**.
