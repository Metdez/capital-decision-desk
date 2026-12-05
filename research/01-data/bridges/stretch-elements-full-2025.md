---
title: stretch/PUBLIC_elements_massachusetts_full_2025.csv (statewide element data)
type: dataset
domain: bridges
confidence: HIGH
sources: [../../../Grokathon-main/data/bridges/stretch/PUBLIC_elements_massachusetts_full_2025.csv, ../../../Grokathon-main/data/bridges/SOURCES.csv]
related: [derived-elements.md, stretch-nbi-full-2025.md, entity-relationship.md, README.md]
updated: 2026-12-05
---

# PUBLIC_elements_massachusetts_full_2025.csv (stretch)

**Provenance: PUBLIC.** FHWA NBI Element Data 2025, Massachusetts ([FHWA element page](https://www.fhwa.dot.gov/bridge/nbi/element2025.cfm)), kept as published. File: [PUBLIC_elements_massachusetts_full_2025.csv](../../../Grokathon-main/data/bridges/stretch/PUBLIC_elements_massachusetts_full_2025.csv). Purpose: scale test.

- **Grain:** bridge x element (x parent element). **Rows:** 24,798. **Bridges:** 2,310 (average 10.7 elements, range 1-30).
- **Primary key:** (`STRUCNUM`, `EN`, `EPN`), verified unique. (`STRUCNUM`, `EN`) alone repeats 1,529 times (protective coatings under several parents).
- **Columns (9):** `STATE` (25 always), `STRUCNUM` (= `STRUCTURE_NUMBER_008`), `EN` (element number), `TOTALQTY`, `CS1`..`CS4` (quantity in condition state 1 good to 4 severe), `EPN` (parent element number, blank on 17,419 rows).
- **No element names** here. `DERIVED_elements.csv` adds names for 47 element numbers; this file has 82 distinct element numbers, so 35 have no name in the data pack (look them up in the AASHTO element manual).
- `CS1+CS2+CS3+CS4 = TOTALQTY` on all 24,798 rows. No zero or negative quantities.

## Computed facts
- Condition-state quantities statewide: CS1 86.2 million, CS2 15.0 million, CS3 5.4 million, CS4 2.15 million (units differ by element, so summing across elements is only a rough size comparison).
- Only **National Highway System** bridges have element data: all 2,307 matched bridges have `HIGHWAY_SYSTEM_104 = 1`. The NBI has 2,309 NHS bridges, so 2 NHS bridges lack elements. 3,002 non-NHS bridges have none.
- **3 structures here are not in the 2025 NBI file** (`L18016BL8DOTTMP`, `L1901380VDOTNBI`, `W32013BBUDOT634`). TMP/temporary or retired records; orphan keys to handle gracefully.
- Most frequent elements by rows: 515 coating (5,004), 510 wearing surface (2,037), 215 RC abutment (1,990), 12 RC deck (1,858), 107 steel girder (1,553), 331 RC railing (1,473), 311 movable bearing (1,327), 313 fixed bearing (1,308). CS3+CS4 share: bearings 311 26.5% and 313 20.4%, columns 205 15.7%, coating 515 12.6%.

## Relation to the 200-bridge subset
The 104 subset NHS bridges' rows match [DERIVED_elements.csv](derived-elements.md) exactly (1,278 rows). The other 24,000 rows are the scale test: an agent that works on 104 bridges should run unchanged on 2,310.

## Candidate object type
`BridgeElement` (same as [derived-elements.md](derived-elements.md)).

## Open questions
- What the 35 unnamed element numbers are (smart flags, defects?). Not checked against the AASHTO manual.
- Whether element data for a statewide scale test is enough to build a statewide bearing/joint replacement program estimate. Needs unit costs per element, which the pack lacks.
