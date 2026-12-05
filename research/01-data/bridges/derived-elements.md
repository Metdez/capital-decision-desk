---
title: DERIVED_elements.csv (element condition states, 104 NHS bridges)
type: dataset
domain: bridges
confidence: HIGH
sources: [../../../Grokathon-main/data/bridges/DERIVED_elements.csv, ../../../Grokathon-main/data/bridges/stretch/PUBLIC_elements_massachusetts_full_2025.csv, ../../../Grokathon-main/data/bridges/DATA_DICTIONARY.md]
related: [stretch-elements-full-2025.md, derived-bridges.md, derived-unit-costs.md, nbi-code-decoder.md, entity-relationship.md, owner-questions.md, README.md]
updated: 2026-12-05
---

# DERIVED_elements.csv

**Provenance: DERIVED** from FHWA NBI Element Data 2025 (Massachusetts) with `ELEMENT_NAME` and renamed columns added. File: [DERIVED_elements.csv](../../../Grokathon-main/data/bridges/DERIVED_elements.csv).

- **Grain:** one row per bridge per element (per parent element when it is a protective coating or wearing surface). **Rows:** 1,278. **Bridges:** 104 (exactly the 104 bridges with `HIGHWAY_SYSTEM_104 = 1`, the National Highway System; the other 96 have **no element data**).
- **Primary key:** (`STRUCTURE_NUMBER_008`, `ELEMENT_NO`, `PARENT_ELEMENT_NO`) is unique. (`STRUCTURE_NUMBER_008`, `ELEMENT_NO`) is **not**: 70 groups repeat, almost always element 515 (steel protective coating) appearing once per parent steel element (e.g. B160134EMDOTNBI has 515 under parents 330, 152, 113, 107 and 29). TRAP: a naive join on bridge plus element duplicates rows.
- Same rows as the [full statewide file](stretch-elements-full-2025.md) restricted to these 104 bridges: 1,278 of 1,278 match on all counts.

## Columns
| Column | Meaning |
|---|---|
| `STRUCTURE_NUMBER_008` | FK to `Bridge` |
| `ELEMENT_NO` | AASHTO element number (see list below) |
| `ELEMENT_NAME` | Added name (47 distinct) |
| `PARENT_ELEMENT_NO` | Element a coating/wearing surface protects. Blank on 916 rows (the element is itself a primary element) |
| `TOTAL_QTY` | Quantity of the element on the bridge. **Unit is not in the file**; it depends on the element (decks and slabs in area, girders/rails/joints in length, bearings/columns in each). Units from AASHTO convention, (unverified) |
| `CS1_GOOD`, `CS2_FAIR`, `CS3_POOR`, `CS4_SEVERE` | Quantity in condition state 1-4 |

CS1 good (little or no deterioration), CS2 fair (minor), CS3 poor (significant, may affect load capacity), CS4 severe (affects strength or serviceability; structural review needed). `CS1+CS2+CS3+CS4 = TOTAL_QTY` on **every** row (0 exceptions). No defect codes (1000+) are present in this extract even though the dictionary mentions them.

## Statewide-style summary on the 104 bridges (computed)
Share of quantity in CS3 + CS4 by common element: coating 515: 16.6% (3.2 million units, 254 rows); wearing surface 510: 2.0%; reinforced concrete deck 12: 1.9%; concrete railing 331: 9.2%; metal railing 330: 4.6%; RC abutment 215: 10.2%; RC pier cap 234: 11.3%; steel open girder 107: 10.2%; fixed bearing 313: 21.9%; movable bearing 311: 23.8%; strip seal joint 300: 17.0%; compression joint seal 302: 24.9%; steel column 202: 30.9%; steel truss 120: 55.9% (2 rows); concrete protective coating 521: 43.1%. Bearings, joints and coatings are where severe condition concentrates, which matches what crews handle (see [simulated-crews-calendar.md](simulated-crews-calendar.md)). 61 of 104 bridges have at least some CS4 quantity; 40 have deck (element 12) CS3 or CS4 quantity.

## Element catalogue present (47 names; top by row count)
515 Steel protective coating (254), 510 Wearing surface (101), 12 Reinforced concrete deck (77), 331 RC bridge railing (73), 215 RC abutment (70), 330 Metal bridge railing (63), 234 RC pier cap (59), 107 Steel open girder/beam (56), 313 Fixed bearing (56), 311 Movable bearing (53), 205 RC column (45), 210 RC pier wall (42), 300 Strip seal joint (37), 310 Elastomeric bearing (33), 303 Assembly joint with seal (26), 302 Compression joint seal (22), 202 Steel column (18), 104 Prestressed closed web/box girder (17), 152 Steel floor beam (13), 15 Prestressed top flange (12), 301 Pourable joint seal (12), 109 Prestressed open girder (11), 113 Steel stringer (11), 217 Masonry abutment (11), 231 Steel pier cap (10), 306 Other joint (10), 38 RC slab (9), 110 RC open girder (8), 314 Pot bearing (8), 102 Steel closed web/box girder (7), 521 Concrete protective coating (7), and 16 more with 6 rows or fewer (e.g. 120 steel truss, 144 RC arch, 162 gusset plate, 28/29 steel decks, 225 steel pile). Names and numbers follow the AASHTO Manual for Bridge Element Inspection; the name column is the organizers' addition.

## Joins
`STRUCTURE_NUMBER_008` to `Bridge` (104 of 104 bridges found). Elements to cost: no direct key. A repair action must map an element (for example joint 300/302, bearing 311/313, coating 515, deck 12) to bid items in [derived-unit-costs.md](derived-unit-costs.md) by hand. Element condition and NBI deck/super/sub ratings are independent inspections: compare them, do not assume they agree.

## Owner questions
Which bridges have the most severe bearings/joints; which have deck CS3/CS4 despite a deck rating of 6 or 7; protective-coating backlog by district; which elements justify a preventive-maintenance work order. See [owner-questions.md](owner-questions.md).

## Candidate object type
`BridgeElement` (key bridge + element number + parent), many-to-one to `Bridge`; properties `quantity`, `cs1..cs4`, derived `percent_poor_or_severe`.

## Open questions
- Quantity units per element, and the 2025 element-condition-state definitions per element (the PDFs in the docs pack may help, see [docs README](docs/README.md)).
- Why only NHS bridges have element data: a federal reporting rule or a MassDOT data gap? 96 of the 200 (all non-NHS) lack elements, so any agent must handle "no element data" as a first-class case.
- Whether elements are inspected on the same date as NBI ratings (no date column).
