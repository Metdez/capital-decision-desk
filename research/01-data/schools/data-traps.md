---
title: Schools data traps (measured, ranked)
type: concept
domain: schools
confidence: HIGH
sources: [../../../Grokathon-main/data/schools/]
related: [README.md, entity-relationship.md, sqlite.md, owner-questions.md]
updated: 2026-12-05
---

# Data traps in the Schools tabular data

Each item was measured on 2026-12-05. Fix at ingest, not in the agent prompt.

| # | Trap | Evidence | Consequence | Fix |
|---|---|---|---|---|
| 1 | **DESE code crosswalk is wrong or stale for 30/141 buildings** | 7 null; 23 absent from SY2026, which include 4 nine-digit (`004110305`, `004070405`, `004520505`, `004520504`; e.g. Dever `00075892` should be `00350268`; Mattahunt `00350226` now `00350016`) | 30 buildings lose enrollment, low-income and projections; 6 current schools link to no building | Maintain a `SchoolCrosswalk` table, human-confirmed ([derived-school-buildings.md](derived-school-buildings.md)) |
| 2 | **Enrollment double counts** | `SUM(ENROLLMENT_SY2026)` over buildings = 47,703; distinct schools = 41,711; DESE district total = 44,416 | Wrong per-student ratios | De-duplicate on `DESE_SCHOOL_CODE`, allocate to buildings by rule |
| 3 | **Capital plan budget repeated per location** | FY27 BPS: 51 rows, $659.9M; 39 projects, $579.2M | `SIMULATED_district_context.json` and the README quote the inflated figure; earlier years inflate to $2.7B (FY24) | Group by `project_number` |
| 4 | **GHG column unit** | master `GHG_MTCO2E_2023` / area = 4.3 (a kg/sf intensity); BERDO 2023 mean 369,400 vs 2017-2021 means 330-380 | 1,000x jump 2021 to 2023, or CO2 overstated 1,000x | Treat 2023 as kg, divide by 1,000 (unit inferred) |
| 5 | **Three of the 18 systems are invented** | Cooling, Controls, Elevator are `CONDITION_BASIS='Simulated'` in all 141 rows (423 of 573 simulated-basis rows); 167 of 251 Critical ratings are simulated | Critical counts overstate real need | Report real-anchored and invented systems separately |
| 6 | **"Not Present" 2015 becomes Poor or Critical** | 122 rows (85 sprinklers) | Sprinkler and accessibility gaps dominate Critical | Show as "absent" distinct from "failed" |
| 7 | **Vacant, closed or in-construction buildings get full costs** | 9 Vacant (sim), 5 Closed (2015), 3 In Construction; all have 4 options, 18 systems, work orders (214 at Vacant) | Agent recommends capital for empty buildings | Filter on status; require human confirm |
| 8 | **All SQLite columns are TEXT; no keys** | `typeof(LAT)='text'`, 22 tables, 0 indexes | Text sort and sum bugs | Cast, or reload typed ([sqlite.md](sqlite.md)) |
| 9 | **BuildBPS file is not UTF-8** | byte `0xCA` at position 1,151 | Default pandas read fails | `encoding='latin-1'` |
| 10 | **Longitude sign** | `BPS-022C` LON = +71.07 (also in raw BuildBPS) | Map point in the wrong hemisphere | Force negative |
| 11 | **DATA_DICTIONARY says 145 BuildBPS rows; file has 141** | counted | None, but do not trust the doc count | Use counts here |
| 12 | **Energy Star and EUI across BERDO years** | 2017 Energy Star mean 79.8 vs 2019 60.3; 2022 file is a shell (EUI 0 in 97 of 211 rows); 2018 has corrupt maxima | Trend lines are artefacts | Use 2019-2021 and 2023 only for trends; flag 2022 |
| 13 | **Utility invoices have no building key** and mixed units | 113/141 address match; 7,003 `SiteName=Unknown`; Therms, Mlbs, MMBTU, kWh, CF, CCF; 102 negative costs, 281 negative periods | Energy per building wrong without cleaning | Address crosswalk + unit table + exclude credits |
| 14 | **FCI is not independent evidence** | `FCI_SIM` = sum(repair)/sum(replacement) from systems file within 0.0005 | Double counting if used as a second signal | Make it a derived property |
| 15 | **Work orders do not reflect system condition** | boiler lockout tickets by boiler condition 5.4 / 7.8 / 7.4 / 9.6 / 6.3 | False "validation" of ratings | Keep as separate evidence; do not claim correlation |
| 16 | **Cost options are flat $/sf** | Replace low = $892/sf +/- 1 | Looks precise; is not | Show as planning ranges; add escalation and site factors |
| 17 | **MSBA list names are scrambled; use `MSBA_ID`** | `Henderson K-12 Inclusion Boston School Upper` | Name joins fail | `SUBSTR(MSBA_ID,5,8)` = school code (44/46) |
| 18 | **FY24 capital file half-empty in main columns** | 174/591 rows null in `Department`, `Project_Number`, `Budget`; data in `Department1`, `Project_Name`, `Budget_Every` | Undercounts BPS (152 vs 181 rows) | Coalesce columns |
| 19 | **Duplicate header names and mangled headers** | capital FY26/FY27 have two `LAT` and two `LON`; BuildBPS has trailing spaces and `$` strings in money columns | Loader errors or silent overwrite | Rename at ingest |
| 20 | **`wc -l` row counts mislead** | BERDO and others contain embedded newlines (147 true vs 148 lines) | Wrong counts in docs | Use a CSV parser |
| 21 | **Simulated data is mixed in the same table family** | SIMULATED files use real names and ids | An agent could quote simulated conditions as real | Label every property with provenance ([ontology-draft.md](ontology-draft.md)) |
| 22 | **Fuel oil and steam columns empty** in master | 141/141 null though `#2 Oil` invoices exist (179 rows) | Missed oil-heated buildings | Go to BERDO 2023 `Fuel_Oil_2_Usage__kBtu_` |

## Open questions

- Which of these should be corrected upstream (master table, dictionary) before the hackathon judging, and which does the owner already know?
- Parcel id for each building would make several joins deterministic.
