---
title: Unified ontology spanning Schools and Bridges
type: council
domain: cross
confidence: MEDIUM
sources:
  - ../01-data/schools/ontology-draft.md
  - ../01-data/bridges/ontology-draft.md
  - ../01-data/schools/data-traps.md
  - ../01-data/bridges/entity-relationship.md
  - ../01-data/bridges/docs/inspection-rules.md
  - ../01-data/bridges/docs/inspection-extraction-schema.md
  - ../01-data/schools/docs/fca-extraction-schema.md
  - ../01-data/schools/docs/msba-process.md
  - ../04-domain/standards/recommended-alignment.md
  - ../04-domain/standards/prov-o.md
  - ../02-palantir/platform/ontology-core.md
  - ../02-palantir/platform/action-types.md
related:
  - ./architecture-decision.md
  - ./build-plan.md
  - ../01-data/bridges/nbi-code-decoder.md
  - ../04-domain/standards/mapping-to-hackathon-data.md
updated: 2026-12-05
---

# Unified ontology (Schools + Bridges)

Vocabulary per [CONVENTIONS](../CONVENTIONS.md): **Object types**, **Properties**, **Link types**, **Actions**. Provenance on every property is one of `PUBLIC` (real), `DERIVED` (built from public), `SIMULATED` (synthetic). A property can differ from its object: a `SchoolBuilding` row is PUBLIC/DERIVED for address and year built but SIMULATED for design capacity, so provenance lives in the registry **per property** (`property_def.provenance`) and in a `provenance` column per row where one row mixes origins. Simulated values must never be quoted as real conditions.

Implementation shape ([ADR-001](./architecture-decision.md)): Postgres tables in schema `ont`, one registry (`object_type`, `property_def`, `link_type`, `action_type`) as the single source for Pydantic models, API, agent tools and UI badges. Interfaces are realised as an `asset` supertype table plus per-type extension tables, which is the closest cheap analogue of Foundry interfaces ([ontology-core](../02-palantir/platform/ontology-core.md)).

## 1. Design decisions

