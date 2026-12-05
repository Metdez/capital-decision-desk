---
title: MassDOT conventions - BDEPT#, BIN, structure numbers, bid item codes, inspection handbook
type: standard
domain: bridges
confidence: MEDIUM
sources: [../../../Grokathon-main/data/bridges/rules/PUBLIC_massdot_inspection_handbook/bih_chapter9.pdf, ../../../Grokathon-main/data/bridges/rules/PUBLIC_massdot_inspection_handbook/bih_chapter4.pdf, ../../../Grokathon-main/data/bridges/DATA_DICTIONARY.md, https://massdot.docs.mass.gov/hwy-bridge-manual/part-1/ch5-bridge-special-provisions-estimate.pdf, https://www.mass.gov/doc/staff-summary-for-the-boston-i-93-bridge-deck-preservation-presented-to-the-massdot-board-on-january-28-2026/download, https://www.malsce.org/wp-content/uploads/dot-hwy_2022_Standard_Specifications.pdf]
related: [./nbi-snbi.md, ./nbis-23-cfr-650.md, ./aashto-mbei-elements.md, ./mapping-to-hackathon-data.md]
updated: 2026-12-05
---

# MassDOT-specific conventions

## Identifiers (Bridge Inspection Handbook ch. 9, read locally)
- **BDEPT#** (Bridge Number, e.g. `B-16-250`): town/district-coded number; **not unique to one structure**.
- **BIN** (Bridge Identification Number): unique per structure (even demolished ones), used to track records removed from the NBI. A viaduct or multi-segment bridge may get **several BINs under one BDEPT#**; a BIN is issued per inspection/maintenance segment. Replacement keeps BDEPT#, issues a new BIN, in some scenarios (handbook section 9.3).
- NBI Item 8 `STRUCTURE_NUMBER_008` (our join key) = BDEPT (6 chars) + BIN (3 chars) + owner/record suffix, per the data dictionary. Example `B160174WYDOTNBI`; work orders carry `BDEPT` like `B-16-250` plus the Item 8 key.
- Ontology consequence: model `Bridge` (BDEPT#) 1..n `Structure/BIN` and key everything on the Item 8 string; do not treat BDEPT# as a primary key.

## Inspection practice (handbook ch. 4, read in part)
- Element-level data is collected at each routine inspection with quantities per CS1-4; the handbook states element data should **mirror NBI condition ratings** (a validation rule we can implement: e.g. a deck rated 4 should have material CS3/CS4 quantity).
- Reviewed by the District Bridge Inspection Engineer (DBIE); a "Critical" findings reporting policy exists (content not extracted yet).
- Special Member Inspections (fracture critical, underwater, etc.) get highest scheduling priority: matches Items 92A/B/C and 93A/B/C columns.

## Bid item codes
- MassDOT "Standard Nomenclature and List of Standard Items" assigns item numbers and units (bridge manual part 1 ch. 5). Examples seen: 101 Clearing & Grubbing (A), 102.021 Selective clearing (SY), 106.08 Armored steel joint removed (FT), 120.1 Unclassified excavation (CY), 127.1 Reinforced concrete excavation, 960.364 Steel M270 Grade 36 painted - repairs (POUND). Non-standard items are listed separately in staff summaries.
- Hackathon: `DERIVED_unit_costs.csv` columns `item_no`, `unit`, `item_description`, `office_estimate_unit`, `low_bid_unit`, `avg_other_bids_unit`. `item_no` is text with trailing dot in some rows (`101.`): normalize before joining to any nomenclature list.
- Official nomenclature list URL not located. The Standard Specifications 2022 edition PDF is hosted on a third-party site (malsce.org) in search results; confirm the mass.gov original.

## Machine-readable artifacts
- None official. We can build a `BidItem(item_no, description, unit)` table from the 1,000s of rows in `DERIVED_unit_costs.csv`.

## Use in a 1-day build
**Adopt now:** BDEPT/BIN/Item 8 structure and bid item as an object type; they carry no standards risk.

## Open questions
- Handbook critical-finding policy details and its priority-repair codes (the handbook mentions prioritisation of maintenance) not extracted.
- Is the Item 8 suffix (`DOTNBI`) a fixed convention? Seen in examples only.
