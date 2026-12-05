---
title: MSBA grant process as a state machine of Actions
type: concept
domain: schools
confidence: MEDIUM
sources:
  - ../../../../Grokathon-main/data/schools/rules/PUBLIC_963_cmr_2_msba_regulations.pdf
  - ../../../../Grokathon-main/data/schools/rules/PUBLIC_msba_statement_of_interest_user_guide.pdf
  - ../../../../Grokathon-main/data/schools/rules/PUBLIC_msba_soi_process_roundtable_2025-01.pdf
  - ../../../../Grokathon-main/data/schools/rules/PUBLIC_msba_module3_feasibility.pdf
  - ../../../../Grokathon-main/data/schools/docs/PUBLIC_msba_project_overview_2026-10.pdf
  - ../../../../Grokathon-main/data/schools/rules/DERIVED_msba_process_notes.md
related:
  - ./msba-963-cmr-2.md
  - ./msba-soi-guide-and-roundtable.md
  - ./msba-module3-feasibility.md
  - ./msba-project-overview-and-pipeline-2026.md
  - ./meeting-minutes-simulated.md
  - ../README.md
updated: 2026-12-05
---

# MSBA process as a state machine

**Provenance: PUBLIC rules, my structuring is DERIVED.** Page cites are **PDF page numbers** unless marked "printed". The regulation PDF is headed "an unofficial version ... for informational purposes only" and "revisions to 963 CMR 2.00 ... promulgated on May 10, 2024" (p.13). Check the official text before relying on a detail. In the vocabulary of the ontology: the **Object type** is `MsbaProject` (one per school + scope + SOI year, MSBA ID like `201800350286`: year, DESE district code `00350000` for Boston, 4-digit school stub); **Actions** are the transitions below; each Action's "decider" is a human or the MSBA Board.

## Two programs, one front door
- **Core Program**: new construction, addition/renovation, major repair. All deficiencies considered (SOI guide p.33; roundtable p.18 of slides). Needs 9 modules.
- **Accelerated Repair Program (ARP)**: limited-scope repair of building systems (963 CMR 2.15(1), PDF p.53). **Scope since the 2025 opening: roofs, windows/doors, and heat pump conversions** (roundtable slides 10-14; SOI guide p.33; overview p.24-25). Boilers were last invited in **2022** (16 boiler projects, overview p.25). The `DERIVED_msba_process_notes.md` summary ("roof, windows/doors, boiler replacement and similar repairs") is out of date: a stand-alone boiler is **not** an ARP scope in the 2025/2026 materials. A boiler can only enter via a heat pump conversion, which requires the school to have no steam distribution piping (roundtable slide 13).

## State machine
```mermaid
stateDiagram-v2
    [*] --> NoFiling
    NoFiling --> SoiDraft: StartSOI (district user; one per school per year)
    SoiDraft --> SoiSigned: CollectVotesAndSignatures (local vote PDF + 3 e-signatures)
    SoiSigned --> SoiSubmitted: SubmitSOI (final; no edits after)
    NoFiling --> EmergencyNotice: NotifyMSBAOfEmergency (within 3 business days)
    EmergencyNotice --> EmergencyConfirmed: RequestConfirmation (within 10 days) + MSBA inspection
    EmergencyConfirmed --> SoiSubmitted: FileEmergencySOI (within 30 days; any time of year)
    SoiSubmitted --> SoiReview: MSBAStaffReview
    SoiReview --> NotInvited: BoardDeclines (cannot apply on that SOI this period; refile next period)
    SoiReview --> SeniorStudy: StaffSiteVisit (Core: Senior Study; ARP: site visit)
    SeniorStudy --> NotInvited: BoardDeclines
    SeniorStudy --> Eligibility: BoardInvitesToEligibilityPeriod (Core) / InviteToARP
    Eligibility --> Removed: Miss 270-day deadline (re-file SOI)
    Eligibility --> FeasibilityInvited: BoardInvitesToFeasibility (after Module 1 tasks)
    FeasibilityInvited --> TeamFormed: ProcureOPMandDesigner (Module 2)
    TeamFormed --> Feasibility: KickOff (Module 3)
    Feasibility --> PreferredSchematic: SubmitPDP then PSR (21d MSBA review + 14d response)
    PreferredSchematic --> SchematicDesign: BoardApprovesPreferredSolution
    PreferredSchematic --> NotInvited: BoardStops (2.08(1)(m))
    SchematicDesign --> ScopeBudgetConference: SubmitSD (Module 4)
    ScopeBudgetConference --> ScopeBudgetApproved: BoardApprovesScopeAndBudget
    ScopeBudgetApproved --> LocalFunding: ExecutePSBA then LocalVoteAndAppropriation (120 days)
    LocalFunding --> FundingAgreement: ExecuteProjectFundingAgreement (Module 5)
    LocalFunding --> Rescinded: Local vote fails / timeline missed
    FundingAgreement --> DetailedDesign: Module 6
    DetailedDesign --> Construction: BidAndAward then Module 7
    Construction --> Closeout: SubstantialCompletion then Module 8
    Closeout --> FinalAudit: FinalAuditVoteAndPayment
    FinalAudit --> [*]
    Removed --> NoFiling: Wait for next SOI period
    NotInvited --> NoFiling: Wait for next SOI period
```
ARP differs after invitation: preselected OPM and Designer are assigned (2.15(6)); schematic design must be **funded within 2 months (regulation) / 90 days (roundtable slide 12)** of invitation and a **total project budget within 12 months**; construction substantially complete by summer 2029 (2025 round). There is no Eligibility/Feasibility Study as in Core.