1. **Shared spine, track-specific leaves.** `Asset` is an interface implemented by `Bridge` and `SchoolBuilding`. Everything operational (`Assessment`, `Finding`, `WorkOrder`, `CostEstimate`, `CapitalProject`, `Document`, `Evidence`, `ActionRun`) attaches to `Asset` or to a `Component` of it, so one agent, one approval queue and one audit trail serve both tracks.
2. **Assessment is the interface for "someone judged condition".** Bridge `Inspection`, school `FcaAssessment` (consultant FCA, simulated 2024-25) and `Assessment2015` (BuildBPS, real) all implement it with the same `ComponentRating` child and the same `Finding` output.
3. **Two keys for schools, never one.** `School` (DESE code) and `SchoolBuilding` (`BPS-xxx`) are separate objects; 11 DESE codes span 2 to 3 buildings ([trap 1, 2](../01-data/schools/data-traps.md)).
4. **Raw is immutable, `ont` is edited only by Actions.** The diff between `raw` and `ont` plus `edit_log` is the edit history (Foundry's overlay idea).
5. **Derived properties are functions**, never typed: `fci`, `is_poor`, `inspection_due`, `priority_score` always return their formula and input ids, so UI and agent can show "how computed".
6. **Evidence is first class.** `Evidence` has two kinds: `span` (document, page, bbox, charspan, quote) and `row` (table, pk, column, value). Every `Finding`, `ExtractedFact` and `ActionRun` cites evidence ids.
7. **Standards used by name**: PROV-O (audit), NBI/SNBI item vocabulary, AASHTO MBEI elements CS1-CS4, NBIS/FHWA G/F/P, UNIFORMAT II L1/L2 and FCI, BERDO/ENERGY STAR, MassDOT BDEPT/BIN, MSBA programs ([recommended-alignment](../04-domain/standards/recommended-alignment.md)). BOT/REC and Ed-Fi class names borrowed, nothing imported.

## 2. Class diagram

```mermaid
classDiagram
  class Asset {
    <<interface>>
    asset_id
    kind
    name
    town
    lat
    lon
    owner
    year_built
    operating_status
    provenance
  }
  class Bridge {
    structure_number_008
    bdept
    bin
    district
    adt_029
    detour_km_019
    lowest_rating
    is_poor
    inspection_due
  }
  class SchoolBuilding {
    building_id
    typology
    gross_sf
    property_status_2015
    design_capacity_sim
    use_status_sim
    fci
  }
  class School {
    dese_code
    name
    grades
    enrollment_sy2026
  }
  class Component {
    component_id
    kind
    group
    nbi_item_or_uniformat
    install_year
    expected_life_yrs
  }
  class BridgeElement {
    element_no
    parent_element_no
    qty
    cs1_cs2_cs3_cs4
  }
  class BuildingSystem {
    system
    system_group
    condition_1_5
    repair_cost
    replacement_cost
  }
  class Assessment {
    <<interface>>
    assessment_id
    kind
    date
    assessor
    provenance
  }
  class Inspection
  class FcaAssessment
  class ComponentRating {
    component_id
    rating_raw
    rating_norm
    scale
  }
  class Finding {
    finding_id
    category
    urgency
    text
    quantity
    unit
    status
  }
  class WorkOrder {
    work_order_id
    work_type
    status
    est_hours
    crew_or_trade
  }
  class Crew
  class CostEstimate {
    low
    high
    basis
    price_year
    unit
  }
  class CapitalProject {
    project_key
    program
    plan_year
    status
    budget
  }
  class MsbaProject
  class StatementOfInterest
  class Document {
    doc_id
    sha256
    family
    pages
  }
  class Evidence {
    evidence_id
    kind
    page
    bbox
    quote
  }
  class ExtractionRun
  class ExternalSignal {
    <<interface>>
    signal_id
    kind
    begin
    end
    geometry
  }
  class WeatherEvent
  class FloodZone
  class EnergyReport
  class ActionRun {
    action_run_id
    action_type
    params
    status
    proposed_by
    decided_by
  }
  class EditLog
  class Actor {
    actor_id
    kind
    role
    model_id
  }
  Asset <|.. Bridge
  Asset <|.. SchoolBuilding
  Asset "1" --> "*" Component : hasComponent
  Component <|-- BridgeElement
  Component <|-- BuildingSystem
  Asset "1" --> "*" Assessment : hasAssessment
  Assessment <|.. Inspection
  Assessment <|.. FcaAssessment
  Assessment "1" --> "*" ComponentRating : rates
  Component "1" --> "*" ComponentRating
  Assessment "1" --> "*" Finding : yields
  Finding "*" --> "*" Evidence : citedBy
  Finding "1" --> "*" WorkOrder : addressedBy
  Asset "1" --> "*" WorkOrder : hasWorkOrder
  Crew "1" --> "*" WorkOrder : assignedTo
  Asset "1" --> "*" CostEstimate : estimatedBy
  Finding "1" --> "*" CostEstimate
  CapitalProject "*" --> "*" Asset : targets
  CapitalProject <|-- MsbaProject
  SchoolBuilding "1" --> "*" StatementOfInterest : drafts
  School "*" --> "*" SchoolBuilding : occupies
  Document "1" --> "*" Evidence : contains
  Document "1" --> "*" Assessment : sourceOf
  ExtractionRun "1" --> "*" Evidence : generated
  ExternalSignal <|.. WeatherEvent
  ExternalSignal <|.. FloodZone
  ExternalSignal <|.. EnergyReport
  ExternalSignal "*" --> "*" Asset : exposes
  ActionRun "*" --> "*" Evidence : cites
  ActionRun "1" --> "*" EditLog : produced
  Actor "1" --> "*" ActionRun : proposesOrDecides
```

## 3. Object types

Data root: `../../Grokathon-main/data/` (links below are written relative to the vault; open the folders `bridges/` and `schools/` there). Row counts from the research agents' profiling.

### 3.1 Asset (interface), Bridge, SchoolBuilding

| Property | Type | Bridge source (file.column) | SchoolBuilding source (file.column) | Prov |
|---|---|---|---|---|
| `asset_id` | text PK | `STRUCTURE_NUMBER_008` | `BUILDING_ID` (`BPS-xxx`) | DERIVED |
| `kind` | enum | `bridge` | `school_building` | DERIVED |
| `name` | text | `FEATURES_DESC_006A` + `FACILITY_CARRIED_007` | `SCHOOL_NAME_BUILDBPS` | PUBLIC |
| `town`, `district` | text | `TOWN`, `HIGHWAY_DISTRICT_002` | `NEIGHBORHOOD` | PUBLIC |
| `lat`, `lon` | numeric | `LAT_016`, `LONG_017` (decode, see traps) | `LAT`, `LON` (force negative lon) | PUBLIC/DERIVED |
| `owner` | text | `OWNER_022`, `MAINTENANCE_021` | City of Boston / BPS | PUBLIC |
| `year_built` | int | `YEAR_BUILT_027` (0 means unknown) | `YEAR_BUILT` (some SIMULATED, flag `YEAR_BUILT_IS_SIMULATED` in `SIMULATED_building_attributes.csv`) | PUBLIC/SIMULATED |
| `operating_status` | enum | `OPEN_CLOSED_POSTED_041` (A, B, D, E, G, K, P, R) | `BUILDING_STATUS_SIM` (Vacant/Closed/In Construction/Active) | PUBLIC / SIMULATED |
| `provenance` | enum | row-level | row-level | n/a |

**Bridge extras** ([DERIVED_bridges.csv](../../Grokathon-main/data/bridges/DERIVED_bridges.csv), 200 rows; statewide [stretch NBI](../../Grokathon-main/data/bridges/stretch/PUBLIC_nbi_massachusetts_full_2025.txt), 5,311 rows, all PUBLIC): `bdept` (chars 1-6 of structure no.), `bin` (7-9), `adt_029`, `percent_trucks_109`, `detour_km_019`, `deck_cond_058`, `superstructure_cond_059`, `substructure_cond_060`, `channel_cond_061`, `culvert_cond_062`, `operating_rating_064`, `inventory_rating_066`, `posting_eval_070`, `scour_critical_113`, `date_of_inspect_090`, `inspect_freq_months_091`, `fracture_critical_092a` (Y24 etc.), `work_proposed_075a`, `bridge_imp_cost_094` ($ thousands), `nhs`, `history_037`.
Derived (functions): `lowest_rating = min(058,059,060,062)` (channel 061 excluded, verified 5,311 of 5,311), `bridge_condition` G(>=7)/F(5-6)/P(<=4), `is_poor`, `inspection_due` (parsed last inspect + `inspect_freq_months_091`; 119 of 200 past due at Dec 2025, snapshot), `rating_trend`, `scour_watch`, `exposure = adt x detour_km`, `percent_poor_elements`, `priority_score` (always with component breakdown).

**SchoolBuilding extras** ([DERIVED_school_buildings.csv](../../Grokathon-main/data/schools/DERIVED_school_buildings.csv), 141 rows; [BuildBPS 2015-16](../../Grokathon-main/data/schools/PUBLIC_schools_buildbps_2015-16.csv); [attributes](../../Grokathon-main/data/schools/SIMULATED_building_attributes.csv)): `typology`, `total_gsf`, `site_acres`, `property_status_2015`, `msba_year_renovated`, `design_capacity_sim`, `fci_sim` (kept only to check the derived `fci`, never as second evidence), `berdo_*_2023`.
Derived: `fci = sum(repair)/sum(replacement)` over systems (matches `FCI_SIM` within 0.0005), `immediate_cost`, `critical_system_count` (real-anchored vs invented reported separately), `utilization = enrollment (deduped) / design_capacity_sim`, `age_years`, `ghg_tonnes_2023`, `tickets_per_1k_sf`, `net_city_cost(option)`, `priority_score`.

**School** ([enrollment](../../Grokathon-main/data/schools/PUBLIC_enrollment_history.csv) `org_code`, [directory](../../Grokathon-main/data/schools/PUBLIC_schools_directory.csv)): PK `dese_code` (8-char text, keep leading zeros), `name`, `type`, `grades`, enrollment time series (`EnrollmentRecord`, 4,328 school-years), projection (`EnrollmentProjection`, SIMULATED).

### 3.2 Component (BridgeElement, BuildingSystem)

| Subtype | PK | Source | Properties | Prov |
|---|---|---|---|---|
| `BridgeComponent` (deck, superstructure, substructure, channel, culvert) | (`asset_id`, `nbi_item`) | 5 rating columns above | `nbi_item` 58-62, `rating`, `rating_label` | PUBLIC/DERIVED |
| `BridgeElement` | (`asset_id`, `element_no`, `parent_element_no`) | [DERIVED_elements.csv](../../Grokathon-main/data/bridges/DERIVED_elements.csv) (1,278 rows, 104 bridges); statewide [elements CSV](../../Grokathon-main/data/bridges/stretch/PUBLIC_elements_massachusetts_full_2025.csv) (24,798) | `element_name`, `total_qty`, `cs1_good`, `cs2_fair`, `cs3_poor`, `cs4_severe`, derived `pct_cs3_cs4` | DERIVED/PUBLIC |
| `BuildingSystem` | (`asset_id`, `system`) | [SIMULATED_building_systems.csv](../../Grokathon-main/data/schools/SIMULATED_building_systems.csv) (2,538 = 141 x 18) | `system` (18), `system_group` (9), `uniformat_l1/l2` (added), `install_or_last_replaced`, `expected_life_yrs`, `condition_1_to_5`, `deficiency`, `urgency`, `repair_cost_usd`, `replacement_cost_usd`, `assessed_by`, `condition_basis` | SIMULATED anchored on PUBLIC 2015 |

Derived: `remaining_life_yrs = install + expected_life - 2026`, `system_present` (2015 "Not Present" is absent, not failed).

### 3.3 Assessment (interface), Inspection, FcaAssessment, ComponentRating

| Property | Source | Prov |
|---|---|---|
| `assessment_id`, `asset_id`, `kind` (`inspection_routine`, `inspection_special`, `inspection_post_flood`, `fca_consultant`, `buildbps_2015`), `date`, `assessor`, `consultant_letter` (A/B/C), `doc_id`, `status` (`extracted`, `needs_review`, `accepted`), `frequency_months` | Extracted JSON per [inspection schema](../01-data/bridges/docs/inspection-extraction-schema.md) and [FCA schema](../01-data/schools/docs/fca-extraction-schema.md); 2015 from `SMMA_FA_*` columns | PUBLIC (9 real bridge reports; 2015 BuildBPS; 2 real Vermont FCAs as format examples), SIMULATED (rest of 61 bridge reports, 30 FCAs) |
| `ComponentRating`: `assessment_id`, `component_id`, `rating_raw`, `rating_norm`, `scale` (`nbi_0_9`, `fca_1_5`, `gfpf_words`, `pct_life`), `sub_item`, `def_code` | same | same |

Keep `rating_raw` and `rating_norm` (DERIVED, reversible). Three FCA consultants use three scales; C reports percent life remaining and must not be forced onto 1-5 without a flag.

### 3.4 Finding

| Property | Notes |
|---|---|
| `finding_id`, `assessment_id`, `component_id`, `asset_id` | Link to component and asset |
| `category` | Bridge: `M`, `S`, `C-S`, `C-H` (Handbook 4.6.4); Schools: Minor/Moderate/Severe/Critical or `condition_1_to_5` |
| `urgency` | Bridge: `P`, `A`, `I`; Schools: `none`, `within_5_years`, `within_2_years`, `immediate` |
| `text`, `quantity`, `unit` (LF, SF, EA), `recommendation_text` | recommendation bullets in simulated PDFs are truncated at about 120 chars: flag `RECOMMENDATION_TRUNCATED` |
| `status` | `needs_review` -> `accepted` or `overridden` (via Action) |
| `extraction_run_id`, `evidence_ids[]` | PROV `wasGeneratedBy`, `wasDerivedFrom` |
| `flags[]` | e.g. `SEVERITY_URGENCY_MISMATCH`, `DEFICIENCY_ON_ABSENT_SYSTEM`, `STRUCTURE_NO_NOT_IN_TABLE` |

Every `Finding` must have at least one `span` evidence with a quote that appears verbatim in the cited block (validator), or status stays `needs_review` and the UI shows "unverified".

### 3.5 WorkOrder and Crew

| Object | PK | Source | Properties | Prov |
|---|---|---|---|---|
| WorkOrder (bridge) | `WORK_ORDER_ID` | [SIMULATED_work_orders.csv](../../Grokathon-main/data/bridges/SIMULATED_work_orders.csv) (3,043; 199 of 200 bridges) | `STRUCTURE_NUMBER_008`, `BDEPT`, `WORK_TYPE` (13), `CATEGORY` (Routine/Repair/Preventive/Emergency), `STATUS` (Closed, Scheduled, Deferred - winter, Open), `DATE_OPENED/CLOSED`, `EST_HOURS`, `ACTUAL_HOURS`, `CREW` | SIMULATED |
| WorkOrder (school) | `WORK_ORDER_ID` | [SIMULATED_work_orders.csv](../../Grokathon-main/data/schools/SIMULATED_work_orders.csv) (18,969) | `BUILDING_ID`, `TRADE`, `PRIORITY`, `DESCRIPTION`, `STATUS`, `DATE_OPENED/CLOSED`, `LABOR_HOURS`, `MATERIAL_COST_USD` | SIMULATED |
| Crew | `CREW` | [SIMULATED_crews_calendar.csv](../../Grokathon-main/data/bridges/SIMULATED_crews_calendar.csv) (7 listed; `D1-BRG3` used but missing) | `DISTRICT`, `CREW_SIZE`, `HOURS_PER_WEEK_AVAILABLE`, `CAN_DO`, `CANNOT_DO`, `WINTER_RESTRICTION`, `BOOKED_THROUGH` | SIMULATED |

Unified in `ont.work_order` with `asset_id` and an optional `finding_id` and `component_id`; track-specific columns live in extension tables. Work orders do **not** validate condition ratings ([trap 15](../01-data/schools/data-traps.md)); never present ticket counts as evidence for a rating.

### 3.6 CostEstimate

| Subject | Source | Properties | Prov |
|---|---|---|---|
| Bridge-level planned cost | `BRIDGE_IMP_COST_094`, `ROADWAY_IMP_COST_095`, `TOTAL_IMP_COST_096` ($ **thousands**, base `YEAR_OF_IMP_097` 2025) | `low = high = value x 1000`, `basis = NBI item 94-96` | PUBLIC |
| Repair unit cost | [DERIVED_unit_costs.csv](../../Grokathon-main/data/bridges/DERIVED_unit_costs.csv) (553 rows): `item_no`, `unit`, `office_estimate_unit`, `low_bid_unit`, `avg_other_bids_unit` | `basis = bid tab`; use office estimate or average, not low bid below about 20% of estimate | DERIVED |
| School system repair/replace | `REPAIR_COST_USD`, `REPLACEMENT_COST_USD` in building systems | `basis = FCA simulated 2025 dollars, excl. escalation, fees, abatement` | SIMULATED |
| School option | [SIMULATED_cost_options.csv](../../Grokathon-main/data/schools/SIMULATED_cost_options.csv) (141 x 4): `OPTION`, `COST_LOW_USD`, `COST_HIGH_USD`, `DURATION_YEARS_LOW/HIGH`, `MSBA_PATH`, `COST_BASIS` | flat $/sf (about $892/sf for Replace low): label as planning range | SIMULATED |

### 3.7 CapitalProject (MsbaProject, StatementOfInterest)

| Object | PK | Source | Properties | Prov |
|---|---|---|---|---|
| CapitalProject | (`program`, `project_key`, `plan_year`) | School: [FY27](../../Grokathon-main/data/schools/PUBLIC_capital_plan_fy27.csv), `capital_plan_history/` FY24-26 (`project_number`); Bridge: [DERIVED_projects.csv](../../Grokathon-main/data/bridges/DERIVED_projects.csv) (61), NBI `WORK_PROPOSED_075A` | `title`, `department`, `status`, `total_budget`, `expended`, `sub_category`, `contract_bid_or_estimate_usd` | PUBLIC/DERIVED |
| ProjectSite | `OBJECTID` | capital plan rows (the row grain; `facility_id`, lat, lon) | link to asset | PUBLIC |
| MsbaProject | `MSBA_ID` | [DERIVED_msba_project_list.csv](../../Grokathon-main/data/schools/DERIVED_msba_project_list.csv) (46) | `Project_Phase`, `Project_Type` (Core / Accelerated Repair), `Project_Scope`, `Procurement_Type`, `OPM`, `Designer`, `CM_GC`; school code = `SUBSTR(MSBA_ID,5,8)` | DERIVED |
| StatementOfInterest | (`asset_id`, `soi_year`) | no dataset; created by the agent | `program`, `statutory_priority`, `systems_cited[]`, `narrative`, `status` (`draft`, `signed`, `submitted`), `evidence_ids[]` | Agent output, human-approved |

### 3.8 Document, Evidence, ExtractionRun

| Object | Source | Properties |
|---|---|---|
| Document | 174 PDFs under `bridges/docs/` and `schools/docs/` (`PUBLIC_*`, `SIMULATED_*`, `SIMULATED_scanned`) | `doc_id`, `path`, `sha256`, `family` (`SIMULATED_DIGITAL`, `SIMULATED_SCANNED`, `PUBLIC_MASSDOT_FORM`, `PUBLIC_CONSULTANT_NARRATIVE`, `FCA_A/B/C`, `MINUTES`), `pages`, `text_layer` (bool), `provenance`, Dublin Core names (`title`, `date`, `creator`) |
| Evidence | produced by Docling and by row citations | `evidence_id`, `kind` (`span`, `row`), `doc_id`, `page`, `block_id`, `bbox`, `charspan`, `quote`, or `table`, `pk`, `column`, `value`; `ocr_confidence` |
| ExtractionRun | per document | `model_id` (for example `xai:grok-4.7`), `framework_version`, `prompt_hash`, `schema_version`, `started_at`, `flags` (PROV Activity) |

### 3.9 ExternalSignal (WeatherEvent, FloodZone, EnergyReport)

| Subtype | Source | Properties | Link rule | Prov |
|---|---|---|---|---|
| WeatherEvent | [PUBLIC_storm_events.csv](../../Grokathon-main/data/bridges/PUBLIC_storm_events.csv) (6,992 NWS rows) | `EVENT_ID`, `EVENT_TYPE`, `BEGIN/END_DATE_TIME`, `CZ_TYPE`, `CZ_FIPS`, `FLOOD_CAUSE`, damage (parse "10.00K"), lat/lon (county rows only) | `exposed-to`: county via `CZ_FIPS = COUNTY_CODE_003` where `CZ_TYPE='C'` (1,351 events) and optional distance <= 5 km (620); `SOURCE` is NWS report source, **not** provenance | PUBLIC |
| FloodZone | FEMA NFHL, Boston Climate Ready (see [external data](../04-domain/external-data/README.md)); not in the hackathon files | polygon, zone code | spatial intersect (3-month, PostGIS) | PUBLIC |
| EnergyReport | [BERDO 2017-2023](../../Grokathon-main/data/schools/energy_berdo/) and [monthly utility](../../Grokathon-main/data/schools/PUBLIC_energy_monthly_bps.csv) | `site_eui`, `energy_star_score`, `ghg` (kg or tonnes, see traps), fuel kBtu | address crosswalk 118/141 (2023); utilities 113 to 121 of 141 fuzzy | PUBLIC |

### 3.10 Decision / Action layer: ActionRun, EditLog, Actor, Role

| Object | Properties |
|---|---|
| `ActionRun` | `action_run_id`, `action_type`, `params` (JSON), `status` (`proposed`, `approved`, `rejected`, `applied`, `failed`), `proposed_by`, `proposed_on_behalf_of`, `proposed_at`, `rationale`, `evidence_ids[]`, `rule_results[]` (id, pass/fail, citation), `decided_by`, `decided_at`, `decision_note`, `applied_at`, `extraction_run_id` |
| `EditLog` | append-only: `at`, `actor`, `action_run_id`, `table_name`, `pk`, `op`, `old_row`, `new_row`, `prev_hash`, `hash` (3-month) |
| `Actor` | `actor_id`, `kind` (`person`, `software`), `display_name`, `role`, for software `model_id`, `framework_version`, `prompt_hash` |
| `Role` | `bridge_inspector`, `team_leader`, `district_bridge_engineer` (DBIE/DBE), `abie_reviewer`, `facilities_director`, `capital_planner`, `data_steward`, `superintendent`, `agent` (propose only) |

## 4. Link types (join keys and verified match rates)

| Link | From -> To | Card. | Join key | Rate / notes |
|---|---|---|---|---|
| `hasComponent` | Asset -> Component | 1:N | `STRUCTURE_NUMBER_008` / `BUILDING_ID` | schools 141/141; elements 104 bridges only |
| `hasRating` (history) | Bridge -> RatingObservation | 1:N | `CURRENT_STRUCTURE_NUMBER_008` | 4,814/4,814 |
| `hasAssessment` | Asset -> Assessment | 1:N | structure no. (normalised) / `BPS-`+SMMA id | 2015: 141/141; PDFs via BDEPT+BIN |
| `rates` | Assessment -> ComponentRating -> Component | 1:N | assessment id + component key | by extraction |
| `yields` | Assessment -> Finding | 1:N | assessment id | by extraction |
| `addressedBy` | Finding -> WorkOrder | 1:N | `finding_id` (set by Action) | none in data: curated |
| `hasWorkOrder` | Asset -> WorkOrder | 1:N | structure no. / `BUILDING_ID` | bridges 3,043/3,043 (199 bridges); schools 141/141 |
| `assignedTo` | WorkOrder -> Crew | N:1 | `CREW` | 2,916/3,043 (127 orphan: `D1-BRG3`) |
| `inCounty` | Bridge -> County | N:1 | `COUNTY_CODE_003` | 200/200 |
| `exposedTo` | Asset -> ExternalSignal | N:N computed | county FIPS or <= 5 km; school flood: spatial | 1,351 / 620 events |
| `housesSchool` | SchoolBuilding <-> School | N:N | `DESE_SCHOOL_CODE` | 111/141; 34 problem codes need `SchoolCrosswalk` (human-confirmed) |
| `hasEnrollment` / `hasProjection` | School -> record | 1:N | `org_code` | exact; 105/105 |
| `hasEnergyReport` | SchoolBuilding -> EnergyReport | 1:N | BERDO address (2023) or parcel | 118/141 |
| `billedFor` | UtilityAccount -> SchoolBuilding | N:1 | street address | 113 to 121/141 (fuzzy; human confirm) |
| `fundedBy` / `targets` | CapitalProject <-> Asset | N:N | name or lat/lon; `facility_id`; bridges: BDEPT parsed from text | schools 41/51, 34/35 (fuzzy); **bridges 0/26 in the 200** |
| `msbaProjectFor` | MsbaProject -> School/Building | N:1 | `SUBSTR(MSBA_ID,5,8)` = DESE code | 44/46 |
| `supersedes` | CapitalProject(n) -> CapitalProject(n-1) | 1:1 | `project_number` | 45/42/31 |
| `pricedBy` | RepairType -> CostCatalogItem | N:N | hand mapping | no key in data: curated |
| `citedBy` | Finding/ActionRun/ExtractedFact -> Evidence | N:N | `evidence_id` | by design |
| `derivedFrom` | Evidence -> Document | N:1 | `doc_id` | by design |
| `hasEdit` | ActionRun -> EditLog | 1:N | `action_run_id` | by trigger |

## 5. Data traps to handle at ingestion

Fix in `load.py` (and later dbt), never in the prompt. Each has a test in `tests/test_traps.py`. Source details: [schools traps](../01-data/schools/data-traps.md), [bridge decoder](../01-data/bridges/nbi-code-decoder.md), [inspection rules](../01-data/bridges/docs/inspection-rules.md), [bridges README](../01-data/bridges/README.md).

### 5.1 Both tracks

| # | Trap | Fix |
|---|---|---|
| X1 | **Simulated rows use real names and ids** | `provenance` column on every row and registry label per property; UI badge; agent answer contract refuses to quote SIMULATED as real |
| X2 | **SQLite DBs are all TEXT, no keys, no indexes** | Do not use as source of truth; load CSV/SQLite through DuckDB with explicit casts and PKs |
| X3 | **`wc -l` counts mislead** (embedded newlines) | Always CSV parser |
| X4 | **Duplicate/mangled headers** (two `LAT`/`LON`, trailing spaces, `$` strings) | Rename at read time |
| X5 | **Non-UTF-8 BuildBPS file** (byte 0xCA) | `encoding='latin-1'` |
| X6 | **Docs disagree with data on counts** (145 vs 141 BuildBPS rows) | Trust measured counts |

### 5.2 Schools

| # | Trap | Fix |
|---|---|---|
| S1 | DESE code crosswalk wrong for 30 of 141 buildings (7 null, 23 stale incl. 4 nine-digit) | `SchoolCrosswalk` table seeded from trap list; `ConfirmDataCorrection` Action; show unlinked state |
| S2 | Enrollment double counts (47,703 over buildings vs 41,711 distinct vs 44,416 district) | Dedupe on `DESE_SCHOOL_CODE`; allocate by rule |
| S3 | Capital plan budget repeated per location ($659.9M rows vs $579.2M projects; FY24 $2.7B) | Group by `project_number`; `CapitalProject` != `ProjectSite` |
| S4 | GHG unit: 2023 is kg-like, 1,000x jump | Divide 2023 by 1,000 (inferred; flag DERIVED) |
| S5 | Cooling, Controls, Elevator are invented in all 141 buildings; 167 of 251 Critical ratings simulated | Report real-anchored and invented systems separately; `condition_basis` property |
| S6 | "Not Present" 2015 becomes Poor/Critical (122 rows, 85 sprinklers) | `system_present=false` distinct from failed |
| S7 | Vacant (9 sim), Closed (5), In Construction (3) buildings carry full costs and tickets | Status filter; `PrioritizeBuildingForSOI` blocks; human confirm |
| S8 | Longitude sign (`BPS-022C` +71.07) | Force negative |
| S9 | `FCI_SIM` is derived from systems, not independent | Derived property only |
| S10 | Work orders do not track condition | Separate evidence, no claimed correlation |
| S11 | Cost options flat $/sf | Label "planning range"; add escalation and site factors later |
| S12 | MSBA list names scrambled | Join on `MSBA_ID` |
| S13 | FY24 capital file half-empty main columns | Coalesce `Department`/`Department1`, `Project_Number`, `Project_Name`/`Budget_Every` |
| S14 | BERDO 2022 is a shell (EUI 0 in 97 of 211); 2017-2018 corrupt maxima | Trend on 2019-2021 and 2023 only |
| S15 | Utility invoices have no building key, mixed units (therms, Mlbs, MMBTU, kWh, CF, CCF), 102 negative costs, 281 negative periods, 7,003 `Unknown` site | Address crosswalk, unit table to kBtu, exclude credits |
| S16 | Fuel oil and steam columns empty in master | Use BERDO 2023 `Fuel_Oil_2_Usage__kBtu_` |
| S17 | Three FCA scales (1-5, words, percent life) | Store raw and normalised; do not force C to 1-5 |

### 5.3 Bridges

| # | Trap | Fix |
|---|---|---|
| B1 | **Structure number formats differ**: CSV `B160614RMDOTNBI`, public reports `A13025-0FJ-MUN-NBI`; statewide key not unique (`N100108PDDOTNBI` twice) | Strip hyphens, uppercase; statewide key = structure no. + lat/long; dedupe check |
| B2 | **`DATE_OF_INSPECT_090` is MMYY with leading zero dropped** (`125` = Jan 2025; 154 of 200 are 3 digits); `DATE_*_093` keeps zeros (`0125`) | `m = v // 100`, `y = 2000 + v % 100`; pad to 4 first |
| B3 | **`BRIDGE_IMP_COST_094/095/096` are $ thousands** (150150 = about $150M) | Multiply by 1,000 at ingest; store unit |
| B4 | **Element PK**: (`STRUCTURE_NUMBER_008`, `ELEMENT_NO`) not unique; 70 groups repeat (element 515 under many parents) | PK is (structure, element, parent) |
| B5 | **Operating rating 99.9** = cap/not rated (17 bridges); ADT 0 on 5; future ADT 0 on 26 | Null them with a flag |
| B6 | **Coordinates are DDMMSSss / DDDMMSSss, not decimal** (`42232420` = 42.3901 N); longitudes are west but stored positive | Decode per [decoder](../01-data/bridges/nbi-code-decoder.md), negate longitude; verify on map (all 200 fall at 42.05-42.72 N, 70.99-73.39 W) |
| B7 | **Item 41 vs Item 70 can legitimately disagree**; report text can say "posting required" while Item 41 = `A` (B-16-081) | Surface conflict as a flag, not an auto-fix |
| B8 | **Unbalanced bids**: "$1 per unit" low bids on uncertain items | Ignore `low_bid_unit` below about 20% of estimate |
| B9 | **Storm `SOURCE` column is NWS reporter, not provenance**; damage strings "10.00K" | Parse; set provenance PUBLIC for all 6,992 |
| B10 | **Crew `D1-BRG3` has work orders but no calendar row** (127 orphan orders) | Keep orphan, flag; do not drop |
| B11 | **Winter rule violated in simulated data** (31 in-house deck-joint orders closed Dec-Mar vs no joint work Dec 1 - Mar 31) | Surface as data-quality flag; `ScheduleCrew` enforces the rule going forward |
| B12 | **Subset is biased**: 19.5% Poor in the 200 vs 9.4% statewide (501 of 5,311); 0 scour-critical vs 121 statewide | Never extrapolate from the 200; label sample |
| B13 | **Project link**: `covered-by` Project <-> Bridge matches 0 of 26 in the 200 | Curated link only; do not fuzzy-match silently |
| B14 | **Simulated inspection PDFs**: no text layer in scanned family; recommendations truncated about 120 chars; "Reviewed: ___" blank in 61 of 61; photo images absent; severity/urgency mismatches in 3 (R3) | OCR route, flags, never auto-fill signatures |
| B15 | **Item-43A material codes and 1995 guide edge codes are from an old guide** (MEDIUM confidence) | Show "decoded, unverified" for rarely used codes |
| B16 | **Inspection frequency vs rating (R8) is not in the supplied rules**; observed only | Warn, do not fail |

## 6. Action types

Every Action: `propose` (agent or human) -> validate (checks below, cited) -> `decide` (a human with the approver role; proposer != approver) -> re-validate at apply time -> apply in one transaction -> `edit_log` rows tagged with the run -> PROV record. The **agent role may only `propose`**. No Action auto-submits to an external body (MSBA, FHWA); they produce drafts.

Rule ids R1-R15 are from [inspection rules](../01-data/bridges/docs/inspection-rules.md) (Handbook sections as printed). MSBA references are to 963 CMR 2.00 and the SOI guide ([msba-process](../01-data/schools/docs/msba-process.md)). Regulation items taken from secondary summaries are marked (verify).

### 6.1 Bridges track

| Action | Parameters | Validation rules (check -> failure message) | Who signs off | Writes |
|---|---|---|---|---|
| **AcceptInspection** (also AcceptExtraction) | `assessment_id`, `overrides{field: value, reason}` | Required fields present; ratings within 0-9/N; element qty sums to total (R12); R3 severity<->urgency consistent (`C-S`/`C-H` imply `I`; `I` only on those); structure no. resolves to a Bridge; if `SYNTHETIC` watermark, provenance forced SIMULATED; every finding has a validated quote | Reviewer role: DBIE/ADBIE for rating >=6, **ABIE for any of Items 58-60, 62 <= 4**; DBIE personal tier for <= 5 (R10) | Assessment -> `accepted`; proposes rating updates; flags; never fills the review signature field (4-21) |
| **EscalateCriticalFinding** | `finding_id`, `owner_type` (state/municipal) | Finding is `C-S`/`C-H` or rating <= 2 or scour <= 2 (R4, R13); evidence cites a span; owner known (`OWNER_022`) | Team Leader then DBIE (4-7, 4-17) | Creates Critical Deficiency log draft (Attachment 4-13, or municipal cover letter 4-14 signed by District Highway Director), notification task list (DBIE -> DBE/Area Eng -> BIE -> State Bridge Eng and FHWA), 1-month follow-up task (4-18); 24-hour NHS notice if NHS (verify) |
| **ApproveRepairPriority** | `bridge_id`, `recommendation` (repair type, element, urgency), `cost_estimate_id`, `evidence_ids` | >= 1 non-SIMULATED evidence (rating, element or real report); `is_poor` or `percent_cs3_cs4` above owner threshold or a finding; no conflicting open `CapitalProject`; score breakdown attached | District bridge engineer or bridge maintenance engineer | Priority tier on Bridge, Recommendation status `approved` |
| **CreateWorkOrder** | `finding_id`, `work_type`, `est_hours`, `crew?` | Work type in the 13-type list; asset exists; if `status` Closed bridge, emergency only; duplicate open WO for same finding blocked | District maintenance supervisor | New WorkOrder, link `addressedBy` |
| **ScheduleCrew** | `work_order_id`, `crew`, `date` | Crew exists; `work_type in CAN_DO` and not in `CANNOT_DO`; **winter rule: no deck concrete or joint work Dec 1 - Mar 31 for in-house crews**; hours <= `HOURS_PER_WEEK_AVAILABLE`; date <= `BOOKED_THROUGH` else flagged overbooked | District maintenance supervisor | WorkOrder `Scheduled` |
| **PostLoadLimit** | `bridge_id`, `proposed_limit`, `finding_id`, `load_rating_basis` | Operating rating below legal load or inspection finding; Item 41 = `P` implies Item 70 <= 4 consistency (B7); engineer of record identified | Owner's engineer of record (state or town; town-owned bridges are signed by the town) | Bridge status `P` (draft), posting notice draft, `POSTING_EVAL_070` update request (NBI submitted separately) |
| **CloseBridge** | `bridge_id`, `finding_id`, `detour_km`, `notification_list` | Critical finding (rating <= 2, scour code <= 2, or inspector recommends); `DETOUR_KILOS_019` known; notification list present | Owner's chief engineer, with documented critical finding | Status `K` (draft), emergency work order (shoring), notification drafts |
| **RequestScourReevaluation** | `bridge_id`, `reason` (post-flood, channel change, scour repair) | Linked `WeatherEvent` or finding exists (R13) | TL via DBIE, ABIE, Bridge Engineer | Task; Item 113 re-eval request |
| **SetInspectionFrequency** / **WaiveInspectionFrequency** | `bridge_id`, `months` / `waiver{reason}` | `months` not above designated Item 91; poor-rated bridge interval cap (verify: NBIS 650.311 caps poor at 24 mo, fair 48 mo per [alignment note](../04-domain/standards/recommended-alignment.md)); R7 interval check | District (frequency), Boston (waiver, 9-50) | Item 91 draft |

### 6.2 Schools track

| Action | Parameters | Validation rules | Who signs off | Writes |
|---|---|---|---|---|
| **PrioritizeBuildingForSOI** | `building_id`, `program` (Core / Accelerated Repair), `soi_year`, `systems[]`, `score_breakdown` | **Block** if building Vacant/Closed or already in the MSBA pipeline (S7); one SOI per school per year, covering one school; ARP allows **Statutory Priority 5 only**; ARP scope (since the 2025 opening): roofs, windows/doors, heat-pump conversions (boilers last invited 2022); Priority 1 needs an independent engineering report from a source not controlled by the district plus a written imminence opinion with photos; show real versus simulated evidence; district can fund within 2 years | Facilities director or Superintendent, reported to School Committee | StatementOfInterest `draft` and ordered priority list |
| **FileStatementOfInterest** | `soi_id` | SOI is `draft` and complete; local vote PDF attached and 3 e-signatures captured by humans; deadline from `SIMULATED_district_context.json` (SIMULATED) with real filing-period deadline noted (verify); **no auto-submit**, legal review step | Superintendent and School Committee | `signed` only; submission happens in MSBA's system by a human |
| **ChooseCostOption** | `building_id`, `option`, `reimbursement_assumption` | 4 options exist; note required if choosing Replace for a building with falling projections; net city cost = cost x (1 - rate) if eligible; budget fit shown | School Committee vote; City Council for borrowing above capacity | Selected option, funding path |
| **ApproveCapitalProject** / **ReschedulePhase** | `project_key`, `plan_year`, `changes` | Diff vs prior plan year shown ([capital history](../01-data/schools/capital-plan-history-fy24-fy26.md)); aggregated on `project_number`, not by site | Capital Planning, Mayor, City Council | New `CapitalProject` version |
| **ApproveWorkOrder** / **BundleWorkOrders** | `work_order_ids[]`, `budget` | Safety-priority auto-escalates; cost cap (owner-set); repeat-failure pattern flags "replace over repair" | Facilities supervisor / manager | WorkOrder status, project proposal |
| **AcceptRecommendation** / **RejectRecommendation** | `recommendation_id`, `reason` | Rejection reason required | Committee member or analyst | Decision log; feeds next scoring run |
| **PublishExplanation** | `recommendation_id` | Auto-adds "Simulated data" label wherever a SIMULATED property is cited | Communications lead | Family-facing one-pager |

### 6.3 Shared

| Action | Parameters | Validation rules | Who signs off | Writes |
|---|---|---|---|---|
| **OverrideAIExtraction** | `finding_id` or `assessment_id`, `new_value`, `reason` | Reason mandatory; original value and evidence retained | Reviewer (as AcceptInspection) / Facilities | Finding `overridden`, edit_log |
| **ConfirmDataCorrection** | `object`, `field`, `new_value`, `evidence` | One of: DESE crosswalk, address, GHG unit, duplicate capital row, structure-number merge; versioned | Data steward | Updates `ont`, `SchoolCrosswalk`; leaves `raw` untouched |
| **LinkEvidence** | `object`, `evidence_id` | Evidence quote validates against block | Any editor role | Citation link |

**Hackathon cut (4 Actions):** `AcceptInspection`, `CreateWorkOrder` (from a finding; add `ApproveRepairPriority` if time), `PrioritizeBuildingForSOI`, `ConfirmDataCorrection`. Everything else is registry rows without implementations.

## 7. Provenance (PROV-O) cross-reference

Mapping of Entity/Activity/Agent to tables is in [ADR-001 §5](./architecture-decision.md#prov-o-mapping-what-audit-means-in-tables). Rule: every row in `ont` that came from a document has a `Finding`/`Assessment` -> `Evidence` -> `Document` chain; every row changed after load has an `EditLog` -> `ActionRun` -> `Actor` chain.

## Open questions

- Is `Inspection` one object or two (report vs finding)? This model keeps both (`Assessment` and `Finding`) because findings with recommended actions are the useful row for an agent.
- Should `School` carry historical codes as a `SchoolSuccession` object (11 shared codes, 23 stale codes)?
- Who holds authority to post a load limit on a town-owned bridge (town or MassDOT)? Owner mix is 133 state, 33 town, 14 city, 18 other state.
- Should `RepairRecommendation` and `Recommendation` be Objects or only `ActionRun` payloads? This draft makes them proposals (`ActionRun`) plus a derived view, to avoid a second approval mechanism.
- NBIS 650.311/.313 interval caps and the 24-hour NHS notice come from secondary summaries; re-check the primary text before shipping them as rules.
- Which statutory priorities and eligible system ages apply in the current MSBA filing period (not located)?
- How to model `Document` versions (prior-report series in `SIMULATED_inspection_reports_prior`) for change detection: [change-detection](../01-data/bridges/docs/change-detection.md) suggests an `Assessment` successor link; not yet in the diagram.
