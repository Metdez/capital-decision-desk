---
title: Simulated FCA reports (30 PDFs, 3 consultant formats)
type: document-set
domain: schools
confidence: HIGH
sources:
  - ../../../../Grokathon-main/data/schools/docs/SIMULATED_fca_reports/
  - ../../../../Grokathon-main/data/schools/SIMULATED_building_systems.csv
  - ../../../../Grokathon-main/data/schools/DERIVED_school_buildings.csv
related:
  - ./fca-extraction-schema.md
  - ./fca-public-vermont-examples.md
  - ./meeting-minutes-simulated.md
  - ../README.md
updated: 2026-12-05
---

# Simulated FCA reports

**Provenance: SIMULATED.** Every PDF footer reads "SIMULATED document for the Agents for Owners hackathon (Dec 5, 2026). Not a real BPS or consultant record", and a diagonal "SYNTHETIC DATA - HACKATHON" watermark runs across each page. Consultants are fictional. Nothing here is a real BPS condition. Never present these ratings as real conditions.

## What it is
30 Facility Condition Assessment (FCA) reports, each 2 pages, one per building, for 30 of the 141 buildings in `DERIVED_school_buildings.csv`. File name pattern: `BPS-<id>_consultant_<A|B|C>_<site-visit-date>.pdf`. All 30 have a **text layer** (born-digital, not scanned). Extract with `pdftotext -raw` (the diagonal watermark interleaves stray capital letters into `-layout` output; `-raw` is cleaner and a short-line filter removes the rest).

| Consultant | Name in PDF | Count | Site visits | Rating scale used | Cost data in PDF |
|---|---|---|---|---|---|
| A | Harborline Facilities Consulting (fictional) | 10 | 2024 | 1-5 (1 Excellent, 2 Good, 3 Fair, 4 Poor, 5 Critical) | Per-system "Est. repair cost" |
| B | Commonwealth Building Diagnostics (fictional) | 10 | 2024 | Good / Fair / Poor / Failed + Priority (None / Plan 3-5 yrs / Soon 1-2 yrs / Now) | One building total: "Total estimated deferred maintenance: $X.X million" |
| C | Granite Peak Asset Advisors (fictional) | 10 | 2025 | Percent of expected service life remaining (+ service life, age) | None |

Buildings by consultant: **A** 049, 055, 073, 089, 106, 118, 120, 123, 127, 128. **B** 007, 054, 058, 061, 071, 096B, 099, 101, 110A, 110B. **C** 022A, 032, 037, 051, 065, 076, 079, 090, 124, 130.

## Structure (all three formats)
Page 1: header (consultant, "Facility Condition Assessment: <school>", address, `Building ID BPS-xxx`, site visit date); **1. Building summary** (year built, GSF, typology, enrollment SY2026, rating scale); **2. Key findings** (4 bullets); **3. System conditions** (18-row table). Page 2: **4. Recommendations** boilerplate ("Prioritize life-safety and building-envelope items first, then heating and ventilation. Costs are planning-level estimates in 2025 dollars and exclude escalation, design fees and hazardous-materials abatement.") and a limitations line ("visual, non-destructive survey; concealed conditions were not observed").

The 18 systems are identical in every report and match `SIMULATED_building_systems.csv` `SYSTEM`: Roof; Exterior walls & masonry; Windows & exterior doors; Boiler / heating plant; Heating distribution (piping, radiators); Ventilation / air handling; Cooling; Controls / building automation; Electrical service & distribution; Lighting; Fire alarm & life safety; Fire sprinklers; Toilets & plumbing fixtures; Plumbing distribution; Elevator / vertical access; Accessibility (entrances, toilets, routes); Secure entry; Site paving, play areas & drainage.

## Fields that can be extracted
Per building: building_id, consultant, site_visit_date, year_built, gsf, typology, enrollment_sy2026, rating_scale, key_findings[4], total_deferred_maintenance (B only). Per system row: system, install/replaced year (A), rating 1-5 (A) or condition word + priority (B) or service life + age + % remaining (C), deficiency text, repair cost (A). Full schema: [fca-extraction-schema.md](./fca-extraction-schema.md).

## Link to tabular data
- **Join key: `BUILDING_ID`** (e.g. `BPS-106`, with letter suffixes `022A`, `096B`, `110A`, `110B`). Verified: all 30 IDs exist in `DERIVED_school_buildings.csv`, and each has 18 rows in `SIMULATED_building_systems.csv`.
- Building summary fields match the master table exactly: year built, GSF, enrollment SY2026 matched for all 30, except BPS-096B where the PDF says year built "Unknown" and the CSV cell is blank (consistent).
- I parsed ~450 of 540 system rows programmatically (the other ~90 have wrapped system names my parser skipped) and compared with `SIMULATED_building_systems.csv`: **ratings, install years and service lives agree on every parsed row except one** (below). Per-system repair costs in consultant A PDFs equal `REPAIR_COST_USD` (spot-checked BPS-106, BPS-123, BPS-049). Consultant B's "total deferred maintenance" equals the sum of `REPAIR_COST_USD` for the building (BPS-007 $1.9M vs $1,941,000; BPS-110A $9.9M vs $9,948,000).
- Consultant B's 4-level words lose resolution: "Good" in the PDF covers both CSV ratings 1 and 2.
- `ASSESSED_BY` in the CSV varies by row (A, B or C within one building), but each PDF has a single consultant. The CSV `ASSESSED_BY` is therefore not the PDF author. Treat the PDF consultant letter in the file name as the report author.

