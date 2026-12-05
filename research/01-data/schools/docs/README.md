---
title: Schools documents hub (PDFs and rules)
type: hub
domain: schools
confidence: HIGH
sources:
  - ../../../../Grokathon-main/data/schools/docs/
  - ../../../../Grokathon-main/data/schools/rules/
  - ../../../../Grokathon-main/data/schools/context/
related:
  - ../README.md
  - ../../../../Grokathon-main/data/schools/README.md
updated: 2026-12-05
---

# Schools: documents (PDFs and markdown rules)

Covers `docs/`, `rules/` and `context/` under the Schools data root. Tabular files are in [../README.md](../README.md). Provenance labels follow the hackathon: **PUBLIC** real, **DERIVED** built from public, **SIMULATED** synthetic (never real conditions).

## Files in this folder
| File | What it holds |
|---|---|
| [fca-reports-simulated.md](./fca-reports-simulated.md) | 30 SIMULATED FCA PDFs, three consultant formats, join to `BUILDING_ID`, the BPS-049 roof discrepancy, minutes contradictions |
| [meeting-minutes-simulated.md](./meeting-minutes-simulated.md) | 12 SIMULATED facilities subcommittee minutes, what each says, name-to-ID resolution traps, duplication |
| [fca-public-vermont-examples.md](./fca-public-vermont-examples.md) | 2 real Bureau Veritas FCAs (Vermont) and how they differ from the simulated ones |
| [fca-extraction-schema.md](./fca-extraction-schema.md) | JSON schema for an LLM pipeline extracting FCAs (simulated and real) |
| [minutes-extraction-schema.md](./minutes-extraction-schema.md) | JSON schema for extracting minutes (decisions, votes, concerns, buildings) |
| [msba-process.md](./msba-process.md) | MSBA pipeline as a state machine of Actions with rules, deadlines, eligibility criteria and page cites (mermaid) |
| [msba-963-cmr-2.md](./msba-963-cmr-2.md) | The regulation PDF: structure, key quotations, caveats |
| [msba-soi-guide-and-roundtable.md](./msba-soi-guide-and-roundtable.md) | SOI user guide (2026), Jan 2025 roundtable, and the DERIVED process notes (checked) |
| [msba-module3-feasibility.md](./msba-module3-feasibility.md) | Module 3 Feasibility Study Guidelines |
| [msba-project-overview-and-pipeline-2026.md](./msba-project-overview-and-pipeline-2026.md) | MSBA Oct 2026 overview, pipeline chart (garbled text layer), bid dates (image-only) |
| [bps-long-term-facilities-plan-2023.md](./bps-long-term-facilities-plan-2023.md) | BPS plan: utilization rule, rubric, financing, Phase 1 projects, real FCA reference |
| [buildbps-data-key-and-utility-dictionary.md](./buildbps-data-key-and-utility-dictionary.md) | Data dictionaries for BuildBPS 2015-16 and the City utility data |
| [context-school-survey-and-massinc.md](./context-school-survey-and-massinc.md) | MSBA 2025 School Survey (building-level Boston data in images) and MassINC report |

## Document inventory (text layer check)
| Set | Count | Provenance | Text layer |
|---|---|---|---|
| `docs/SIMULATED_meeting_minutes/` | 12 x 1 page | SIMULATED | yes (diagonal watermark fragments in the text) |
| `docs/SIMULATED_fca_reports/` | 30 x 2 pages | SIMULATED | yes (same watermark; use `pdftotext -raw`) |
| `docs/PUBLIC_other_fca_examples/` | 2 (83 and 103 pp) | PUBLIC | yes |
| `docs/PUBLIC_bps_long_term_facilities_plan_2023-12.pdf` | 80 pp | PUBLIC | yes (figures are images) |
| `docs/PUBLIC_buildbps_data_key.pdf`, `PUBLIC_city_utility_data_dictionary.pdf` | 9, 1 pp | PUBLIC | yes |
| `docs/PUBLIC_msba_project_overview_2026-10.pdf` | 55 pp | PUBLIC | yes |
| `docs/PUBLIC_msba_capital_pipeline_status_chart_2026-10.pdf` | 11 pp | PUBLIC | **garbled text; needs OCR or vision** |
| `docs/PUBLIC_msba_estimated_bid_dates_2026-10.pdf` | 3 pp | PUBLIC | **none (image-only)** |
| `rules/` 963 CMR 2, SOI guide, roundtable, Module 3 | 61, 51, 27, 30 pp | PUBLIC | yes |
| `rules/DERIVED_msba_process_notes.md` | 7 lines | DERIVED | markdown |
| `context/` School Survey, MassINC | 187, 52 pp | PUBLIC | yes, **except School Survey Appendix III tables (images)** |

Tools used: `pdftotext`/`pdfinfo` (poppler) and the PDF viewer for image-only pages. No OCR engine was installed; Python `fitz` was not available.

## Join keys to tabular data
- FCA reports: `BUILDING_ID` in the file name and header (verified for all 30 against `DERIVED_school_buildings.csv` and `SIMULATED_building_systems.csv`).
- Minutes: **no ID**, join by school name and address (5 buildings: BPS-124, 123, 101, 058, 049).
- MSBA documents: `MSBA_ID` in `DERIVED_msba_project_list.csv`; no `BUILDING_ID`; fuzzy name match required.
- BPS plan, School Survey: name and address; no ID.

## Five most important findings
1. **Boilers are no longer MSBA Accelerated Repair scope.** The 2025/2026 ARP covers roofs, windows/doors and heat pumps; the last boiler invitations were 2022. The minutes (2026-02-11) ask to put the TechBoston boiler into "the next MSBA Accelerated Repair application", and `DERIVED_msba_process_notes.md` still lists boiler replacement. See [msba-process.md](./msba-process.md).
2. **Planted data conflict: BPS-049 Boston Latin Academy roof.** FCA says 1998 membrane, rating 4, leaking, replace; the systems CSV says 2016, rating 2. Minutes say staff will check the 2016 project coverage. It was the only disagreement in the ~450 FCA rows I could parse.
3. **Minutes vs FCA conflict at TechBoston and Quincy.** TechBoston boiler outages are corroborated by 16 boiler-lockout work orders but the FCA shows 53% life remaining and no deficiency; Quincy parents blame the boiler while the FCA rates the boiler 2 but heating distribution 4 (steam traps failing). Recommendation logic must triangulate FCA, work orders and minutes rather than trust one.
4. **The minutes contain no substantive vote**, repeat staff paragraphs verbatim across meetings (deduplicate), and name only 5 buildings; the accessibility, 85F and play-yard concerns have no building.
5. **The 913-day MSBA timer in the DERIVED notes is not in any provided document.** Verifiable timers: 270 days (Eligibility Period), 120 days (local approval after the Scope and Budget vote), 35 days (21+14 review cycle), ARP 2 months/12 months. Also, 963 CMR 2.03/2.04 let the MSBA refuse projects caused by "lack of routine maintenance", and ARP requires the school be not overcrowded and not under consolidation (O'Bryant is at 131% of design capacity).

## Open questions
- Which rows of the ~90 FCA system rows my regex could not parse hide more discrepancies? (Not checked.)
- Boston page ranges and building-level values in the School Survey Appendix III are images, not extracted.
- Pipeline chart pages 3-11 and the bid-date charts were only read visually and in part.
- The 2027 SOI dates (Core and ARP) are not in the pack.
