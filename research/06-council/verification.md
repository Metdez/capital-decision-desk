---
title: Red-team verification of 01-data load-bearing claims
type: council
domain: cross
confidence: HIGH
sources: [../../Grokathon-main/data/bridges/, ../../Grokathon-main/data/schools/, ../01-data/schools/data-traps.md, ../01-data/bridges/README.md]
related: [contradictions.md, vault-hygiene.md, ../01-data/schools/data-traps.md, ../01-data/bridges/README.md]
updated: 2026-12-05
---

# Verification of 01-data claims (re-run from raw data)

Method: Python 3 `csv` and `sqlite3` and `pdftotext -raw` against `Grokathon-main/data/`, 2026-12-05. Scripts were run once each; the figure shown is what I got. Verdict scale: CONFIRMED, PARTIAL, WRONG.

## Verdict table

| # | Claim (vault) | Verdict | My evidence |
|---|---|---|---|
| 1 | Poor = min(Items 58, 59, 60, 62) <= 4; `BRIDGE_CONDITION` reproduces on 5,311/5,311 | **CONFIRMED** | Statewide file: min of the four columns gives G/F/P that equals `BRIDGE_CONDITION` on **5,311 of 5,311**. 200 master: 200/200. |
| 1b | DATA_DICTIONARY says "lowest of items 58-62" | **Dictionary is imprecise (wrong as worded)** | If Item 61 (channel) is added to the min, agreement drops to **5,047 of 5,311** (264 rows differ) and 194 of 200. So the rule is "58, 59, 60, 62, not 61". The vault already flags this in [fhwa-bridge-condition-measures](../04-domain/standards/fhwa-bridge-condition-measures.md) ("Discrepancy to resolve") and [nbi-code-decoder](../01-data/bridges/nbi-code-decoder.md). Dictionary lines: `DATA_DICTIONARY.md` L131 and L315. |
| 2 | FY27 capital plan: 51 BPS rows = $659.9M; 39 distinct projects = $579.2M | **CONFIRMED** | `department == 'Boston Public Schools'`: 51 rows, sum `total_budget` = 659,927,256; dedupe on `project_number`: 39, 579,188,086.8. The 361-row file is citywide; BPS is 51 of them. |
| 2b | FY24 file inflates to about $2.7B | **PARTIAL** | Coalescing `Department`/`Department1` and `Budget`/`Budget_Every` and summing BPS rows gives about $2.82B (591 rows). Same order and same cause (repeat per location) but my crude coalesce does not match 2.7B; the vault's exact method is not in the file. Do not quote $2.7B without re-deriving. |
| 3 | "34 of 141 DESE codes wrong or stale" (7 null + 4 nine-digit + 23 absent) | **WRONG (double count); correct number is 30** | 141 buildings: 7 null code. Of the 134 non-null codes, **111 appear in SY2026 enrollment, 23 do not**; the 23 **include** the 4 nine-digit codes. 7 + 23 = **30**. Cross-check: `DESE_SCHOOL_NAME_SY2026` is empty on 30 rows, and the vault's own "111/141 get SY2026 enrollment" implies 30. Against the schools directory file (100 rows) 24 are absent, but 5 of those have SY2026 enrollment, so the directory is not the right test. Fix in [data-traps](../01-data/schools/data-traps.md) row 1, [derived-school-buildings](../01-data/schools/derived-school-buildings.md) item 2 and [README](../01-data/schools/README.md). |
| 3b | Enrollment double count: 47,703 vs 41,711 distinct vs DESE 44,416 | **CONFIRMED** | Sum over rows 47,703; sum over distinct code 41,711; Boston district row SY2026 `total_cnt` = 44,416. |
| 4 | GHG `GHG_MTCO2E_2023` is really kg: 1,000x break | **CONFIRMED (unit inferred)** | BERDO mean emissions by year: 2017 360, 2019 382, 2020 347, 2021 326, 2022 162 (shell file), **2023 369,403**. Master GHG / GSF median 4.50, which matches published BERDO intensity (kg/sf, 2017-2021 means 3 to 4). Both agree the 2023 column is kg. The unit is inferred, not documented. |
| 5 | `LAT_016`/`LONG_017` are DDMMSSss, not decimal | **CONFIRMED** | Statewide: all 5,311 LAT are 8 digits, all LONG 9 digits; minutes and seconds fields < 60 on every LAT. Example `42232420` = 42 deg 23' 24.20". Dictionary only shows the sample value, no format note. |
| 6 | History join on `STRUCTURE_NUMBER_008` fails on 1,349 of 4,814 rows | **CONFIRMED** | Join to master on `STRUCTURE_NUMBER_008`: 1,349 misses. On `CURRENT_STRUCTURE_NUMBER_008`: 0 misses. |
| 7 | Crew `D1-BRG3` (127 orders) missing from crew calendar | **CONFIRMED** | 3,043 work orders; only crew not in the 7-row calendar is `D1-BRG3`, 127 rows. |
| 8 | BPS-049 (Boston Latin Academy) roof conflict: PDF 1998/rating 4 vs CSV 2016/rating 2 | **CONFIRMED** | `BPS-049_consultant_A_2024-10-17.pdf`: "Roof 1998.0 4 ... active leaks". `SIMULATED_building_systems.csv`: Roof, install 2016, condition 2, "Good", CONDITION_BASIS says "replaced since 2016 (simulated)". Minutes PDFs contain "capital records show a roof project in 2016". Note the CSV 2016 is itself simulated, so the CSV is the weaker side. |
| 9 | 9 of 29 current/prior pairs: flat ratings but new Severe/Critical findings | **CONFIRMED** | Parsed all 29 pairs (`pdftotext -raw`). Ratings equal on all of Items 58-62 and new Severe/Critical rows present: B-16-044, 052, 061, 080, 129, 181, 365, C-01-039, C-15-003 = **9**. (B-16-061's finding is Critical/ASAP, split over two lines, so a naive regex shows 8.) Also reproduced: 8 pairs with a rating drop, 7 with no change. |
| 9b | R7: 9 of 29 pairs inspected past the frequency | **CONFIRMED** | Eight 12-month bridges at 23-25 months, one 6-month bridge (B-16-129) at 23 months. Not the same nine as claim 9 (the lists overlap on 8 of them); the matching "9" is a coincidence. |
| 10 | 200-bridge sample 19.5% Poor vs 9.4% statewide | **CONFIRMED** | 200: G 50, F 111, P 39 = 19.5%. Statewide G 1,291, F 3,519, P 501 of 5,311 = 9.43%. |
| 11 | Zero scour-critical in the 200 vs 121 statewide | **CONFIRMED** | `SCOUR_CRITICAL_113` in 0-3: 0 of 200, 121 of 5,311. |
| 12 | 19 of 39 Poor bridges are status A (open, unrestricted) | **CONFIRMED** | Poor by `OPEN_CLOSED_POSTED_041`: A 19, P 7, K 5, R 3, D 3, B 1, E 1. |
| 13 | `BPS-022C` longitude positive (+71.07) | **CONFIRMED** | LON = 71.074564 in the master. It is the **only** positive longitude of 141. |
| 14 | `schools.sqlite`: 22 tables, 0 indexes; bridges.sqlite 8 tables | **CONFIRMED** | `sqlite_master`: 22 tables and 0 indexes (schools), 8 tables (bridges). TEXT-typing not re-tested. |

## Verdict summary
- 15 of the 16 distinct checks hold. One is **WRONG** (the "34" count, true figure 30). One is **PARTIAL** (FY24 $2.7B). Both are small, but "34" appears in three files and the README headline.
- The DATA_DICTIONARY wording "items 58-62" is the thing that is wrong in the raw data; the vault is right to override it.
- Not re-run (trust level unchanged): the 31 simulated winter-blackout reseal orders, PDF-parsed unit-cost and project tables, BERDO 2018 corruption, utility invoice cleaning, FCA "only one disagreement in ~450 parsed rows".

## Top 10 unverified or LOW-confidence claims that would hurt in a demo

| # | Claim | Where | Why it hurts if wrong |
|---|---|---|---|
| 1 | Grok model slug `grok-4.7`, native `xai:` provider in Pydantic AI, strict structured output, image-only vision limits | [ai-layer recommendation](../03-open-source/ai-layer/recommendation.md), xai-grok.md | Nothing was executed; a wrong slug or schema rejection kills the live agent. Hour-1 checklist item 1 exists for this; do it first. |
| 2 | "Nothing was installed or run" for every recommended repo (ObjectStack 112 stars and under a year old, FastMCP, Docling, promptfoo) | all four 03-open-source recommendations | Integration time is guessed. SQL in ontology `patterns.md` is explicitly untested. |
| 3 | Simulated conditions presented as real: 167 of 251 Critical system ratings and all Cooling/Controls/Elevator rows are simulated; 61 inspection reports are SIMULATED | [data-traps](../01-data/schools/data-traps.md) rows 5, 21 | A judge asking "is that real?" ends the "works on real data" score. Every number needs its provenance label. |
| 4 | DESE crosswalk "34" (true 30) and enrollment per building | this review, row 3 | A visible wrong count in the README headline; per-student ratios break on 30 buildings. |
| 5 | GHG 2023 is kg, divided by 1,000 (unit inferred) and BERDO exposure = (intensity - 3.9) x GFA / 1000 x $234 | [boston-berdo](../04-domain/standards/boston-berdo.md) | Dollar penalty figures on stage rest on an inferred unit and a secondary-source standard table (A Better City). 1,000x error either way. |
| 6 | NBIS caps "poor <= 24 months, fair <= 48" and critical-finding triggers | [nbis-23-cfr-650](../04-domain/standards/nbis-23-cfr-650.md) | Quoted from LII/customsmobile and FHWA slides, not the primary text; a bridge engineer will check. |
| 7 | The 200 bridges as evidence of anything statewide: 2x Poor, no scour-critical, three districts, selection undocumented | [derived-bridges](../01-data/bridges/derived-bridges.md) | Quoting 19.5% Poor as MassDOT-wide is wrong (9.4%). |
| 8 | Work-order statistics ("Poor bridges attract 21.3 orders", "4 of 39 Poor have no open order") | [simulated-work-orders](../01-data/bridges/simulated-work-orders.md) | Simulated and, per data-traps row 15, uncorrelated with system condition; presenting as validation of ratings is false. |
| 9 | PDF-parsed tables (unit costs, 61 projects, ~450 of 540 FCA rows) and "BPS-049 is the only disagreement" | docs/*.md, derived-unit-costs | Parser skipped ~90 wrapped rows; more planted conflicts may exist, and bid-item quantities are called unreliable by the agent itself. |
| 10 | "No public Palantir case for a state DOT or school district" and procurement/price signals | [02-palantir use-cases](../02-palantir/use-cases/README.md) | An absence-of-evidence statement on stage; one counterexample from a judge undermines it. Say "we found none". |

Also LOW-confidence files worth not citing: external-data massgis-statewide-services, boston-urban-heat-and-tree-canopy, ogc-citygml-cityjson, dublin-core, palantir map/vertex, case-construction-and-facility-maintenance, foundry-ontology-open, palantir-osdk-and-emulators (all frontmatter `confidence: LOW`).

## Open questions
- Which method produced "$2.7B" for FY24? Re-derive and record the exact column coalesce.
- Is the 2023 BERDO emissions column labelled kg anywhere in the source PDF data dictionary? Without that the unit stays inferred.
- Should the DESE crosswalk count be restated everywhere as 30 (7 null + 23 absent, of which 4 are nine-digit)?
