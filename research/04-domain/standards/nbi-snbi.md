---
title: FHWA NBI Coding Guide (1995) and SNBI (2022) - bridge inventory data standard
type: standard
domain: bridges
confidence: HIGH
sources: [https://www.fhwa.dot.gov/BRIDGE/pubs/Memo-Implementation_Specifications_National_Bridge_Inventory_FINAL.pdf, https://www.fhwa.dot.gov/bridge/snbi/errata2_to_snbi_march_2022_publication.pdf, https://www.fhwa.dot.gov/bridge/snbi/snbi_march_2022_publication.pdf, ../../../Grokathon-main/data/bridges/DATA_DICTIONARY.md, ../../../Grokathon-main/data/bridges/rules/PUBLIC_massdot_inspection_handbook/fhwa_nbi_coding_guide_1995.pdf]
related: [./nbis-23-cfr-650.md, ./aashto-mbei-elements.md, ./fhwa-bridge-condition-measures.md, ./mapping-to-hackathon-data.md, ./recommended-alignment.md]
updated: 2026-12-05
---

# NBI Recording and Coding Guide (1995) and SNBI

**What it is.** The NBI is FHWA's national bridge database. Until March 2025 states submitted it in the format of the 1995 *Recording and Coding Guide* (numbered "Items", e.g. Item 58 Deck). The *Specifications for the National Bridge Inventory* (SNBI, FHWA-HIF-22-017, March 2022) replaces it with new item IDs (e.g. `B.C.01`), new items, and a JSON submittal schema. Every `*_NNN` column in `DERIVED_bridges.csv` is a legacy Coding Guide item.

**Authority.** FHWA, under 23 CFR 650 Subpart C (SNBI is incorporated by reference at 23 CFR 650.317).

**Current version.** SNBI March 2022 with errata #2 dated June 2026 (title of the FHWA PDF). The hackathon data is the 2025 legacy-format NBI, the last legacy submittal.

## Transition dates (FHWA implementation memo)
| Date | Event |
|---|---|
| 2025-03-15 | Last submittal in 1995 Coding Guide format |
| 2026-01-01 | NBI NextGen opens for submittals |
| 2026-03-15 | First SNBI submittal (transitioned/hybrid data allowed, temporary codes allowed) |
| 2026-06 | FHWA Transition Tool sunsets |
| 2027-03-15 | Second hybrid submittal |
| 2028-03-15 | Third submittal must be 100% populated and verified SNBI, no temporary codes |

Source: [FHWA memo](https://www.fhwa.dot.gov/BRIDGE/pubs/Memo-Implementation_Specifications_National_Bridge_Inventory_FINAL.pdf). Whether MassDOT has moved to SNBI items internally was not verified.

## Key legacy-to-SNBI mappings (verified for condition items)
| Legacy item (our column) | SNBI item | Note |
|---|---|---|
| Item 58 `DECK_COND_058` | B.C.01 Deck Condition Rating | 0-9, N |
| Item 59 `SUPERSTRUCTURE_COND_059` | B.C.02 | |
| Item 60 `SUBSTRUCTURE_COND_060` | B.C.03 | |
| Item 62 `CULVERT_COND_062` | B.C.04 | |
| Item 61 `CHANNEL_COND_061` | B.C.09 Channel Condition + B.C.10 Channel Protection + B.C.11 Scour Condition | split |
| (new) | B.C.05 Railing, B.C.06 Railing Transitions, B.C.07 Bearings, B.C.08 Joints | not in our data as ratings; bearings/joints/railings exist at element level in `DERIVED_elements.csv` |
| BRIDGE_CONDITION (derived) | B.C.12 Bridge Condition Classification (G/F/P) | lowest of B.C.01-04 |
| Items 63-66 load rating | B.LR.* (rating factors, e.g. B.LR.05/06 inventory/operating) | method changes: factors not tons |
| Items 92/93 special inspections | B.IR.01-04 (NSTM, fatigue, underwater, complex feature) | |

Full official crosswalk: FHWA "Data Crosswalk" (published July 2022; URL not re-verified here).

## Machine-readable artifacts
- FHWA publishes a Data Submittal Schema (JSON) and Validation Logic for NBI NextGen (per the memo). Exact download URL not verified; search fhwa.dot.gov/bridge/snbi.
- No community TTL/OWL for NBI found (unverified; not exhaustively searched).

## Use in a 1-day build
**Adopt now (vocabulary only).** Keep the legacy column names as stored but add a lookup table "legacy item -> SNBI ID" for the ~10 items we expose in the UI. Show both ("Deck rating, B.C.01 / Item 58"). This signals engineers that we know the transition. Full SNBI JSON schema export is a later item.

**Caveats found.**
- The dictionary says `BRIDGE_CONDITION` is "lowest of items 58-62". FHWA's rule uses deck, superstructure, substructure and culvert only (58, 59, 60, 62), not channel (61). See [fhwa-bridge-condition-measures](./fhwa-bridge-condition-measures.md). Verify against the data before showing a derived "Poor" flag.
- `LAT_016` / `LONG_017` are packed degrees-minutes-seconds (`42232420` = 42 deg 23 min 24.20 sec), not decimal degrees; convert before any GeoSPARQL/GeoJSON use.

## Open questions
- Has MassDOT started SNBI-format collection (B.C.07 bearings, B.C.08 joints)? Not verified.
- Exact URL of FHWA's JSON submittal schema and crosswalk not captured.
