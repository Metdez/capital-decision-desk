---
title: Mapping hackathon file.column to standard concepts
type: standard
domain: cross
confidence: MEDIUM
sources: [../../../Grokathon-main/data/bridges/DATA_DICTIONARY.md, ../../../Grokathon-main/data/schools/DATA_DICTIONARY.md]
related: [./recommended-alignment.md, ./nbi-snbi.md, ./aashto-mbei-elements.md, ./fhwa-bridge-condition-measures.md, ./massdot-conventions.md, ./astm-e1557-uniformat-ii.md, ./facility-condition-index.md, ./boston-berdo.md, ./energy-star-eui.md, ./ed-fi-ceds-nces.md, ./prov-o.md]
updated: 2026-12-05
---

# Mapping: hackathon columns to standard concepts

Provenance label follows the hackathon file prefix (PUBLIC / DERIVED / SIMULATED). Paths are under `../../../Grokathon-main/data/`. "Verified" = concept confirmed in a cited source; "proposed" = our judgment.

## Bridges

| File.column | Standard concept | Status |
|---|---|---|
| `bridges/DERIVED_bridges.STRUCTURE_NUMBER_008` | NBI Item 8 (SNBI B.AP... structure number); MassDOT BDEPT(6)+BIN(3)+suffix ([massdot-conventions](./massdot-conventions.md)); schema.org `identifier` | verified |
| `DERIVED_bridges.DECK_COND_058 / SUPERSTRUCTURE_COND_059 / SUBSTRUCTURE_COND_060 / CULVERT_COND_062` | SNBI B.C.01 / B.C.02 / B.C.03 / B.C.04, 0-9 or N ([nbi-snbi](./nbi-snbi.md)) | verified |
| `DERIVED_bridges.CHANNEL_COND_061` | SNBI B.C.09 Channel + B.C.10 Channel Protection; not part of Good/Fair/Poor | verified |
| `DERIVED_bridges.BRIDGE_CONDITION` (G/F/P), `LOWEST_RATING` | SNBI B.C.12; FHWA lowest-of-4 rule ([fhwa-bridge-condition-measures](./fhwa-bridge-condition-measures.md)) | verified; dictionary text says 58-62, check channel |
| `DERIVED_bridges.DATE_OF_INSPECT_090`, `INSPECT_FREQ_MONTHS_091` | NBIS 650.311 routine inspection interval; next-due = last + interval ([nbis-23-cfr-650](./nbis-23-cfr-650.md)) | verified concept |
| `DERIVED_bridges.FRACTURE_092A/093A, UNDWATER_092B/093B, SPEC_INSPECT_092C/093C` | SNBI B.IR.01-04 (NSTM, fatigue, underwater, complex feature); special inspections | verified IR items, mapping proposed |
| `DERIVED_bridges.SCOUR_CRITICAL_113` | SNBI B.C.11 Scour Condition; 650.313 scour POA; critical finding if scour condition 2 or less | proposed |
| `DERIVED_bridges.OPEN_CLOSED_POSTED_041`, `POSTING_EVAL_070` | SNBI B.PS.01 load posting status; critical finding trigger = immediate posting/closure | proposed |
| `DERIVED_bridges.INVENTORY_RATING_066`, `OPERATING_RATING_064`, `*_METH_063/065` | SNBI B.LR.05 / B.LR.06 (rating factors, not tons) | verified IDs |
| `DERIVED_bridges.YEAR_BUILT_027`, `YEAR_RECONSTRUCTED_106` | SNBI year built / reconstructed items; ISO 55000 lifecycle age | proposed |
| `DERIVED_bridges.ADT_029`, `PERCENT_ADT_TRUCK_109`, `DETOUR_KILOS_019`, `STRAHNET_HIGHWAY_100` | Consequence/criticality factors for risk-based prioritization (ISO 55000 risk) | proposed |
| `DERIVED_bridges.LAT_016 / LONG_017` | packed DMS; convert to WGS84 for GeoSPARQL `geo:asWKT` / schema.org `geo` | verified format |
| `DERIVED_bridges.HIGHWAY_DISTRICT_002, TOWN, COUNTY_CODE_003, PLACE_CODE_004` | MassDOT district; Census FIPS place/county | proposed |
| `DERIVED_bridges.BRIDGE_IMP_COST_094 / TOTAL_IMP_COST_096 / YEAR_OF_IMP_097`, `WORK_PROPOSED_075A` | Item 75 improvement type, 94-97 estimated costs (legacy; SNBI has B.W.* work items, unverified) | proposed |
| `DERIVED_elements.ELEMENT_NO / ELEMENT_NAME` | AASHTO MBEI element number (NBE/BME/ADE) ([aashto-mbei-elements](./aashto-mbei-elements.md)) | verified |
| `DERIVED_elements.PARENT_ELEMENT_NO` (1000+) | MBEI defect element (1000 corrosion, 1080 delam/spall, 6000 scour ...) | verified |
| `DERIVED_elements.TOTAL_QTY, CS1_GOOD..CS4_SEVERE` | MBEI quantity and condition states CS1-CS4 | verified |
| `DERIVED_rating_history.NBI_YEAR`, rating columns | time series input for GCR transition table (BrM-style deterioration) ([aashtoware-brm-deterioration](./aashtoware-brm-deterioration.md)) | proposed |
| `DERIVED_unit_costs.item_no, item_description, unit, *_unit price` | MassDOT Standard Nomenclature bid item numbers and units ([massdot-conventions](./massdot-conventions.md)) | verified examples |
| `DERIVED_projects.project_id, project_type, district, contract_bid_or_estimate_usd` | MassDOT project (ProjectInfo ID); no external standard | proposed |
| `SIMULATED_work_orders.STRUCTURE_NUMBER_008, BDEPT, WORK_TYPE, CATEGORY, STATUS` | Maintenance work order; Action `ScheduleRepair`; label SIMULATED | proposed |
| `SIMULATED_crews_calendar.CAN_DO/CANNOT_DO/WINTER_RESTRICTION` | Resource constraint object; no standard | n/a |
| `PUBLIC_storm_events.EVENT_TYPE, FLOOD_CAUSE, CZ_FIPS, DAMAGE_PROPERTY` | NOAA Storm Events; hazard for scour/flood risk | proposed |
| PDFs `docs/*_inspection_reports` extracted facts | PROV-O Entity (fact) derived from Entity (PDF) via Activity (extraction) ([prov-o](./prov-o.md)) | proposed |