## Actions, rules, deadlines, criteria (with sources)
| State transition / Action | Rule, deadline or criterion | Decider | Source |
|---|---|---|---|
| **StartSOI** | One SOI per school per year, each covering one school only; only existing schools; submit only if the district can fund the project within 2 years. A roof+windows+boiler need goes into one SOI. | District user (superintendent grants access) | SOI guide p.5, p.26-27 |
| Choose program and priorities | Core or ARP in "Scope" dropdown; ARP allows **only Statutory Priority 5** (systems for energy conservation). Eight statutory priorities (P1 structurally unsound; P2 severe overcrowding; P3 loss of accreditation; P4 expected overcrowding; P5 systems/energy; P6 short-term enrollment growth; P7 obsolete buildings; P8 racial balance transition). | District | SOI guide p.5-6, p.30, p.32-33; M.G.L. c. 70B s.8 |
| Priority 1 evidence | Independent engineering/other report on nature and severity **plus written opinion of how imminent failure is**, plus photos, uploaded to the system; SOI is "not considered complete" without it. Report must be from a source "not under the control of the school district or the city/town". | District | SOI guide p.3, p.7, p.32-33 |
| Priority 3 evidence | Accreditation report summary on the deficiencies | District | SOI guide p.3 |
| Designate priority SOI | Pick one priority SOI among all the district's SOIs that year | District | SOI guide p.33 |
| **CollectVotesAndSignatures** | Local vote documentation uploaded as PDF (2 MB limit) on the Vote tab; **three e-signatories** (chief elected official, school committee chair, superintendent); Closed Schools Certification (one per district) must precede submission. Changing a finalized SOI clears signatures. | Mayor, School Committee, Superintendent | SOI guide p.36-39, p.42-47; roundtable slides 20-21; 963 CMR 2.05(3), PDF p.14 |
| Attachments | Supporting PDFs up to 4 MB, file name 50 characters max; no design documents/plans/drawings with an SOI | District | SOI guide p.42-43; 963 CMR 2.05(1) |
| **SubmitSOI** | Final; "Once submitted, an SOI may not be modified". **Core 2026: opened Jan 12, 2026, deadline Fri Apr 17, 2026. ARP: biennial, next opening January 2027** (2025 round: Jan 13 to Mar 21, 2025; Core Jan 13 to Apr 11, 2025). SOI costs are not reimbursable. | District | SOI guide p.33; overview p.6; roundtable slides 4-5; 963 CMR 2.05(1) |
| Hard eligibility floors | Project budget under **$250,000** is ineligible and need not even be reviewed; new/addition/renovation projects need an anticipated **useful life of at least 50 years**; the applicant must be current on payments/audit materials; **no SOI or application "that is a result of lack of maintenance or negligence"**; MSBA "shall not accept an Application or approve funding" on that basis. | MSBA | 963 CMR 2.03(2)-(3), PDF p.8-9; 2.04(3), p.13 |
| Overcrowding limits | An SOI may not rely on overcrowding the MSBA finds caused by district student-assignment policies or budget-driven classroom vacancies | MSBA | 963 CMR 2.05(8), PDF p.16 |
| Emergency SOI | After fire, flood, other extreme failure declared **unsafe and unfit for occupancy** by a public safety official, excluding neglect: notify MSBA **within 3 business days**; request confirmation **within 10 calendar days** with PE certification; file the emergency SOI **within 30 days** of MSBA confirmation; MSBA is payor of last resort; may be considered outside the SOI period. Applicants must also keep fire alarm/suppression maintained. | District; MSBA confirms | 963 CMR 2.05(9), PDF p.16-21 |
| **MSBAStaffReview / StaffSiteVisit** | Review against M.G.L. c. 70B priorities, MSBA enrollment projections and building-condition data; **no entitlement** to funds; MSBA may do a study incl. a **maintenance-practice review** (feeds incentive points). Core 2025 schedule: staff review Apr-Jul 2025, Senior Studies Aug-Oct, invitation recommendations Dec 12, 2025 Board. ARP 2025: review Mar-May, site visits Jul-Sep, Board Oct 29, 2025. | MSBA staff, Board | 963 CMR 2.05(4)-(6), PDF p.14-16; roundtable slides 6-9 |
| **BoardInvitesToEligibilityPeriod** | Starts a **270-day** period; not an invitation to Feasibility and no guarantee of the pipeline. Local funding authorization may be due earlier (overview table headers show 30, 60, 90, 180 and 270-day columns; which task has which interval is not stated in the text). | MSBA Board | 963 CMR 2.06(1),(5), PDF p.21-24; Module 3 PDF p.23; overview PDF p.7 |
| Module 1 tasks | Initial Compliance Certification; School Building Committee (composition approved by MSBA; changes reported within 20 business days); Educational Profile Questionnaire; Maintenance Summary; **Enrollment Certification** (after an enrollment conference; design enrollment cannot change without Board approval); Community Authorization and funding to proceed; **Feasibility Study Agreement**. | District | 963 CMR 2.06(2), PDF p.21-23 |
| Miss deadline | Removed from the program unless extended; re-file SOI next period | MSBA | 963 CMR 2.06(4), PDF p.24 |
| **ProcureOPMandDesigner** (Module 2) | OPM required if estimated cost is **$1.5M or more** or MSBA requires; designer via MSBA Designer Selection Panel above $5M, local selection below $5M; MSBA standard contracts; MSBA approves. | District; MSBA approves | 963 CMR 2.07, PDF p.24-28; Module 3 PDF p.2 (designer), p.5 (OPM) |
| **Feasibility Study** (Module 3) | Must include: alternatives, **a code-update/base-repair option as the benchmark**, student-assignment and space analysis, under-used buildings, lease/acquisition, regional options, itemized costs, phasing, up to three sites with geotech and Phase I; budget review. MSBA shares costs per M.G.L. c. 70B s.10(a) (no incentive points at this stage). Review durations: **21 days MSBA review + 14 days to respond = 35 days minimum per submission**. Deliverables: Preliminary Design Program, Preferred Schematic Report. | District + Designer + OPM; Board | 963 CMR 2.08, PDF p.28-33; Module 3 PDF p.9-10, p.19 |
| **BoardApprovesPreferredSolution** | Board vote needed to enter Schematic Design; Board may stop the project at the end of feasibility. | MSBA Board | 963 CMR 2.08(1)(m), 2.08(3), PDF p.32-33; Module 3 TOC 3.4 |
| **Schematic Design** (Module 4) -> Scope and Budget Conference | No project approved unless a Project Scope and Budget Conference is held; then Board approval to enter the Project Scope and Budget Agreement (PSBA) and Project Funding Agreement. | Board | 963 CMR 2.09(9)-(10), PDF p.42 |
| **LocalVoteAndAppropriation** | PSBA is valid at most **120 calendar days** after the Board vote; the district must obtain local appropriation and all votes in that window or MSBA may rescind the grant. (Boston context: City loan orders need two two-thirds Council votes two weeks apart.) | City Council, Mayor, School Committee | 963 CMR 2.09(11)(b), PDF p.43; BPS plan printed p.48-49 |
| **ExecuteProjectFundingAgreement** (Module 5) | Needs site control/MEPA compliance, documented local funding, no pending litigation affecting authority; MSBA may defer. Grant is a **Total Facilities Grant**; no payments above it; categorically ineligible costs excluded. | MSBA + District | 963 CMR 2.10(1), PDF p.43-44 |
| Reimbursement rate | Base percentage + community income, wealth and poverty factors (statutory formula, M.G.L. c. 70B s.10), plus **incentive points: none above 6 points per category, 18 in total**; maintenance rating up to 2; Green Schools energy up to 3 and indoor air quality up to 1; renovation/reuse up to 5; request must be filed before the Scope and Budget Conference. The actual rate is the district's, not 55% (the 55% in `SIMULATED_district_context.json` is an exercise assumption). | MSBA (sole discretion on points) | 963 CMR 2.10(3), PDF p.45-47 |
| Construction to closeout | Modules 6-9: detailed design, construction (change orders outside PSBA can be ineligible), closeout, final audit vote and final payment, post-occupancy evaluation | District; MSBA Board | 963 CMR 2.11-2.14, PDF p.49-53 |
| **ARP eligibility** | File only if: can follow an accelerated schedule; can fund schematic design within 2 months and a total budget within 12 months of invitation; school supports the educational program; **system age meets the advertised criteria**; **school not being considered for consolidation**; used primarily for education; and certifies the school is **not overcrowded**. Qualifying ages (2025 opening): windows installed 1996 or earlier (30 years as of 2026); roof installed 2006 or earlier (20 years); partial replacements allowed; total cost projected **> $250,000**; MSBA also participates in required ADA/fire-protection and heat-pump electrical upgrades. Heat-pump-only: windows installed after 1996, roof installed 2011 or later, building opened/renovated with HVAC replaced before 2010, **no steam distribution piping**. | District; MSBA | 963 CMR 2.15(4)-(5), PDF p.54; roundtable slides 11-13 |

