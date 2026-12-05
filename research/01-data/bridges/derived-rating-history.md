---
title: DERIVED_rating_history.csv (NBI 1992-2025 panel)
type: dataset
domain: bridges
confidence: HIGH
sources: [../../../Grokathon-main/data/bridges/DERIVED_rating_history.csv, ../../../Grokathon-main/data/bridges/DATA_DICTIONARY.md, ../../../Grokathon-main/data/bridges/README.md]
related: [derived-bridges.md, nbi-code-decoder.md, derived-elements.md, entity-relationship.md, owner-questions.md, README.md]
updated: 2026-12-05
---

# DERIVED_rating_history.csv

**Provenance: DERIVED.** FHWA NBI Massachusetts files 1992-2025, each of the 200 bridges' record for every year it could be linked, all fields kept. File: [DERIVED_rating_history.csv](../../../Grokathon-main/data/bridges/DERIVED_rating_history.csv).

- **Grain:** one row per bridge per NBI year. **Rows:** 4,814. **Columns:** 144.
- **Primary key:** (`CURRENT_STRUCTURE_NUMBER_008`, `NBI_YEAR`). Verified unique (0 duplicates).
- **Join key to everything else:** `CURRENT_STRUCTURE_NUMBER_008` (200 of 200 bridges present, all 4,814 rows match `DERIVED_bridges`). **Do not join on `STRUCTURE_NUMBER_008`**: it holds the number used *that year*.
- The 2025 rows reproduce `DERIVED_bridges` exactly (200 of 200 on deck, superstructure, substructure).

## Columns
- Same 123 NBI items as [derived-bridges.md](derived-bridges.md) (decode with [nbi-code-decoder.md](nbi-code-decoder.md)), minus `TOWN`/`CLUSTER`, plus 21 extra columns:
  - **Link metadata:** `NBI_YEAR`, `CURRENT_STRUCTURE_NUMBER_008`, `LINK_METHOD`.
  - **Legacy, filled only through 2018:** `DATE_LAST_UPDATE`, `TYPE_LAST_UPDATE`, `DEDUCT_CODE`, `REMARKS`, `PROGRAM_CODE`, `PROJ_NO`, `PROJ_SUFFIX`, `NBI_TYPE_OF_IMP`, `DTL_TYPE_OF_IMP`, `SPECIAL_CODE`, `STEP_CODE`, `STATUS_WITH_10YR_RULE`, `SUFFICIENCY_ASTERC`, `SUFFICIENCY_RATING` (0-100), `STATUS_NO_10YR_RULE`, and `CAT10`, `CAT23`, `CAT29` (2018 only).
  - **2019+ only:** `SUBMITTED_BY`, `BRIDGE_CONDITION`, `LOWEST_RATING`, `DECK_AREA` are blank before 2019 (the NBI file layout changed). Compute your own lowest rating for earlier years.
- Link methods: `BR.DEPT.NO.+BIN (first 9 characters)` 4,268 rows; `BIN (first 3 characters, pre-2001 numbering)` 546 rows.

## Coverage by year (rows = bridges linked)
1992-1996: **8 per year**; 1997-1999: 126; 2000-2002: 128; 2003-2005: 130; 2006: 132; 2007: 157; 2008: 159; 2009: 160; 2010: 173; 2011-2013: 175-177; 2014: 180; 2015: 188; 2016-2018: 189-192; 2019-2021: 192-193; 2022: 198; 2023-2024: 199; 2025: 200. The panel is **unbalanced**: bridges enter as they were built or relinked. Pre-1997 rows (40) use numeric legacy IDs (`001111002101`) linked by BIN only; treat as low confidence.

## Rating trends computed (DERIVED, 200-bridge cohort only)
Mean rating among bridges present each year (n varies), selected years:

| Year | Bridges | Deck | Superstructure | Substructure | % bridges with lowest of 58/59/60 <= 4 |
|---|---|---|---|---|---|
| 1998 | 126 | 6.60 | 6.43 | 6.46 | 8.9% |
| 2005 | 130 | 6.31 | 6.24 | 6.23 | 13.2% |
| 2010 | 173 | 6.47 | 6.40 | 6.46 | 11.8% |
| 2015 | 188 | 6.26 | 6.15 | 6.24 | 12.4% |
| 2020 | 193 | 6.19 | 6.03 | 6.17 | 13.6% |
| 2025 | 200 | 6.12 | 5.86 | 6.06 | 19.7% |

**Within-bridge change, same bridges in 1998 and 2025** (removes cohort effects): deck -0.82 points (n=118, median -1), superstructure -1.02 (n=122, median -1), substructure -0.75 (n=123, median -1). That is about **-0.03 to -0.04 rating points per year**, roughly one rating step every 25-30 years on average. Restricting to bridges built before 1990 and never reconstructed (`YEAR_RECONSTRUCTED_106 = 0`): deck -1.00 (n=73), superstructure -1.27 (n=75), substructure -0.80 (n=76), i.e. about **-0.037 / -0.047 / -0.030 per year**.

**Year-over-year steps** for superstructure (4,484 consecutive-year pairs): flat 93.4% (4,189), down 5.5% (245: -1 in 212, -2 in 27, -3 or worse in 6), up 1.1% (50; jumps of +4 to +7 in 9 cases are almost surely rebuilds or major rehab). Ratings are **sticky**: a rating that did not move for years is common, and a drop of 2 or more in one year is rare (33 events) and worth an alert.

Caveats: (1) the 200 were chosen with 2x the statewide Poor share, so selection bias likely makes trends look worse than the state; (2) the cohort grows over time, so raw yearly means mix new and old bridges; (3) inspectors rate in whole steps and often copy last year's value forward; (4) no maintenance or repair dates are attached, so improvements cannot be attributed.

## Quirks
- Blank or `N` ratings: deck is blank on 70 rows and `N` on 190 rows across the panel.
- `DATE_OF_INSPECT_090` has the dropped leading zero and is blank on 70 rows (1997-2018); these are the same 70 rows where the deck rating is blank (overlap verified: 70 of 70), i.e. records with no rating data.
- `STRUCTURE_NUMBER_008` equals the current number on 0 of 546 pre-2001 rows, 456 of 1,254 rows in 2001-2009 (suffix changed from `MHD` to `DOT`, e.g. `A130010KBMHDNBI` becomes `A130010KBDOTNBI`), and 3,009 of 3,014 rows from 2010.
- `YEAR_BUILT_027` and other static fields can change between years (recoding); do not treat them as fixed without checking.

## Owner questions
Deterioration rate per bridge type/age; which bridges dropped 2+ points recently; which poor bridges have been poor longest; time since last rating improvement; whether inspection frequency was adjusted after a drop (`INSPECT_FREQ_MONTHS_091` by year). See [owner-questions.md](owner-questions.md).

## Candidate object type
`RatingObservation` (or `InspectionRating`), key (`bridge_id`, `nbi_year`), linked many-to-one to `Bridge`. A time-series property store (Foundry time series) is a natural fit.

## Open questions
- Is a missing year for a bridge a missing NBI submission, an unlinkable renumbering, or the bridge being built later? Link failures are not flagged in the file.
- How many of the 546 BIN-only linked rows (pre-2001) are linked to the wrong bridge? No confidence column is provided.
- Do `DATE_OF_INSPECT_090` values change every year (true inspection) or only when the structure was actually inspected? Needs the 24-month cycle check, not done here.
