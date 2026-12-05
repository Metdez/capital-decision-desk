---
title: Schools ontology draft (Object types, Link types, Actions)
type: concept
domain: schools
confidence: MEDIUM
sources: [../../../Grokathon-main/data/schools/DATA_DICTIONARY.md, ../../../Grokathon-main/data/schools/SIMULATED_district_context.json, entity-relationship.md]
related: [README.md, entity-relationship.md, owner-questions.md, data-traps.md]
updated: 2026-12-05
---

# Schools ontology draft

Palantir vocabulary: **Object types** (things), **Properties** (columns), **Link types** (joins), **Actions** (human sign-off decisions), plus **derived properties** (computed, never typed in). Every property carries a **provenance label** (PUBLIC / DERIVED / SIMULATED) so the agent can never present a simulated number as real. The draft maps to the data as profiled; it is a proposal, not a verified Foundry schema.

## Object types

| Object type | Primary key | Source files (provenance) | Key properties | Notes |
|---|---|---|---|---|
| **Building** | `buildingId` (`BPS-xxx`) | [DERIVED_school_buildings](derived-school-buildings.md), [BuildBPS](public-schools-buildbps-2015-16.md) (PUBLIC), [attributes](simulated-building-attributes.md) (SIMULATED) | name, address, neighborhood, lat/lon, typology, yearBuilt, renovatedYear, grossSqFt, siteAcres, propertyStatus2015, designCapacity (SIM), useStatus (SIM) | Hub object. 141 rows. Suffix ids (022A/B/C) are legitimate separate buildings |
| **School** | `deseCode` (8-char text) | [enrollment](public-enrollment-history.md), [directory](public-schools-directory.md), master (PUBLIC/DERIVED) | name, type, grades, phone, enrollment (time series), lowIncomePct, ELPct, SWDPct | 105 active (SY2026) + about 72 historical (177 school orgs ever, minus the district row). Not 1:1 with Building: 11 codes span 2-3 buildings |
| **EnrollmentRecord** | (`deseCode`, `schoolYear`) | enrollment (PUBLIC) | grade counts, demographic shares | Time-series object, 4,328 school-years |
| **EnrollmentProjection** | (`deseCode`, `gradeBand`, `year`) | [projection](simulated-enrollment-projection.md) (SIMULATED) | projectedEnrollment, method | Trend extrapolation, labelled as such |
| **BuildingSystem** | (`buildingId`, `system`) | [systems](simulated-building-systems.md) (SIMULATED anchored on PUBLIC 2015) | systemGroup, installYear, expectedLifeYrs, condition 1-5, deficiency, urgency, repairCost, replacementCost, assessedBy, conditionBasis | 2,538. Remaining life and age are derived |
| **ConditionAssessment2015** | `buildingId` | BuildBPS `SMMA_FA_*` (PUBLIC) | per-system action rating (Adequate...Replace), overall ratings, educational adequacy | Real baseline, 2015-16 |
| **WorkOrder** | `workOrderId` | [work orders](simulated-work-orders.md) (SIMULATED) | trade, priority, status, opened, closed, laborHours, materialCost | 18,969; link to building only |
| **CostOption** | (`buildingId`, `option`) | [cost options](simulated-cost-options.md) (SIMULATED) | costLow, costHigh, durationLow/High, msbaPath | 4 alternatives per building; netted by reimbursement in a derived property |
| **EnergyReport** | (`berdoId`/parcel, `year`) | [BERDO 2017-2023](public-berdo-schools-2017-2023.md) (PUBLIC) | siteEui, energyStarScore, gasKbtu, electricKbtu, ghg (normalised to tonnes), reportedAreaSf, complianceStatus | Harmonise 7 schemas |
| **UtilityAccount** and **UtilityInvoice** | `accountNumber`, `invoiceId` | [energy monthly](public-energy-monthly-bps.md) (PUBLIC) | commodity, uom, cost, consumption, periodDays, siteName, streetAddress | 1,259 accounts, 150,912 invoices |
| **CapitalProject** | `projectNumber` | [FY27](public-capital-plan-fy27.md), [FY24-26](capital-plan-history-fy24-fy26.md) (PUBLIC) | title, department, status, totalBudget, expended, subCategory, planYear versions | Deduplicate rows; one project may span many sites |
| **ProjectSite** | `objectId` | capital plan rows (PUBLIC) | location, lat/lon | The row-level grain; link to Building |
| **MsbaProject** | `msbaId` | [MSBA list](derived-msba-project-list.md) (DERIVED) | soiYear, phase, type (Core / Accelerated Repair), scope, procurement, OPM, designer, CM | Embeds school code |
| **StatementOfInterest** | (`buildingId`, `soiYear`) | derived from MSBA list + rules docs; no dataset | status, systems cited, narrative | Object the agent drafts; deadline in context JSON (SIM) |
| **PlanningContext** and **CommitteePriority** | `contextId`, `priorityId` | [district context](simulated-district-context.md) (SIMULATED) | capacity per year, reimbursement assumption, priority text and rank | Drives scoring |
| **Recommendation** (agent output) | `recommendationId` | produced by the app | subject, rationale, evidence refs, score components, status | Every object carries provenance of each cited property |
| **MeetingMinute / FCAReport** (document objects) | file path | [docs](docs/README.md) (SIMULATED) | extracted claims, public comments | Owned by the docs agent; linked by building name |

### Derived properties (computed in the ontology, not stored)

