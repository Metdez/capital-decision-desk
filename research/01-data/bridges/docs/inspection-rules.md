---
title: Inspection rules as validation rules and Actions (MassDOT Handbook ch. 4 and 9)
type: standard
domain: bridges
confidence: HIGH
sources:
  - ../../../../Grokathon-main/data/bridges/rules/PUBLIC_massdot_inspection_handbook/bih_chapter4.pdf
  - ../../../../Grokathon-main/data/bridges/rules/PUBLIC_massdot_inspection_handbook/bih_chapter9.pdf
  - ../../../../Grokathon-main/data/bridges/rules/PUBLIC_massdot_inspection_handbook/fhwa_nbi_coding_guide_1995.pdf
related:
  - ./rules-doc-set.md
  - ./inspection-extraction-schema.md
  - ./change-detection.md
  - ./simulated-inspection-reports.md
  - ../../../04-domain/standards/nbis-23-cfr-650.md
  - ../../../04-domain/standards/massdot-conventions.md
updated: 2026-12-05
---

# Inspection rules as validation rules and Actions

Page cites are Handbook printed pages ("4-13" = chapter 4, page 13, equal to the PDF page) unless marked FHWA (the 1995 coding guide; printed page and PDF page given). Rules that the supplied files do **not** contain are marked as such.

## Ontology reading
Object types: `Bridge`, `Inspection`, `Deficiency`, `ComponentRating`, `Report`, `Person` (Team Leader, DBIE, ABIE, DBE, BIE). Link types: `Inspection -of-> Bridge`, `Deficiency -found_in-> Inspection`, `Report -reviewed_by-> Person`. Actions are the sign-offs below. Validation rules (R) run on the extracted JSON ([schema](./inspection-extraction-schema.md)); each failing rule becomes a flag on the `Inspection`, never a silent fix.

## Deficiency vocabulary (4.6.4, 4-12 to 4-13)
- Categories: **M** minor, **S** severe/major, **C-S** critical-structural ("extreme unsafe condition due to the failure or imminent failure of the element"), **C-H** critical-hazard (to the public, does not impair structure, e.g. "loose concrete hanging down over traffic", "missing section of bridge railing").
- Urgency: **P** prioritize (when funds/manpower available), **A** as soon as possible (initiated on receipt of the report), **I** immediate (inspector contacts the DBIE at once; "shall only apply to C-S and C-H").
- A deficiency code = category + urgency, e.g. `S-A`, entered next to the sub-item rating (4-12).

