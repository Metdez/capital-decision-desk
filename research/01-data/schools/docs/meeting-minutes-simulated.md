---
title: Simulated School Committee facilities subcommittee minutes (12 meetings)
type: document-set
domain: schools
confidence: HIGH
sources:
  - ../../../../Grokathon-main/data/schools/docs/SIMULATED_meeting_minutes/
  - ../../../../Grokathon-main/data/schools/DERIVED_school_buildings.csv
  - ../../../../Grokathon-main/data/schools/SIMULATED_building_attributes.csv
related:
  - ./minutes-extraction-schema.md
  - ./fca-reports-simulated.md
  - ./msba-process.md
  - ../README.md
updated: 2026-12-05
---

# Simulated facilities subcommittee minutes

**Provenance: SIMULATED.** Header: "Boston School Committee: Facilities and Capital Planning Subcommittee (SIMULATED MINUTES) ... Synthetic record for the hackathon." Footer: "Not a real BPS or consultant record." Diagonal "SYNTHETIC DATA - HACKATHON" watermark. All 12 PDFs are **1 page, text layer present** (born-digital). I read all 12 in full. Use `pdftotext -raw` or filter watermark fragments.

## Files (one meeting each, Bolling Building, 2300 Washington St, and virtual; start 6:02 PM; 3 members present, quorum confirmed)
2025-01-15, 2025-03-12, 2025-05-14, 2025-06-18, 2025-09-17, 2025-11-19, 2026-01-21, 2026-02-11, 2026-04-08, 2026-06-17, 2026-09-16, 2026-11-18. Cadence is roughly every 2 months, Jan 2025 to Nov 2026. Adjournment times 7:14 PM to 8:40 PM.

## Structure
Fixed 5 numbered sections: **1. Call to order and attendance; 2. Facilities update (staff report); 3. Public comment; 4. Votes; 5. Adjournment.** Bullets inside sections 2 and 3 are drawn from a small pool of repeating paragraphs.

## What is in them (all 12 read)
| Item (section) | Meetings (count) | Building / ID |
|---|---|---|
| Boiler failed overnight, early dismissal, "third winter with boiler outages" (staff report) | 2025-01-15, 2026-01-21, 2026-02-11 (3) | TechBoston Academy, 9 Peacevale Rd Dorchester = **BPS-124** |
| Staff: boiler "unreliable and due for replacement", asked to consider for "the next MSBA Accelerated Repair application" | 2026-02-11 only | BPS-124 |
| O'Bryant "enrolling well above its design capacity ... modular classrooms"; Community Academy "under half full ... several major systems in poor condition" | 2025-01-15, 2025-06-18, 2026-01-21, 2026-06-17 (4) | O'Bryant = **BPS-101**; Community Academy (Glen Road, Jamaica Plain) = **BPS-058** |
| Consultant noted roof leaks at Boston Latin Academy; "capital records show a roof project in 2016", staff will check areas covered | 2025-09-17, 2026-06-17 (2) | **BPS-049** |
| Parents: 2nd and 3rd floor cold, first floor overheated, "the boiler must be broken again", asked for replacement | 2025-01-15, 2025-11-19, 2026-01-21, 2026-02-11, 2026-11-18 (5) | Quincy, Josiah Elementary, 885 Washington St = **BPS-123** |
| Main entrance not accessible for child using a wheelchair | 2025-01-15, 2025-03-12, 2025-05-14, 2026-04-08, 2026-11-18 (5) | **No building named** |
| Classrooms above 85F in June heat wave, asked about cooling | 2025-03-12, 2025-09-17, 2026-01-21, 2026-04-08, 2026-09-16 (5) | **No building named** |
| Student asks for working water bottle fillers on every floor | 2025-01-15, 2025-11-19, 2026-01-21, 2026-02-11, 2026-06-17, 2026-09-16 (6) | No building named |
| Resident asks whether the district will publish building condition data | 2025-05-14, 2025-06-18, 2025-11-19, 2026-06-17, 2026-11-18 (5) | District-wide |
| Parent asks when play yard resurfacing will be scheduled | 2025-06-18, 2025-09-17, 2026-02-11 (3) | No building named |
| "Staff summarized open work orders and the capital maintenance budget" | all 12 | District-wide, no figures |

