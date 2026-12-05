---
title: 01-data hub — what the hackathon data is and how it joins
type: hub
domain: cross
confidence: HIGH
sources: [../../Grokathon-main/data/]
related: [../06-council/unified-ontology.md, ../06-council/verification.md]
updated: 2026-12-05
---

# 01-data: the hackathon data, labeled

Every file in the data pack, profiled: what one row means, the keys, the joins (each one run, with match rates), the traps, and the object type it becomes. All the key numbers were re-checked by the [red-team council](../06-council/verification.md).

| Track | Tables | Documents |
|---|---|---|
| Schools (141 BPS buildings) | [schools/README.md](schools/README.md): 16 dataset profiles, [ER diagram](schools/entity-relationship.md), [ontology draft](schools/ontology-draft.md), [owner questions](schools/owner-questions.md), [data traps](schools/data-traps.md) | [schools/docs/README.md](schools/docs/README.md): FCA reports, meeting minutes, MSBA rules and [process state machine](schools/docs/msba-process.md), [extraction schemas](schools/docs/fca-extraction-schema.md) |
| Bridges (200 MA bridges) | [bridges/README.md](bridges/README.md): 10 dataset profiles, [NBI decoder](bridges/nbi-code-decoder.md), [ER diagram](bridges/entity-relationship.md), [ontology draft](bridges/ontology-draft.md), [owner questions](bridges/owner-questions.md) | [bridges/docs/README.md](bridges/docs/README.md): inspection reports (current, prior, scanned, public), [change detection](bridges/docs/change-detection.md), [inspection rules](bridges/docs/inspection-rules.md), [extraction schema](bridges/docs/inspection-extraction-schema.md), bid tabs |

## The traps that matter most (verified)

| Trap | Track | Fix |
|---|---|---|
| FY27 capital plan: 51 rows / $659.9M, but 39 projects / $579.2M once duplicate rows are removed | Schools | Dedupe before any total |
| DESE school code wrong or stale for 30/141 buildings → only 111 get enrollment | Schools | Human-confirmed crosswalk table |
| BERDO GHG is labelled tonnes but holds kg from 2023: a 1000× break | Schools | Normalize units at load |
| Cooling, controls, elevator have no real rating; 167/251 Critical ratings are simulated | Schools | Badge SIMULATED everywhere |
| BLA roof (BPS-049): FCA PDF says 1998 / rating 4, CSV says 2016 / rating 2 | Schools | A planted contradiction: show both, with citations |
| "Poor" = min(items 58, 59, 60, 62) ≤ 4. The data dictionary's "58–62" is wrong (item 61 breaks 264 records) | Bridges | Use the FHWA rule |
| Lat/long are packed DDMMSSss, not decimal | Bridges | Convert before mapping |
| Rating history must join on `CURRENT_STRUCTURE_NUMBER_008` (1,349 rows fail otherwise) | Bridges | Use that key |
| 9/29 current-vs-prior report pairs: ratings flat, but new Severe findings | Bridges | Diff the findings, not just the ratings |
| Sample is 19.5% Poor vs 9.4% statewide; no scour-critical bridges | Bridges | Never generalize to the state |

## Open questions
- How were the 200 bridges and 141 buildings selected?
- Where is the MassDOT frequency policy (Handbook ch. 3)? It is not in the pack.