## What this means for the Boston data (derived, flagged)
- **TechBoston boiler (minutes 2026-02-11)**: the staff request "next MSBA Accelerated Repair application" does not match ARP scope; a heat pump conversion would be the route, and TechBoston (built 1925) must not have steam distribution to qualify, and its roof (2018 in the CSV) and windows (2020 age 5) are too new for the roof/window ARP ages. See [meeting-minutes-simulated.md](./meeting-minutes-simulated.md).
- **O'Bryant (BPS-101)** is above design capacity (1518 vs 1158): ineligible for ARP under the "not overcrowded" certification; Core Program Priority 2 might apply instead. **Community Academy (BPS-058)** at 39 of 84: consolidation risk, an ARP bar.
- **Deferred maintenance risk**: 963 CMR 2.03(3)(f) and 2.04(3) let the MSBA refuse projects caused by lack of maintenance; the 2.05(6)(c) maintenance review and 2.10(3)(b)(3) maintenance incentive points make a documented, funded capital-maintenance plan a **grant-relevant asset**. The simulated work-order backlog is the sort of evidence the maintenance review would read.
- **Deadlines (Dec 5, 2026)**: Core 2026 deadline (Apr 17, 2026) has passed; ARP reopens January 2027 (SOI guide p.33; overview p.6). The simulated `next_soi_deadline_sim` is 2027-04-09 (Friday), a Core-style date; the real 2027 date is not in the pack.
- **913-day rule**: `DERIVED_msba_process_notes.md` says "MSBA gives a 913-day deadline from the Board invitation to reach Project Scope and Budget approval." I searched the regulation, Module 3, SOI guide, roundtable and overview text and **could not find "913"** in any of them. Treat as unverified; the verifiable timers are 270 days (Eligibility), 120 days (PSBA local approvals), 35 days (review cycle), and for ARP 2 months/12 months.

## Open questions
- The 913-day figure: where does it come from (a Feasibility Study Agreement template, a newer policy, or an error)? Not in the pack.
- Dates of the 2027 Core and ARP SOI periods are not published in the pack.
- The mapping of the 30/60/90/180/270-day column headers in the overview table (PDF p.7-8) to specific Module 1 tasks is not given in the text I read.
- Page cites for 963 CMR 2.09 design standards (PDF p.33-42) and Module 4-9 content were only skimmed.
- Is "Senior Study" part of the Core path or a separate MSBA tool? Described in the roundtable and the derived notes but not defined in 963 CMR 2 beyond "Facilities Assessment" (2.05(6)).
