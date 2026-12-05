---
title: NBIS - 23 CFR 650 Subpart C (inspection intervals, critical findings)
type: standard
domain: bridges
confidence: HIGH
sources: [https://www.law.cornell.edu/cfr/text/23/650.311, https://www.law.cornell.edu/cfr/text/23/650.313, https://www.fhwa.dot.gov/bridge/pubs/P1-NBIS-SNBI-Final-Rule-Overview_toHPA_V2_508v2.pdf, https://www.fhwa.dot.gov/bridge/pubs/Side-by-Side-Comparison-NBIS-Regulations-2022_508.pdf, https://www.in.gov/dot/div/contracts/standards/bridge_inspection/2023_Bridge_Conference/FHWA%20Updates.pdf]
related: [./nbi-snbi.md, ./aashto-mbei-elements.md, ./massdot-conventions.md, ./prov-o.md, ./recommended-alignment.md]
updated: 2026-12-05
---

# National Bridge Inspection Standards (NBIS), 23 CFR 650 Subpart C

**What it is.** The federal regulation governing who inspects public-road bridges, how often, how findings are escalated, and what is reported to FHWA. The 2022 final rule (effective mid-2022) rewrote intervals, qualifications and critical-finding rules.

## Inspection interval rules (650.311)
- Default routine interval: 24 months.
- **Method 1 (simplified risk):** classify bridges into 12/24/48-month intervals; agency policy needed for less than 24 months. Routine and NSTM up to 48 months; underwater up to 72 months. (FHWA conference slides)
- **Method 2 (rigorous risk, NCHRP 782):** 12/24/48/72-month categories; needs a Risk Assessment Panel (at least 4 people, at least 2 PEs) and FHWA approval.
- Bridges in **poor** condition cannot exceed 24 months; **fair** cannot exceed 48 months (650.311 text as quoted by LII/customsmobile).
- New/rehabilitated bridges need an initial inspection plus 24 months in service before extended intervals.
- Service inspection required midway when a routine interval exceeds 48 months.

Hackathon mapping: `INSPECT_FREQ_MONTHS_091` (Item 91) and `DATE_OF_INSPECT_090` (MMYY) give the "next inspection due" computation: due = last inspection + interval. Overdue bridges are an obvious agent-surfaced alert. Note Item 90 is MMYY only (no day), so due dates are month-granular.

## Critical findings (650.313(q))
Agencies must have documented procedures. Minimum triggers (from the FHWA side-by-side and overview): a component rated 2 or less (critical or worse), an NSTM in serious or worse condition (3 or less), channel/scour condition 2 or less, immediate load restriction/posting or immediate repair/shoring needed to stay open, and full or partial closure.
- **Notify FHWA within 24 hours** of discovery for critical findings on the NHS (closure or NSTM-serious categories).
- **Monthly written status report** per critical finding until resolved, with: owner, NBI structure number, date of finding, description and photos, corrective actions.
This is the single best "Action with human sign-off" model for the Bridges track: an AI-flagged critical finding must route to a named engineer, have a due date, and produce an auditable monthly status record. See [recommended-alignment](./recommended-alignment.md).

## Other relevant items
- Data must be updated in the NBI within 3 months of the field inspection (650.315 per FHWA overview).
- QC/QA reviews must be done by someone other than the original inspector (650.313(p)).
- Incorporated manuals: AASHTO MBE 3rd ed. 2018 (+2020 interim), AASHTO **MBEI 2nd ed. 2019**, and the SNBI (side-by-side doc).

## Machine-readable artifacts
None (regulation text only; eCFR has an API at ecfr.gov).

## Use in a 1-day build
**Use as business rules, not as a schema.** Encode: interval caps by condition, critical-finding triggers, 24-hour NHS notification flag. `FEDERAL_LANDS`/NHS flags: `HIGHWAY_SYSTEM_104` and `NATIONAL_NETWORK_110` columns exist; mapping of NHS to Item 104 value `1` is from memory (unverified).

## Open questions
- Exact (q)(1)(i) trigger list should be copied from eCFR before shipping; the list above is from FHWA summary slides, which paraphrase.
- Does MassDOT's own critical-finding policy (BIH chapter 4 mentions one) add stricter triggers? Not yet read in full.