## The planted discrepancy: BPS-049 Boston Latin Academy roof
The FCA (consultant A, site visit 2024-10-17, p.1) states: "Roof: Original 1998 built-up membrane at end of life; active leaks over the third-floor classrooms and gym; recommend full replacement", installed 1998, rating 4, $375,000. `SIMULATED_building_systems.csv` says roof installed **2016**, rating **2 (Good)**, no deficiency (yet the same $375,000 repair cost, so the cost survived while the condition text did not). This is the only parsed row that disagrees. It matches the minutes: on 2025-09-17 and 2026-06-17 "A consultant noted roof leaks at Boston Latin Academy; staff said capital records show a roof project in 2016 and will check which areas it covered" ([meeting-minutes-simulated.md](./meeting-minutes-simulated.md)). The 2016 project was partial; the CSV is wrong or over-optimistic. An agent should trust the FCA text, flag the CSV, and ask staff for the 2016 project scope.

## Other things an extraction pipeline must handle
- **Deficiency text applied to systems marked "Not present".** BPS-123 lists Fire sprinklers as "Not present" with "Corrosion at dry-pipe valve", and Cooling "Not present" with "Chiller past life". Same pattern in BPS-106 (cooling). Generator artifacts; do not treat as two facts.
- **Consultant C "% life remaining" is not just (life - age) / life.** BPS-051: boiler age 29 of 30 yrs shows 0% (formula gives 3%), site paving 14 of 25 yrs shows 2% (formula gives 44%), controls 12 of 15 shows 6% (formula 20%). The percentages carry a condition haircut where a deficiency is noted. Extract age, life and percent separately and flag rows where percent is below the age formula.
- **Implausible building summaries:** BPS-096B GSF 11,512 for 544 students and year "Unknown"; BPS-128 "High School" with 27 students; BPS-120 "High School" 11,400 GSF with 53 students; BPS-079 194,260 GSF elementary with 572 students. These come from the master CSV, not the PDF, so they are data-quality items for the tabular agent.
- **Costs differ by format**, so "total repair need" cannot be computed for consultant C reports from the PDF alone; use the CSV for C.
- **Dates:** A and B reports are 2024, C are 2025, while the cost basis says "2025 dollars" for all, and CSV `CONDITION_BASIS` says ratings are "BuildBPS 2015 rating ... aged to 2026 (simulated)". The PDFs and CSV are two views of one synthetic generator, not independent observations. Do not use them to cross-validate each other.

## Contradictions with the minutes (the owner-relevant ones)
| Building | Minutes claim | FCA says | Systems / work orders say |
|---|---|---|---|
| BPS-124 TechBoston Academy | Boiler failed overnight, third winter of outages; staff: "unreliable and due for replacement" | Consultant C (2025-07-21): boiler age 14 of 30 yrs, 53% life remaining, **no deficiency**; the findings are secure entry, chiller, sprinklers, drainage | CSV boiler installed 2011, rating 2; but work orders show boiler lockouts every year 2022-2026 (16 in total) |
| BPS-123 Quincy, Josiah Elementary | Parents: upper floors cold, first floor hot, "the boiler must be broken again" | Consultant A (2024-04-02): boiler 2007 rating 2 ($210k), but **heating distribution rating 4**, "Steam traps failing; uneven heat in the cafeteria", $3.77M | 30 boiler-lockout work orders 2021-2026; a work order reads "Uneven heat on floor 2; boiler running normally" |
| BPS-101 O'Bryant | Enrolling well above design capacity, modulars | Consultant B: no capacity data; roof "Fair", windows "Fair" | `SIMULATED_building_attributes.csv`: enrollment 1518 vs design capacity 1158 |
| BPS-058 Community Academy | Under half full, several major systems poor | Consultant B: 14 of 18 systems Poor/Failed, deferred maintenance $4.5M | enrollment 39 vs design capacity 84, FCI 0.577 |
| BPS-049 Boston Latin Academy | Roof leaks | See above | CSV roof 2016, rating 2 |

## Owner decisions informed (Actions)
Approve boiler replacement vs distribution repair (BPS-123, BPS-124); include a building in the next MSBA Statement of Interest (see [msba-process.md](./msba-process.md): boilers are no longer an Accelerated Repair scope); prioritize capital maintenance spend; consolidate or right-size under-enrolled schools (BPS-058, 120, 128); order a roof re-assessment (BPS-049).

## Open questions
- Is the consultant letter in the file name the intended "who assessed this" signal, or the CSV `ASSESSED_BY`? They conflict.
- Why did only one parsed row (BPS-049 roof) disagree? Check whether the remaining ~90 unparsed rows hide more planted discrepancies (not verified).
- Do the three formats model real vendor variety (Bureau Veritas style cost tables vs rating-only vendors)? See [fca-public-vermont-examples.md](./fca-public-vermont-examples.md).
