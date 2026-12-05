---
title: MSBA Module 3 Feasibility Study Guidelines (July 2024)
type: standard
domain: schools
confidence: HIGH
sources:
  - ../../../../Grokathon-main/data/schools/rules/PUBLIC_msba_module3_feasibility.pdf
  - https://www.massschoolbuildings.org/wp-content/uploads/2026/08/Module-3-Feasibility-Study-Guidelines.pdf
related:
  - ./msba-process.md
  - ./msba-963-cmr-2.md
  - ./fca-extraction-schema.md
  - ../README.md
updated: 2026-12-05
---

# MSBA Module 3: Feasibility Study Guidelines

**Provenance: PUBLIC.** 30 PDF pages, ~13.3k words, text layer present. Every page header says "July 2024" although the source URL is dated 2026/08; the content is the July 2024 edition (possible later edits not checked). Page cites below are **PDF page indexes** (the printed footers run a page or two behind).

## Structure (TOC, p.4)
3.0 Feasibility Study (p.5); 3.1 **Preliminary Design Program** (PDP) with 3.1.1 Introduction, 3.1.2 Educational Program, 3.1.3 Initial Space Summary, 3.1.4 **Evaluation of Existing Conditions** (p.9), 3.1.5 Site Development Requirements (p.10), 3.1.6 Preliminary Evaluation of Alternatives (p.10-11), 3.1.7 Local Actions and Approvals (p.11-12); 3.2 MSBA Review of PDP (p.12); 3.3 **Preferred Schematic Report** (PSR) (p.13-20) with existing conditions, final evaluation of alternatives, preferred solution, local actions; 3.4 Approval to proceed into Schematic Design (p.21-22) with MSBA staff review, **Facilities Assessment Subcommittee** review, **MSBA Board approval**. Appendices: 3A Program Overview (p.23-26, the nine modules), 3B Sample Project Schedule (p.27, a Gantt from 2014-2019 used as an example, **not** current dates), 3C Local Actions and Approvals Certification Template, 3D Budget Statement for Preferred Solution.

## What it contains that matters
- **Who submits:** everything goes through the Owner's Project Manager (OPM), with a signed OPM certification and School Building Committee approval; incomplete or partial submittals are not accepted (p.3). Designer is selected locally for projects under $5 million, or via the MSBA Designer Selection Panel above $5 million (p.2). OPM required above $1.5 million construction cost (p.5).
- **Existing-conditions evaluation (p.9):** title, historic status, development restrictions, code compliance, Architectural Access Board review, structural/environmental/geotech conditions, **Phase I site investigation by a licensed site professional**, and "assessment of the school for the presence of any hazardous materials including ... lead, lead paint, PCBs, mercury, radon, mold and asbestos". This is the slot a Facility Condition Assessment fills; the simulated FCA schema ([fca-extraction-schema.md](./fca-extraction-schema.md)) is an upstream input, but MSBA expects a Designer-led evaluation, not a pre-existing district FCA alone.
- **Alternatives (p.10-11):** must include a **Code Upgrade Option** (repair of systems/scope required for code compliance with no modification of existing spaces); "the MSBA would support a Code Upgrade Option that fulfilled the significant components identified by the district in its Statement of Interest". Other alternatives: renovation/addition, new building, student-assignment analysis, tuition/regional agreements, lease/acquire.
- **Local actions (p.11-12):** a signed Local Actions and Approvals Certification on district letterhead is needed before MSBA gives review comments.
- **Schedule rule (p.19):** each submission needs **21 days minimum for MSBA review + 14 days for the team to respond = 35 days minimum**; schedule must show Board dates, local vote dates, DD, 60% CD, 90% CD submittals.
- **Board outcomes (p.21):** "It is possible, in some cases, that the study may recommend a 'no-build' solution." If MSBA and the district cannot agree, "no preferred schematic design shall be forwarded to the Board". Board Action Letter authorizes Schematic Design (p.22); later Scope and Budget vote can be contingent on land-use and MEPA compliance.
- **Eligibility Period (Appendix 3A, p.23):** "initiates a 270-day period for the District to complete preliminary requirements" (certification of understanding, School Building Committee, maintenance practice summary, design enrollment, educational profile, community authorization and funding, Feasibility Study Agreement). This is the only place in the rules folder, other than the project overview table, that states the **270 days**.
- **Quote (p.5):** "communities that 'get ahead' of the MSBA without MSBA approval will not be eligible for grant funding." This matters for any agent that auto-drafts studies: do not start a feasibility study or sign design contracts before the MSBA invitation.

## Link to tabular data
Indirect: Module 3 consumes enrollment (`ENROLLMENT_SY2026`, `SIMULATED_enrollment_projection.csv`, DESE `org_code`), existing conditions (FCA/`SIMULATED_building_systems.csv`), cost options (`SIMULATED_cost_options.csv` options such as "Repair: Poor/Critical systems only" map onto the mandatory Code Upgrade Option vs renovation vs new), and a budget statement (`SIMULATED_district_context.json` borrowing capacity). `MSBA_PATH` in `SIMULATED_cost_options.csv` names the program per option.

## Owner decisions informed
Whether a building is worth entering the Core pipeline vs repairing locally; whether to commit local funding authorization early in the 270 days; picking the preferred solution (the Board Action).

## Open questions
- The "July 2024" edition vs the August 2026 URL: has Module 3 changed? Not checked.
- Modules 4-9 (schematic design onward) are not in the pack; the process note relies on 963 CMR 2.09-2.14 for those.
- Whether the 270-day clock and the overview's 30/60/90/180-day columns are sub-deadlines is not explained in the text.