## Schools

| File.column | Standard concept | Status |
|---|---|---|
| `schools/DERIVED_school_buildings.BUILDING_ID` | BOT/REC `Building`; Ed-Fi has no building (School only) | proposed |
| `DERIVED_school_buildings.DESE_SCHOOL_CODE`, `PUBLIC_schools_directory.SCHID` | DESE org code; Ed-Fi `schoolId` / CEDS School identifier (state); NCES 12-digit ID absent ([ed-fi-ceds-nces](./ed-fi-ceds-nces.md)) | partial |
| `PUBLIC_schools_directory.DIST_CODE, DIST_NAME` | Ed-Fi `LocalEducationAgency` / NCES LEAID (7 digits) | verified concept |
| `PUBLIC_schools_directory.TYPE, TYPE_DESC, GRADES` | schema.org `ElementarySchool`/`MiddleSchool`/`HighSchool`; CEDS grade offered | proposed |
| `DERIVED_school_buildings.LAT, LON` / directory `LAT, LON` | WGS84; GeoSPARQL `geo:hasGeometry`; schema.org `geo` | verified |
| `DERIVED_school_buildings.TOTAL_GSF, SITE_ACRES` | Gross floor area (BERDO, ENERGY STAR); FCI denominator basis | verified concept |
| `DERIVED_school_buildings.YEAR_BUILT, MSBA_YEAR_RENOVATED, ERA` | building age; MSBA system-age eligibility | proposed |
| `DERIVED_school_buildings.OVERALL_BUILDING_CONDITION_2015` etc. (BuildBPS) | 2015 ranked assessment (Good/Moderate/Poor ...), not FCI; keep label | verified source |
| `SIMULATED_building_attributes.FCI_SIM` | Facility Condition Index ([facility-condition-index](./facility-condition-index.md)); must show SIMULATED | verified |
| `SIMULATED_building_systems.SYSTEM, SYSTEM_GROUP` | ASTM E1557 UNIFORMAT II Level 1-2 ([astm-e1557-uniformat-ii](./astm-e1557-uniformat-ii.md)) | proposed, codes unverified |
| `SIMULATED_building_systems.CONDITION_1_TO_5, CONDITION_LABEL` | FCA condition scale (no single standard; map 5 levels to FCI bands only indirectly) | proposed |
| `SIMULATED_building_systems.INSTALL_OR_LAST_REPLACED, EXPECTED_LIFE_YRS` | Remaining useful life = install + life - now (FCA/asset management) | proposed |
| `SIMULATED_building_systems.REPAIR_COST_USD, REPLACEMENT_COST_USD, URGENCY` | FCI numerator/denominator parts; urgency = priority class | proposed |
| `SIMULATED_cost_options.OPTION, COST_*, DURATION_*, MSBA_PATH` | MSBA Core vs Accelerated Repair path ([msba-963-cmr-2](./msba-963-cmr-2.md)) | proposed |
| `DERIVED_msba_project_list.MSBA_ID, Project_Phase, Project_Type, Project_Scope, OPM, Designer, CM_GC` | MSBA project record; 963 CMR 2.00 programs | verified concept |
| `DERIVED_school_buildings.SITE_EUI_KBTU_SF_2023, ENERGY_STAR_SCORE_2023` | ENERGY STAR site EUI and 1-100 score ([energy-star-eui](./energy-star-eui.md)) | verified |
| `DERIVED_school_buildings.GHG_MTCO2E_2023` + `BERDO_GROSS_FLOOR_AREA_SF_2023` | BERDO emissions intensity vs Education standard 3.9 kg/sf/yr (2025-29) ([boston-berdo](./boston-berdo.md)) | verified concept; value from secondary |
| `PUBLIC_berdo_schools_2023.BERDO_ID, Tax_Parcel_ID, Compliance_Status, Largest_Property_Type` | BERDO identifiers and compliance status | verified |
| `PUBLIC_energy_monthly_bps.TotalConsumption, UomName, AccountNumber, FromDate, ToDate` | metered consumption per utility account (Brick `Meter` if adopted); convert units to kBtu | proposed |
| `PUBLIC_enrollment_history.sy, org_code, total_cnt, g*_cnt, li_cnt, el_cnt, swd_cnt` | Ed-Fi/CEDS enrollment by grade and subgroup (aggregate) | proposed |
| `SIMULATED_enrollment_projection.*` | projection; label SIMULATED; capacity = `DESIGN_CAPACITY_SIM` | n/a |
| `PUBLIC_capital_plan_fy27.project_number, facility_id, total_budget, expended` | City capital plan project; `facility_id` is the join to `F25_ID` buildings | proposed |
| `SIMULATED_work_orders.TRADE, PRIORITY, STATUS, LABOR_HOURS` | CMMS work order; no standard needed | n/a |
| `PUBLIC_schools_buildbps_2015-16.SMMA_FA_*`, `Climate_Risk` | BuildBPS 2015 facility assessment checklist; closest standard is UNIFORMAT groups (Roof, Facade, Windows ...) | proposed |

## Cross-cutting (any extracted or derived fact)
| Concept | Standard |
|---|---|
| Source document | Dublin Core terms (`dcterms:source`, `created`, `publisher`) |
| Who/what/when produced a fact, who approved it | PROV-O Entity/Activity/Agent |
| PUBLIC/DERIVED/SIMULATED label | own property `provenanceClass` on PROV Entity |

## Open questions
- SNBI item IDs for improvement cost/work (replacing Items 75, 94-97) not verified.
- Check whether `facility_id` in the capital plan reliably joins to building ids (belongs to the 01-data agents).