| Property | On | Formula and inputs |
|---|---|---|
| `fci` | Building | sum(repairCost) / sum(replacementCost) over its BuildingSystems (matches `FCI_SIM` within 0.0005) |
| `immediateCost` | Building | sum(repairCost) where urgency = Immediate |
| `criticalSystemCount` | Building | count(condition = 5) |
| `remainingLifeYrs` | BuildingSystem | installYear + expectedLifeYrs - 2026 |
| `utilization` | Building | enrollment (de-duplicated on deseCode) / designCapacity |
| `ageYears` | Building | 2026 - yearBuilt |
| `ghgTonnes2023` | EnergyReport | BERDO 2023 value / 1000 (unit inference, see traps) |
| `eui`, `gasShare` | Building | from BERDO 2023 |
| `ticketsPer1kSf` | Building | work orders / (grossSqFt / 1000) |
| `netCityCost(option)` | CostOption | cost x (1 - reimbursementRate) if eligible else cost |
| `priorityScore` | Building | weighted components for the five committee priorities (weights are a human decision) |

## Link types

| Link | From to To | Cardinality | Data key (verified rate) |
|---|---|---|---|
| `hasAssessment2015` | Building to ConditionAssessment2015 | 1:1 | `BPS-`+SMMA id (141/141) |
| `hasSystem` | Building to BuildingSystem | 1:18 | `BUILDING_ID` (141/141) |
| `hasWorkOrder` | Building to WorkOrder | 1:many | `BUILDING_ID` (141/141) |
| `hasCostOption` | Building to CostOption | 1:4 | `BUILDING_ID` (141/141) |
| `housesSchool` / `occupiedBy` | Building to School | many:many | `DESE_SCHOOL_CODE` (111/141; fix 23 stale and 7 null by human review) |
| `hasEnrollment` | School to EnrollmentRecord | 1:many | `org_code` (exact) |
| `hasProjection` | School to EnrollmentProjection | 1:many | `org_code` (105/105) |
| `hasEnergyReport` | Building to EnergyReport | 1:many | BERDO address 118/141 for 2023; parcel for other years |
| `billedFor` | UtilityAccount to Building | many:1 | street address (113 to 121/141, fuzzy) |
| `fundedBy` / `targets` | CapitalProject to Building | many:many | name or coordinates (41/51 and 34/35 BPS rows; fuzzy, human confirmed) |
| `msbaProjectFor` | MsbaProject to School (and Building) | many:1 | `MSBA_ID[5:12]` (44/46) |
| `supersedes` | CapitalProject(plan year n) to CapitalProject(n-1) | 1:1 | `project_number` (45/42/31) |
| `constrainedBy` | Recommendation to PlanningContext and CommitteePriority | many:1 | by design |
| `citedIn` | Building to MeetingMinute / FCAReport | many:many | name matching (docs agent) |

## Actions (human sign-off)

Every Action is **drafted by the agent, approved by a named human**, stored with who, when, evidence snapshot and the provenance labels (auditability and public-record friendliness are 20% of judging).

| Action | Inputs | Output / side effect | Who signs | Guardrails |
|---|---|---|---|---|
| `PrioritizeBuildingForSOI` | Building, score breakdown, target program (Core or Accelerated Repair), SOI year | creates a StatementOfInterest draft and an ordered priority list | Facilities director or Superintendent, reported to the School Committee | Block if building is Vacant/Closed or already in MSBA pipeline; show simulated vs real evidence; threshold on `immediateCost` and FCI is set by the owner |
| `ApproveWorkOrder` | WorkOrder (open, waiting on parts) | status Assigned and approved budget | Facilities supervisor | Safety-priority tickets auto-escalate; cost cap |
| `PrioritizeWorkOrder` / `BundleWorkOrders` | set of tickets by building/system | one project proposal replacing a ticket stream | Facilities manager | Flag when a repeat-failure pattern suggests replace over repair |
| `ChooseCostOption` | Building, 4 CostOptions, reimbursement assumption | selected option, funding path, schedule | School Committee vote, City Council for borrowing above capacity | Show net city cost and budget fit; require an explicit note if choosing replace for a building with falling projections |
| `ApproveCapitalProject` / `ReschedulePhase` | CapitalProject version | status and year changes | Capital Planning, Mayor, City Council | Diff against prior plan year ([capital-plan-history-fy24-fy26.md](capital-plan-history-fy24-fy26.md)) |
| `FileStatementOfInterest` | approved SOI draft | submission to MSBA | Superintendent and School Committee | Deadline from context; **no auto-submit**; legal review step |
| `ConfirmDataCorrection` | DESE code, address, GHG unit, duplicate-row fix | updates a Building/School property with audit trail | Data steward | Needed to repair the 30 code problems; changes are versioned |
| `AcceptRecommendation` / `RejectRecommendation` | Recommendation | decision log with reason (public-record ready) | Committee member or analyst | Reject reasons feed the next scoring run |
| `PublishExplanation` | Recommendation | plain-language one-pager for families with evidence and uncertainty | Communications lead | Auto-adds "Simulated data" label wherever a SIMULATED property is cited |

## Design rules inferred from the data

1. Two keys, not one: Building and School (11 shared codes).
2. Version CapitalProject by plan year; aggregate on `projectNumber`.
3. Provenance is a property of **every** property value (`source`, `label`, `asOf`).
4. Simulated condition data is a **placeholder for the BPS FCA system**; design the connector (ingest from CMMS and consultant FCAs) so the ontology survives swapping real data in.
5. Normalise units and scales at ingest: GHG kg to tonnes, three FCA rating scales to 1-5, mixed energy units to kBtu.

## Open questions

- Foundry-style ontology tools (Object Explorer, Actions with writeback) versus an open-source stack: see the Palantir and open-source sections of the vault (folders `02-palantir/`, `03-open-source/`, not yet written when this was drafted).
- Which objects are system of record (BPS Facilities vs the City Capital Planning office)?
- Should `School` carry the historical codes (merge lineage) as a separate `SchoolSuccession` object?
