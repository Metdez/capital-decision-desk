---
title: 963 CMR 2.00 MSBA regulations (rules/PUBLIC_963_cmr_2_msba_regulations.pdf)
type: standard
domain: schools
confidence: HIGH
sources:
  - ../../../../Grokathon-main/data/schools/rules/PUBLIC_963_cmr_2_msba_regulations.pdf
  - https://www.massschoolbuildings.org/wp-content/uploads/2026/08/Regulations-FINAL-for-Website-.pdf
related:
  - ./msba-process.md
  - ./msba-soi-guide-and-roundtable.md
  - ./msba-module3-feasibility.md
  - ../README.md
updated: 2026-12-05
---

# 963 CMR 2.00: MSBA regulations

**Provenance: PUBLIC** (MSBA website, downloaded 2026-12-03 per `SOURCES.csv`). 61 PDF pages, ~30.5k words, **text layer present** (born-digital). Every page carries the header "Please note that this is an unofficial version of the Massachusetts School Building Authority's Regulations, 963 CMR 2.00, and is intended for informational purposes only." and a footer listing revisions (Nov 28, 2008; Oct 17, 2009; Apr 16, 2010; **May 10, 2024**). So: the latest promulgated amendment visible is 2024; this is not the official CMR text.

## Structure (PDF pages, from my page split)
| Section | Topic | PDF p. |
|---|---|---|
| 2.01 | Authority, applicability, scope, purpose | 1 |
| 2.02 | Definitions (Core Program, Accelerated Repair Program, Eligible Applicant, Total Facilities Grant, etc.) | 3 |
| 2.03 | General requirements: $250,000 minimum, 50-year useful life, maintenance/negligence, certifications, foundation budget, program integrity, waivers, closed schools | 8 |
| 2.04 | Application and approval process (multitier, Board votes, no negligence-caused projects) | 13 |
| 2.05 | **Statement of Interest process** incl. facilities assessment (6), capital plan (7), overcrowding (8), **Emergency SOI (9)** | 13 |
| 2.06 | **Eligibility Period, Module 1** | 21 |
| 2.07 | Forming the project team, Module 2 (OPM, Designer) | 24 |
| 2.08 | **Feasibility Study, Module 3** | 28 |
| 2.09 | Schematic Design, Module 4 (design standards, site, space, scope and budget conference/agreement) | 33 |
| 2.10 | Funding the project, Module 5 (Project Funding Agreement, grant percentage formula, incentive points, payment) | 43 |
| 2.11-2.14 | Detailed design (M6), construction (M7), completing the project (M8), post-occupancy evaluation (M9) | 49-53 |
| 2.15 | **Accelerated Repair Program** | 53 |
| 2.16-2.17 | Model School Program; Audit procedures (progress/final audits, ineligible costs) | 55-61 |

## Fields and rules that can be extracted
A structured rule base: deadlines (3 business days, 10 days, 30 days, 270 days via Module 3, 120 days, 20 business days), dollar thresholds ($250,000 floor; $1.5M OPM threshold), percentage caps (6 points per incentive category, 18 total), and eligibility predicates (not overcrowded, not under consolidation, not caused by neglect). The full Action-by-Action table with page cites is in [msba-process.md](./msba-process.md). Key quotations:

- "The Authority shall not accept an Application or approve funding for any Proposed Project from an Eligible Applicant that, in the reasonable judgment of the Authority, is the result of negligence or a lack of routine maintenance." (2.04(3), p.13). Repeated as a certification in 2.03(3)(f), p.9.
- "A Proposed Project for which the estimated total budget is less than $250,000 ... shall not be eligible for approval" (2.03(2), p.8).
- "A city, town, regional school district or independent agricultural and technical school shall have no entitlement to any funds from the Authority." (2.05(5), p.14).
- "The Feasibility Study shall include ... at least one alternative that shall be an analysis of a code update/base repair option ... to be used as a benchmark" (2.08(1)(e)2, p.29).
- "In total, incentive percentage points shall not exceed eighteen (18) percentage points" (2.10(3)(a)4, p.45); maintenance rating up to 2 points (2.10(3)(b)3, p.46).
- "An executed Project Scope and Budget Agreement is valid for a period of time not to exceed 120 calendar days" (2.09(11)(b), p.43).
- ARP: "shall certify that the school facility is not overcrowded" (2.15(5), p.54); "The school ... is not being considered for consolidation" (2.15(4)(e), p.54); "designed to extend the useful life of the school" (2.15(9), p.55).

## Link to tabular data
There is **no row-level key** in the regulation. Links are by *concept*: `Building` attributes in `DERIVED_school_buildings.csv` and `SIMULATED_*` files feed eligibility tests (e.g. `ENROLLMENT_SY2026` vs `DESIGN_CAPACITY_SIM` for the "not overcrowded" test; `TYPOLOGY`; system install years in `SIMULATED_building_systems.csv` for ARP system-age tests). MSBA's own project records are in `DERIVED_msba_project_list.csv` (`MSBA_ID`, 12 digits: SOI year + DESE district code `00350000` for Boston + school stub; verified on `201800350286` = year 2018 + 0035 + 0286).

## Owner decisions informed
File or not file an SOI; Core vs ARP; whether a building qualifies; how to prepare maintenance evidence for the incentive points; whether to build a long-term capital plan (2.05(7) lets the MSBA require one).

## Gaps and cautions
- Unofficial version; check [the MSBA original](https://www.massschoolbuildings.org/wp-content/uploads/2026/08/Regulations-FINAL-for-Website-.pdf). I did not compare to the official CMR.
- The regulation says ARP schematic design must be funded "within two months"; the 2025 roundtable slide says "90 days". Both quoted in [msba-process.md](./msba-process.md).
- The statutory grant percentage formula itself (M.G.L. c. 70B s.10) is referenced, not reproduced; actual Boston base rate is not in this document.

## Open questions
- Which of 2.09(3)-(8) design/space standards matter for a repair-scale Boston project? 2.09(8) says space standards "may not necessarily be applicable to reconstruction, renovation or repair projects" (p.42); I did not read 2.09(3)-(7) in detail.
- Audit procedures in 2.17 (progress payment audits, ineligible costs list) were not read.
