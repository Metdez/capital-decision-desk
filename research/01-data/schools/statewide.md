---
title: statewide/ (all Massachusetts schools and enrollment)
type: dataset
domain: schools
confidence: HIGH
sources: [../../../Grokathon-main/data/schools/statewide/PUBLIC_schools_directory_statewide.csv, ../../../Grokathon-main/data/schools/statewide/PUBLIC_enrollment_statewide.csv]
related: [README.md, public-schools-directory.md, public-enrollment-history.md, derived-msba-project-list.md]
updated: 2026-12-05
---

# statewide/ (comparison set)

**Provenance: PUBLIC.** The same two sources as the Boston files, unfiltered, for peer comparison (e.g. is Boston's decline unusual; how do other districts' building ages compare). Downloaded 2026-12-03. **Not loaded into `schools.sqlite`** ([sqlite.md](sqlite.md)).

## PUBLIC_schools_directory_statewide.csv

- **Grain:** one row = one school. **Rows:** 2,412. **Columns:** 16 (same as [Boston directory](public-schools-directory.md)). **Key:** `SCHID` (unique). `TYPE`: ELE 1,075, PRI 443, SEC 327, MID 288, SPE 101, CHA 80, SPU 56, VOC 28, UNK 12, OTH 2.
- Contains all 100 Boston rows (100/100 present, `DIST_CODE=00350000`). `TOWN` is decoded from `PLACE_CODE_004` against Census 2020 subdivisions by the organizers.
- Match to statewide enrollment SY2026 schools: 1,783 of 2,412 directory schools (the rest are charters, special, or unlisted orgs).

## PUBLIC_enrollment_statewide.csv

- **Grain:** one row = one organization in one school year, **same 44 columns** as [Boston enrollment](public-enrollment-history.md). **Rows:** 78,717. **Key:** (`org_code`, `sy`). `sy` 1992-2026; 3,296 orgs; 513 districts; `org_type` School 64,840, District 13,452, Collaborative 377, State 48.
- **Boston subset is identical**: 4,363 rows with `dist_code=00350000`, equal to the Boston file.
- `total_cnt` is null for 4,423 rows (all of 1992-93 plus suppressed small cells); SY2026 has 1,802 schools, all with a total.
- Example row (Abington 1992) has null counts but filled `el_cnt`, `li_cnt`: older years carry only some measures.

## Quirks

- Org codes: 8-digit text; do not parse as integers.
- Small cells are suppressed by DESE (null, not zero).
- There is no building-level data here: no age, size, or condition outside Boston. Peer comparison of **facilities** needs the MSBA list ([derived-msba-project-list.md](derived-msba-project-list.md), 394 projects over 178 districts) or other sources.

## Owner questions it supports

Peer-district enrollment trends, charter competition, statewide low-income benchmark for equity thresholds. [owner-questions.md](owner-questions.md) Q7.

## Open questions

- No statewide building inventory is in the pack; the MSBA 2025 School Survey PDF may cover it ([docs/README.md](docs/README.md)).