## Validation rules
| ID | Rule | Source | Check on extracted data | Found in SIMULATED data |
|---|---|---|---|---|
| R1 | A new report is created for every inspection; record created in 4D during the inspection or within 3 days | 4-1, 4-12 | one `Inspection` per date per bridge | n/a |
| R2 | Inspection date = start date when multi-day | 4-12 | `inspection.date` is the start date | n/a |
| R3 | `C-S`/`C-H` must carry urgency `I`; `I` only on `C-S`/`C-H` | 4-7, 4-13 | `severity=Critical` implies `urgency=Immediate`; `urgency=Immediate` implies Critical | **3 violations**: B-16-061 and W-09-009 (Critical/ASAP); B-16-586 (Minor/Immediate graffiti) |
| R4 | A critical finding triggers the escalation procedure (below) and an Immediate recommendation | 4-7, 4-17 | every Critical row has a `RecommendationAction` with a notification record | no notification record exists in any report (the form has no field for it) |
| R5 | Lowering any of Items 58-62 to 4, or from 4 to 3, requires notifying the DBIE (ideally on site) so Items 90-92 are coded in time | 4-8, 4-9 | rating delta crossing 4 or 3 yields a `NotifyDBIE` task | e.g. C-10-003 deck 6 to 4; W-09-009 culvert to 3 |
| R6 | A sub-item rated 6 or less needs a narrative; any sub-item coded `S-A` needs a photo in the report | 4-15 | every deficiency with category S and urgency A has a `photo_refs` entry whose image exists | photo captions exist but images absent in all simulated reports |
| R7 | Inspection interval must not exceed the designated frequency (Item 91); posted or understrength bridges should be "substantially less than the 24-month standard" | FHWA p62 (PDF 73); Handbook 9-21 | months between consecutive inspections vs `frequency_months` | **9 of 29 pairs**: eight 12-month bridges inspected 23 to 25 months apart, one 6-month bridge 23 months apart |
| R8 | Frequency must follow the rating. **Not in the supplied files**: ch. 4 and 9 give no table. Observed in the simulated data: minimum rating 4 gives 12 months (16 of 18); minimum 5+ gives 24 (38 of 41) | (observed) | warn, do not fail | exceptions: A-13-001 (min 3, 24 mo), W-09-009 (min 3, 24 mo), B-16-117 special (min 4, 24 mo); both critical reports B-16-061 and A-13-001 keep 24 |
| R9 | MassDOT-team reports complete in 4D by the 15th of the month after the inspection; consultant reports within 21 days (or per contract) | 4-20 | `submitted_date - inspection_date` | no submission date in the data |
| R10 | DBIE and ADBIE review **100%** of reports; the DBIE personally reviews any with 5 or lower on Items 58, 59, 60 or 62; the ADBIE may review 6 or higher; ABIE reviews 100% of reports with 4 or lower on 58, 59, 60 or 62 and at least 10% of the rest | 4-20, 4-23 | route by minimum rating (note Item 61 is not in the tiering) | `Reviewed: ____` blank on 61 of 61; 39 of 61 reports have a rating of 5 or lower on 58/59/60/62 (DBIE personal tier), 23 have 4 or lower (ABIE tier) |
| R11 | Items 58-62 consistent with the sub-items; sub-items 6 or lower documented; consistency with prior reports and with the Rating/Dive reports | 4-22 | roll-up check; [change detection](./change-detection.md) | B-16-117 special (substructure 4) vs routine (6) 49 days apart: "Not consistent with routine report rating." |
| R12 | Element Level data (CS1 to CS4 per element) with every routine inspection and "mirrors the NBI condition ratings" | 4-2, 4-3 | element roll-up vs Items 58-60 | no element data in any report; only 28 of 61 bridges have rows in DERIVED_elements |
| R13 | Scour: Item 113 of 3 or less is scour critical (stream-bed profiles each inspection); request Item 113 re-evaluation when the channel moves, scour repairs are done, or the stream bed changes | 4-5, 4-7, 4-8 | flood or channel finding implies re-evaluation request | A-13-001 post-flood undermining: no re-evaluation field |
| R14 | Vertical clearance under 14'-6" requires verifying clearance signs and reporting missing signs to the DBIE; weight-posting signs verified | 4-9 | posting finding implies `Item 41` update | B-16-081 "posting required: H 20 tons, 3S2 33 tons" but NBI Item 41 = `A` (open, unposted) |
| R15 | The TL recommends rating or re-rating when deficiencies or alterations warrant | 4-9 | `rating_request.recommended` | PUBLIC: A-13-020 HIGH, A-13-025 MEDIUM, A-13-023 LOW |

