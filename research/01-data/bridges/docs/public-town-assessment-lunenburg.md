---
title: PUBLIC town assessment, Lunenburg bridge ranking (BSC Group, May 2024)
type: document-set
domain: bridges
confidence: HIGH
sources:
  - ../../../../Grokathon-main/data/bridges/docs/PUBLIC_town_assessments/lunenburg_bridge_assessment_ranking_BSC_2024-05.pdf
  - ../../../../Grokathon-main/data/bridges/rules/DERIVED_small_bridge_program.md
related:
  - ./README.md
  - ./public-inspection-reports.md
  - ./rules-doc-set.md
  - ../README.md
updated: 2026-12-05
---

# PUBLIC town assessment: Lunenburg

**Provenance: PUBLIC.** "Bridge Assessment and Ranking, Town of Lunenburg, MA", BSC Group, May 2024 (67 pages). This is the closest real example of what a **municipal owner's** prioritisation deliverable looks like.

## What it is
A consultant study that ranks the six most critical of the town's bridges and culverts (28 municipally owned structures; 30 bridges in town) and recommends repair or replacement for each. Structure: Chapter 1 introduction (p1-7), Chapter 2 per-structure Deficiencies and Recommendations with photos (pp. 2-1 to 2-35), Chapter 3 conclusions, Chapter 4 references, **Appendix A embedded MassDOT inspection reports** (PDF pp. 48 onward, e.g. BIN 6T4 dated MAR 8, 2024), Appendix B material data sheets.

## The ranking (Table 1, report p2-1)
| Rank | Bridge | BIN | Carries over |
|---|---|---|---|
| 1 | L-17-025 | 6T4 | Lancaster Avenue over Catacoonamug Brook |
| 2 | L-17-029 | 767 | New West Townsend Road over Pearl Hill Brook |
| 3 | L-17-014 | 6T3 | Lancaster Avenue over Easter Brook |
| 4 | L-17-031 | 6T7 | Chase Road over Mulpus Brook |
| 5 | L-17-030 | 768 | Howard Street over Mulpus Brook |
| 6 | L-17-001 | 6RY | White Street over Pearl Hill Brook |

Criteria (p1-7): "structural deficiencies, span lengths, school bus routes, emergency services, and importance to the residents and businesses of the community", 1 being most critical. The ranking is **qualitative**: no scores, weights or dollar figures appear in the study, and I found no cost estimates (a text search for "$" and "cost" returns only prose about replacement options).

## Content type per structure
Latest MassDOT ratings quoted in prose (L-17-025, "most recent MassDOT report from 3/8/2024": deck 5, superstructure 5, substructure 5, approach 6, channel protection 7, report p2-3), measured defects (e.g. "11'-6" long by full height spall that is 16" deep and 13" wide" at the west end of the slab), hydraulic notes (StreamStats bankfull width 23.2 ft), preferred replacement type (3-sided rigid frame or 4-sided precast box), and grant strategy ("BSC will work with Lunenburg to secure grant funding").

## Link to bridges and to the Small Bridge Program
- Lunenburg has **no bridge in the 200** (no Lunenburg town rows in DERIVED_bridges) and the structure numbers carry the suffix `-MUN-BRI` (non-NBI). It is a template, not a joinable dataset.
- Federal inspection rule quoted at p1-7: spans of 20 ft or more are inspected "biannually" (the report's word; the standard cycle is every two years), spans 10 to 20 ft and culverts under 10 ft "are not held to the same inspection intervals". That is exactly the gap the [Municipal Small Bridge Program](./rules-doc-set.md) (10 to 20 ft spans, Phase 1 up to $100,000, Phase 2 up to $500,000) is aimed at.
- The embedded Appendix A reports use the same real MassDOT form as [the PUBLIC inspection reports](./public-inspection-reports.md) and give 6 more real routine reports (all `L-17-xxx`), useful as extraction test pages. I confirmed the header of the first (BIN 6T4, MAR 8, 2024) and the photo page of L-17-014 (Photo 1 and 2 captions); I did not read the other appendix pages.

## Owner decisions it informs
Municipal capital planning and grant applications: which structure first, repair vs replacement, and the evidence package for a Small Bridge Program application and town meeting vote.

## Open questions
- The ranking has no scoring model. Can one be inferred from the 6 narratives and the 6 appendix reports (e.g. rating, span, bus route flags)? Not attempted.
- PDF pages 45 to 47 and 62 are near-empty divider pages; nothing is lost.
