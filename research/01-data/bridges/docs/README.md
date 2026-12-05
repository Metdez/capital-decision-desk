---
title: Bridges documents hub (inspection reports, bid tabs, rules, templates)
type: hub
domain: bridges
confidence: HIGH
sources:
  - ../../../../Grokathon-main/data/bridges/docs/
  - ../../../../Grokathon-main/data/bridges/rules/
  - ../../../../Grokathon-main/data/bridges/templates/
related:
  - ../README.md
  - ../derived-bridges.md
  - ../derived-rating-history.md
  - ../nbi-code-decoder.md
  - ../../../04-domain/standards/README.md
  - ../../../CONVENTIONS.md
updated: 2026-12-05
---

# Bridges track: documents

All document sets under `data/bridges/docs/`, `rules/` and `templates/`. Tabular files are profiled in the [tabular hub](../README.md). Join key everywhere: `STRUCTURE_NUMBER_008` (BR. DEPT. NO. + BIN + owner suffix); real reports print it hyphenated (`A13024-0EF-MUN-NBI`), strip hyphens to join. All 61 simulated reports and the 7 in-scope public reports joined to [derived-bridges](../derived-bridges.md).

## Files
| File | Provenance | What it covers |
|---|---|---|
| [simulated-inspection-reports.md](simulated-inspection-reports.md) | SIMULATED | 61 current reports: structure, join verification, planted cases, quirks |
| [simulated-prior-reports.md](simulated-prior-reports.md) | SIMULATED | 29 prior reports paired to currents, 23 to 25 month gaps |
| [simulated-scanned.md](simulated-scanned.md) | SIMULATED | 10 image-only PDFs (no text layer) with digital twins |
| [ocr-needs.md](ocr-needs.md) | analysis | Which documents need OCR and a recommended pipeline |
| [public-inspection-reports.md](public-inspection-reports.md) | PUBLIC | 9 real MassDOT reports, rating drops vs the NBI snapshot |
| [public-bid-tabulations.md](public-bid-tabulations.md) | PUBLIC | 3 bid tabs, parse verified to the dollar |
| [bid-tabs-to-costs.md](bid-tabs-to-costs.md) | DERIVED | Using DERIVED_unit_costs for repair cost ranges, and its limits |
| [public-town-assessment-lunenburg.md](public-town-assessment-lunenburg.md) | PUBLIC | BSC Group 2024 structure ranking, no costs |
| [rules-doc-set.md](rules-doc-set.md) | PUBLIC | Handbook ch. 4 and 9, FHWA guide, Small Bridge Program; what is missing |
| [inspection-rules.md](inspection-rules.md) | analysis | Handbook rules as validation rules R1-R15, Actions, critical-finding flow |
| [schedule-templates.md](schedule-templates.md) | PUBLIC | State vs municipal ROW project schedule templates |
| [inspection-extraction-schema.md](inspection-extraction-schema.md) | analysis | JSON Schema for extracting reports, normalisation rules |
| [change-detection.md](change-detection.md) | analysis | Current vs prior algorithm, 29-pair results, worked examples |

## Top findings
1. **"Ratings flat, findings worse" is common.** 9 of 29 pairs show no rating change but gain new Severe findings (for example B-16-080 gains six Severe/ASAP rows). A rating-only dashboard misses them ([change-detection](change-detection.md)).
2. **Planted anomalies break the handbook.** Two Critical/ASAP rows and a Minor/Immediate graffiti row violate the rule that Immediate applies only to critical findings and critical findings must be Immediate (Handbook 4-7, 4-13). Critical findings leave the inspection frequency unchanged ([inspection-rules](inspection-rules.md)).
3. **Real 2025 reports are newer than the NBI snapshot.** Four of six Ashfield bridges show rating drops against the tabular values ([public-inspection-reports](public-inspection-reports.md)).
4. **The frequency policy is not in the supplied handbook files.** Chapters 4 and 9 give no rating-to-interval rule; the simulated data shows a 12-month convention only. Simulated severity words (Minor to Critical) also differ from the real M, S, C-S, C-H and P, A, I codes ([rules-doc-set](rules-doc-set.md)).
5. **Bid tabs are exact but replacement-scale.** The parse reconciles to the dollar, yet none of the three bridges is among the 200 and there are no bearing, joint or scour items ([bid-tabs-to-costs](bid-tabs-to-costs.md)).

## Provenance summary
| Set | Files | Label |
|---|---|---|
| Current inspection reports | 61 | SIMULATED |
| Prior reports | 29 | SIMULATED |
| Scanned reports | 10 | SIMULATED |
| Real inspection reports | 9 | PUBLIC |
| Bid tabulations | 3 | PUBLIC |
| Town assessment | 1 | PUBLIC |
| Handbook and FHWA PDFs | 3 | PUBLIC |
| Small bridge program summary | 1 | DERIVED |
| Schedule templates | 2 | PUBLIC |

## What I could not verify
No OCR engine was installed, so the scanned files were only viewed (3 pages) and not text-extracted. Handbook chapter 3 and the attachment forms are not supplied. Photos and element-level data are absent from the simulated reports.

## Open questions
- Is the planted-anomaly set (4 severity/urgency mismatches, 3 of which break handbook rule R3) the intended evaluation key for the hackathon?
- Does the organizer expect extraction of the simulated vocabulary or the real MassDOT codes?
- Where is the frequency policy (Handbook ch. 3)?
- Would the organizers supply an OCR baseline for the 10 scans?
