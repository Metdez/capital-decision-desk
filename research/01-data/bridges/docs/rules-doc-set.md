---
title: Rules folder (MassDOT Bridge Inspection Handbook ch. 4 and 9, FHWA coding guide, Small Bridge Program)
type: document-set
domain: bridges
confidence: HIGH
sources:
  - ../../../../Grokathon-main/data/bridges/rules/PUBLIC_massdot_inspection_handbook/bih_chapter4.pdf
  - ../../../../Grokathon-main/data/bridges/rules/PUBLIC_massdot_inspection_handbook/bih_chapter9.pdf
  - ../../../../Grokathon-main/data/bridges/rules/PUBLIC_massdot_inspection_handbook/fhwa_nbi_coding_guide_1995.pdf
  - ../../../../Grokathon-main/data/bridges/rules/DERIVED_small_bridge_program.md
related:
  - ./README.md
  - ./inspection-rules.md
  - ./public-town-assessment-lunenburg.md
  - ../../../04-domain/standards/nbis-23-cfr-650.md
  - ../../../04-domain/standards/massdot-conventions.md
  - ../../../04-domain/standards/nbi-snbi.md
updated: 2026-12-05
---

# Rules folder

## What is in it
| File | Provenance | Pages | Holds |
|---|---|---|---|
| `bih_chapter4.pdf` | PUBLIC | 52 (printed 4-1 to 4-52) | MassDOT Bridge Inspection Handbook ch. 4 "Field Inspection, Data Collecting, Report Writing and Report Review". SOURCES.csv URL names it "issued 5/2015". Printed page numbers equal the PDF page numbers 1 to 52 (PDF p53 is a stray page). |
| `bih_chapter9.pdf` | PUBLIC | 61 (9-1 to 9-61) | Ch. 9 "MassDOT Supplemental Coding Guide": who codes each NBI item (District vs Boston), BDEPT/BIN assignment, Massachusetts-specific items |
| `fhwa_nbi_coding_guide_1995.pdf` | PUBLIC | 124 | FHWA "Recording and Coding Guide for the Structure Inventory and Appraisal of the Nation's Bridges" (FHWA-PD-96-001). Cited by the Handbook as the rating authority (Ch. 4 p4-6) |
| `DERIVED_small_bridge_program.md` | DERIVED | 4 lines | Paraphrase of the MassDOT Municipal Small Bridge Program |

All three PDFs have clean text layers (`pdftotext -layout`).

## What is NOT in it (important)
- **Handbook chapter 3** (types of inspections) and the chapter that sets routine inspection **frequencies** are not included. Chapters 4 and 9 mention frequencies only indirectly: Item 91 is "coded by the District" and "will reflect the most frequent time interval at which the bridge is regularly inspected" (Ch. 9 p9-21); the special-member frequency "is based on the member's condition rating" (9-21). The only numeric frequency statements in the folder are in the FHWA guide (24-month standard; max intervals of 24 months fracture critical, 60 months underwater and other special, guide p62-63, PDF p73) and none ties a rating to a frequency. Any "poor bridge = 12 months" rule is therefore **not documented in the supplied files**; see [inspection-rules](./inspection-rules.md) and the vault note [nbis-23-cfr-650](../../../04-domain/standards/nbis-23-cfr-650.md) for the regulation.
- The attachments referenced by ch. 4 (forms 4-1 to 4-24, critical deficiency log and letters) are listed at p4-23 onward but the form images are not extracted into text I could use.

## Chapter 4 map (printed page = PDF page)
| Section | Page | Topic |
|---|---|---|
| 4.2 | 4-1 | Standard report forms (Initial, Routine, Routine Culvert, Special Member, Fracture Critical, Damage, Divers Activity ...) |
| 4.4 | 4-2 | Element Level Inspection data "collected and entered into the BIMS (4D) with every Routine Inspection" |
| 4.5.2 | 4-4 | Special member inspections get highest scheduling priority, at the start of the month |
| 4.5.3 | 4-4 | Damage inspection: incident notification chain (DBIE, DBE, ABIE, BIE, State Bridge Engineer) |
| 4.5.4 | 4-5 | Scour critical bridges (Item 113 of 3 or less): stream-bed profiles |
| 4.5.8 | 4-7 | **Critical inspection findings**: CS/I and CH/I definitions, immediate notification |
| 4.5.9 | 4-7 to 4-8 | When to request Item 113 re-evaluation |
| 4.5.10 | 4-8 to 4-9 | Lowering any of Items 58-62 to 4, or from 4 to 3: notify the DBIE, preferably while still at the structure, so Items 90-92 are coded for the next inspection |
| 4.5.11 | 4-9 | Rating/re-rating request, curb reveal, vertical clearance (verify signs if under 14'-6"), weight posting verification |
| 4.6.1-4.6.4 | 4-12 to 4-13 | Report record created in 4D during the inspection or within 3 days; **deficiency codes** (categories M, S, C-S, C-H; urgency P, A, I) |
| 4.6.9 | 4-15 | Condition coding; sub-item of 6 or less needs a narrative; **S-A needs a photo** |
| 4.7 | 4-17 to 4-18 | **CS/I and CH/I procedure**, notification chain, follow-up within one month |
| 4.9-4.12 | 4-20 to 4-23 | Submission deadlines, DBIE and ABIE review and sign-off, distribution |

## Key quotes
- "A new inspection report shall be created each time a bridge is inspected." (4-1)
- "It is of the utmost importance that Element Level Inspection Data mirrors the NBI condition ratings for each inspection report submission." (4-3)
- "Because of the critical nature of the deficiency the urgency code must be Immediate." (4-7, both CS/I and CH/I)
- "This level of urgency shall only apply to C-S and C-H deficiencies." (4-13)
- "The process should be completed as soon as possible after repair, but no later than one month after the report of Critical Deficiency." (4-18)
- "The signatory's signature on the inspection report only signifies that the signatory has reviewed the inspection report ... The signature does not ... signify ... the corroboration of the accuracy and thoroughness of either the field inspection itself" (4-21). Relevant for human sign-off design: a review stamp is not an accuracy certification.
- "The DBIE and the ADBIE shall collectively review 100% of all inspection reports." (4-20)

## Municipal Small Bridge Program (DERIVED_small_bridge_program.md)
Paraphrase of the MassDOT program page (URL in the file): town-owned bridges with spans of 10 to 20 ft, Phase 1 design/permitting up to $100,000, Phase 2 construction up to $500,000, prioritised for structurally deficient or load-posted bridges; contacts are District Bridge Engineers (District 1 Lenox, District 6 Boston). Applications go through MassDOT Grant Central. I did not re-verify the program page; the dollar caps come from the organizers' paraphrase.

## Owner decisions it informs
Defines which findings must be escalated (Action: critical deficiency notification), who signs off (DBIE, ABIE), and which municipal bridges can apply for grant money. Turned into validation rules and Actions in [inspection-rules](./inspection-rules.md).

## Open questions
- Where is the frequency policy (Handbook ch. 3 or a policy memo)? Needed to validate Item 91 against ratings.
- The handbook is dated 2015 for ch. 4; AASHTO element-level guidance and the 2022 NBIS rule have moved since (unverified; see the vault standards notes).
