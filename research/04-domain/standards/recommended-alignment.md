---
title: Recommended standards alignment for the 1-day build
type: standard
domain: cross
confidence: MEDIUM
sources: [./mapping-to-hackathon-data.md, ./prov-o.md, ./nbi-snbi.md, ./aashto-mbei-elements.md, ./nbis-23-cfr-650.md, ./facility-condition-index.md, ./boston-berdo.md]
related: [./README.md, ./mapping-to-hackathon-data.md, ./prov-o.md]
updated: 2026-12-05
---

# Recommendation: adopt few standards, deeply

Judging asks for "adoptable in government" (20%) and "works on real data" (25%). Credibility comes from using the **vocabulary engineers already use** and from a **visible audit trail**, not from loading ontologies.

## Adopt now (cheap, high signal)
| # | Standard | What we do | Why |
|---|---|---|---|
| 1 | **PROV-O** | Every extracted/derived fact links to source doc, extraction run, model agent, and the human reviewer; export JSON-LD optional | Directly delivers "auditability and human sign-off"; works for AI-extracted inspection and FCA facts ([prov-o](./prov-o.md)) |
| 2 | **NBI/SNBI item vocabulary** | Keep legacy columns; add legacy->SNBI ID lookup (B.C.01-12, B.LR, B.IR); show both | Shows awareness of the 2026-2028 transition ([nbi-snbi](./nbi-snbi.md)) |
| 3 | **AASHTO MBEI** element + CS1-CS4 | `BridgeElement` object with quantities per condition state | Already the native data model ([aashto-mbei-elements](./aashto-mbei-elements.md)) |
| 4 | **FHWA G/F/P + NBIS 650.311/.313 rules** | Encoded rules: lowest-of-4 classification, interval caps (poor 24 mo, fair 48 mo), critical finding triggers (component rated 2 or less, closure/posting), 24-hour NHS notice, monthly status | Turns regulation into agent guardrails and Actions ([nbis-23-cfr-650](./nbis-23-cfr-650.md)) |
| 5 | **FCI + ASTM E1557 UNIFORMAT L1/L2** | `uniformat_l1/l2` column on `BuildingSystem`; transparent FCI function with stated numerator | Capital planners recognise both ([facility-condition-index](./facility-condition-index.md)) |
| 6 | **BERDO + ENERGY STAR EUI** | Derived emissions intensity vs Education standard 3.9 kg/sf (2025-29), ACP $234/t exposure | Money-and-law angle for Schools ([boston-berdo](./boston-berdo.md)) |
| 7 | **MassDOT ids (BDEPT/BIN/Item 8) + MSBA programs** | Object keys and Program enum | Local credibility ([massdot-conventions](./massdot-conventions.md), [msba-963-cmr-2](./msba-963-cmr-2.md)) |

## Borrow names only (no import)
- **BOT/REC** class and relation names: `Site`, `Building`, `Element`, `containsElement`, `locatedIn`, `Asset`.
- **Ed-Fi** `EducationOrganization > LocalEducationAgency > School` hierarchy and `*Id` naming; keep DESE code and a nullable `nces_school_id`.
- **Dublin Core** names for document metadata; **schema.org** `@type` for an optional JSON-LD export.

## Later / skip
- Brick, Haystack: need BMS points we do not have. Brick later if energy meters/timeseries arrive.
- IFC 4.3, CityGML/CityJSON, GeoSPARQL: need geometry or RDF publishing; skip. Keep geometry as WGS84 WKT.
- ISO 55000/19650: language only in the pitch. Do not claim certification or compliance.
- Student-level Ed-Fi/CEDS: no student data; avoids privacy exposure.

## Concrete model sketch (Palantir vocabulary)
Object types: Bridge, Structure(BIN), BridgeElement, Inspection, RatingObservation, Finding, WorkOrder, Project, BidItem | School, Building, BuildingSystem, FCAReport, MsbaProject, EnergyAccount, BerdoRecord | Document, ExtractedFact (PROV Entity), ExtractionRun (PROV Activity), Agent.
Link types: Bridge-hasElement, Inspection-ratedBridge, Finding-derivedFrom-Document, WorkOrder-addresses-Finding, Building-hasSystem, School-occupies-Building, Building-reportedAs-BerdoRecord.
Actions (human sign-off, each writes a PROV Activity with a person Agent): ApproveRepair, EscalateCriticalFinding (24-hour/monthly report draft), FileSOI, SelectProjectForFunding, OverrideAIExtraction.

## Honesty rules to enforce in UI
1. Every number shows its provenance class (PUBLIC/DERIVED/SIMULATED).
2. Derived metrics (FCI, BERDO exposure, element health index) display the formula and inputs.
3. Regulation-derived rules cite section numbers; flag those taken from secondary summaries.

## Open questions
- Should the JSON-LD/PROV export be a hackathon deliverable or a README claim? (Time vs signal.)
- BERDO table values and 650.313(q) trigger list should be re-checked against primary text before the demo.