**Votes:** 6 of 12 meetings ("voted 3-0 to accept the facilities update": 2025-01-15, 2025-05-14, 2025-09-17, 2026-01-21, 2026-04-08, 2026-09-16); the other 6 "No votes were taken." **No substantive decision is ever voted**: no vote to file an MSBA Statement of Interest, replace a boiler, or fund anything. The only "decision-shaped" content is staff's request on 2026-02-11 to consider the TechBoston boiler for an Accelerated Repair application.

## Quotes with location (all single-page files, so "p.1")
- 2025-01-15 s.2: "Staff reported that TechBoston Academy (9 Peacevale Rd Dorchester, MA 02124) dismissed students early on two days after the boiler failed overnight. ... Staff noted this is the third winter with boiler outages at the building."
- 2026-02-11 s.2: "Facilities staff described the TechBoston Academy boiler as 'unreliable and due for replacement' and asked that it be considered for the next MSBA Accelerated Repair application."
- 2025-01-15 s.3: "One parent said 'the boiler must be broken again' and asked for it to be replaced before next winter."
- 2025-09-17 s.2: "A consultant noted roof leaks at Boston Latin Academy; staff said capital records show a roof project in 2016 and will check which areas it covered."

## Link to tabular data
- **No ID appears in the minutes.** Buildings are named in prose with an address only for TechBoston and Quincy. Join by **school name / address to `DERIVED_school_buildings.csv` → `BUILDING_ID`**. Verified matches: TechBoston Academy 9 Peacevale Rd → BPS-124; Quincy, Josiah Elementary 885 Washington St → BPS-123; O'Bryant, John D. School of Mathematics & Science → BPS-101; Community Academy → BPS-058; Boston Latin Academy → BPS-049.
- **Name traps.** "Quincy, Josiah" has three buildings: Elementary BPS-123 (885 Washington St, the one cited), Upper (Modulars) **BPS-126** (900 Washington St, boiler 1999 rated 4, past service life), Upper School BPS-025 (152 Arlington St). "Community Academy" also matches **BPS-008A** Community Academy of Science & Health (11 Charles St). Use the address when present and fall back to the school-name-plus-neighborhood; never join on a name fragment alone.
- Capacity statements check out in `SIMULATED_building_attributes.csv`: BPS-101 enrollment 1518 vs design capacity 1158; BPS-058 enrollment 39 vs 84.
- Boiler statements partly conflict with the FCA/system data; see the table in [fca-reports-simulated.md](./fca-reports-simulated.md).
- MSBA project list check (`DERIVED_msba_project_list.csv`): "Boston Quincy Elementary School" had an Accelerated Repair **boiler** project (SOI 2018, MSBA ID 201800350286, phase Closeout). TechBoston has **no** MSBA project at all. O'Bryant had an ARP windows/doors project (SOI 2018, Closeout). Whether the MSBA "Quincy Elementary" is BPS-123 is a name match, not verified.

## Owner decisions informed (Actions)
Whether to file an MSBA Statement of Interest for TechBoston's boiler, **and which program**: since the 2025 filing period the Accelerated Repair Program covers roofs, windows/doors and heat pump conversions, not stand-alone boilers (see [msba-process.md](./msba-process.md) and the 2025 roundtable). Approve boiler vs heating-distribution repair at Quincy. Publish building condition data (asked 5 times, never answered in the record). Capacity decisions: O'Bryant over, Community Academy under half full (relevant to ARP rule that the school must not be overcrowded or considered for consolidation, 963 CMR 2.15(4)-(5)).

## Data-quality warnings for an extraction pipeline
- The staff report paragraphs are **copied verbatim across meetings**. The TechBoston "third winter" sentence appears identically in Jan 2025 and again in Jan 2026 and Feb 2026; they are almost certainly one incident repeated, not three. Deduplicate by (building, event text) and keep first-seen date, or the system will count three boiler failures.
- Public comments are **anonymous aggregates** ("Several parents", "A teacher", "A student"); no names, so no privacy risk, but no speaker identity either.
- "Votes" is always the same sentence; there is no motion text, mover, or roll call.

## Open questions
- Should the pipeline treat repeated recurring-concern bullets (water fillers, condition data) as signals of unresolved asks? They are never closed out in the minutes.
- Which building has the inaccessible entrance, the 85F classrooms and the play yard? Not recoverable from the minutes; the FCA key findings ("Main entrance has steps only", "No cooling; classrooms exceed 85F in June") could be used to propose candidates, flagged as inference.
- Is "next MSBA Accelerated Repair application" meant as ARP January 2027 (per the 2026 SOI guide) or the simulated `next_soi_deadline_sim` 2027-04-09 in `SIMULATED_district_context.json`? The two dates differ.