## Critical-finding escalation (4.5.8 and 4.7, 4-7 and 4-17 to 4-18)
1. The Team Leader (TL) discovers a CS/I or CH/I deficiency and **immediately** notifies the District Bridge Inspection Engineer (DBIE), or the District Bridge Engineer (DBE) in the DBIE's absence (4-7).
2. The TL codes it, completes the report with sketches and photos, and notes the DBIE notification in the report (4-17).
3. The DBIE, after verification, **immediately** verbally notifies the DBE and the Area Engineer, who notify the Bridge Inspection Engineer (BIE), who notifies the State Bridge Engineer and FHWA officials (4-17).
4. If the condition endangers pedestrians or vehicles, the site is **not left unattended** until the custodial owner arrives and is preparing safety measures (4-17).
5. State-owned: the DBIE prepares the Critical Deficiency Activity Log / Verification Form (Attachment 4-13) and sends it to the DBE, requesting it be returned with the action taken; copies go to the BIE, who forwards to FHWA and logs it (4-17).
6. Municipally owned: the DBIE immediately notifies the municipal officials in charge, sends the log form with a cover letter signed by the District Highway Director (Attachment 4-14), copies to the DBE and BIE (4-17 to 4-18).
7. Follow-up: verify and document status, complete the Follow-Up Critical Deficiency form (4-15 to 4-18), "as soon as possible after repair, but no later than one month after the report of Critical Deficiency" (4-18). If not corrected, the ABIE tells the BIE, who talks to the DBE about the repair schedule, and the follow-up memo is sent; the procedure repeats on each re-inspection that finds it uncorrected (4-18).

```mermaid
flowchart TD
  A[Team Leader finds C-S or C-H] --> B[Verbal notice to DBIE or DBE at once]
  B --> C[Code deficiency, urgency Immediate; report with photos and sketches]
  C --> D{Owner}
  D -- MassDOT --> E[DBIE verifies, notifies DBE and Area Engineer]
  D -- Municipal --> F[DBIE notifies municipal officials; cover letter signed by District Highway Director]
  E --> G[Area Engineer to BIE to State Bridge Engineer and FHWA]
  F --> G
  G --> H[Critical Deficiency Log Form 4-13 to DBE]
  H --> I{Repaired within 1 month?}
  I -- yes --> J[DBIE verifies; Follow-Up Form 4-15 to 4-18; BIE logs]
  I -- no --> K[ABIE to BIE to DBE schedule talk; follow-up memo; repeat on re-inspection]
  K --> I
```

## Who signs off (Actions)
| Action (human decision) | Actor | Source |
|---|---|---|
| `CommitInspectionReport` | Team Leader | 4-12, 4-20 |
| `NotifyCriticalDeficiency` | TL then DBIE | 4-7, 4-17 |
| `ReviewInspectionReport` (sign) | DBIE; ADBIE signs "for" the DBIE | 4-20 |
| `ReviewLowRatingReport` (rating of 4 or lower) | ABIE; "regular" or "in depth" recorded in 4D | 4-23 |
| `SetInspectionFrequency` (Item 91), `SetInspectionDate` (Item 90) | District; Boston codes Item 92 (fracture critical, underwater, special) | Handbook 9-21 |
| `WaiveInspectionFrequency` | Boston (Item "Inspection Waiver", Y/N plus remarks) | 9-50 |
| `RequestRerating` | TL recommends | 4-9 |
| `RequestScourReevaluation` (Item 113) | TL via DBIE, ABIE, Bridge Engineer | 4-7 to 4-8 |
| `SendMunicipalCoverLetter` | DBIE prepares, District Highway Director signs | 4-17, 4-21 |
| `VerifyCriticalRepair` | DBIE | 4-18 |
A review signature "only signifies that the signatory has reviewed the inspection report" and is not a corroboration of field accuracy (4-21). For human-in-the-loop design: an agent may prepare the review packet; it must never fill in the signature.

## What the supplied files do not contain
Handbook chapter 3 (inspection types and intervals), the attachment forms, the 2022 NBIS regulatory text, and any rule tying rating to frequency. The vault note [nbis-23-cfr-650](../../../04-domain/standards/nbis-23-cfr-650.md) covers the regulation; I did not re-verify it here.

## Open questions
- What grace period is allowed on an inspection interval (R7)? Not stated in the supplied chapters.
- Does R3 apply to the simulated vocabulary at all, since "Critical" and "Immediate" are simulated terms? The planted violations suggest yes, but the data owner has not said so.
- Is "Schedule" an accepted urgency anywhere? The handbook has only P, A and I.
