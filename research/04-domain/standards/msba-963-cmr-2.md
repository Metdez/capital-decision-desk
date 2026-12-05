---
title: MSBA regulations - 963 CMR 2.00
type: standard
domain: schools
confidence: MEDIUM
sources: [https://www.massschoolbuildings.org/sites/default/files/edit-contentfiles/Documents/Stats_Regs/Regulations%20FINAL%20for%20Website.pdf, ../../../Grokathon-main/data/schools/rules/PUBLIC_963_cmr_2_msba_regulations.pdf, ../../../Grokathon-main/data/schools/rules/DERIVED_msba_process_notes.md, https://www.chelmsfordma.gov/AgendaCenter/ViewFile/Item/4382?fileID=8381]
related: [./facility-condition-index.md, ./astm-e1557-uniformat-ii.md, ./ed-fi-ceds-nces.md, ./mapping-to-hackathon-data.md]
updated: 2026-12-05
---

# 963 CMR 2.00 (MSBA)

**What it is.** The Massachusetts School Building Authority's regulations (authority: M.G.L. c. 70B). They define programs, eligibility, the Statement of Interest (SOI) process, and grant reimbursement. The unofficial website copy notes revisions promulgated 2024-05-10; the local PDF is in our data folder (not re-read in full here).

**Facts verified from the regulation text snippets:**
- Programs: **Core Program** (major renovation, addition/renovation, new construction) and **Accelerated Repair Program** (replacement/repair of building systems, e.g. roof, windows/doors, boilers), "contingent upon available funding and capacity".
- A district has **no entitlement** to funds; MSBA acts at its discretion.
- SOIs are reviewed in **cohorts** per filing period; design documents are not accepted with the SOI; costs of preparing an SOI are not reimbursable.
- Accelerated Repair eligibility requires the district to be able to fund schematic design within 2 months of invitation and a total project budget within 12 months; MSBA sets an eligible **system age range** each filing period; an MSBA-preselected Owner's Project Manager and Designer are assigned. MSBA will not fund repairs from neglect or poor maintenance (Chelmsford terms and conditions doc).
- Process notes (local): Feasibility Study Agreement; 913-day deadline from Board invitation to Project Scope and Budget approval.

## Ontology mapping
Object types: `StatementOfInterest`, `MsbaProject` (phase, type, scope), `Program` {Core, AcceleratedRepair}. Action: "File SOI" / "Select Accelerated Repair candidates" = human sign-off by the district. Hackathon: `DERIVED_msba_project_list.csv` columns `MSBA_ID`, `Project_Phase`, `Project_Type`, `Project_Scope`, `Procurement_Type`, `OPM`, `Designer`, `CM_GC`, `Commissioning_Consultant`, `DESE_DISTRICT_CODE_FROM_MSBA_ID`. `SIMULATED_cost_options.MSBA_PATH` is the bridge between a building option and a program. Compliance logic idea (derived): a roof/window/boiler need with age inside MSBA's published range -> candidate for Accelerated Repair; whole-building FCI high -> Core.

## Machine-readable artifacts
None. MSBA publishes PDFs and status charts (`PUBLIC_msba_capital_pipeline_status_chart_2026-10.pdf` in our data).

## Use in a 1-day build
**Encode as a small rules table** (program, trigger, required evidence) with citations to section numbers once read. Not a schema standard.

## Open questions
- The current SOI-eligible system age ranges and scoring "priority" categories are set per filing period; the 2026 values were not located.
- Whether the local PDF is the same revision as the 2024-05-10 website copy.
