---
title: Meeting-minutes extraction schema (JSON) for an LLM pipeline
type: concept
domain: schools
confidence: MEDIUM
sources:
  - ../../../../Grokathon-main/data/schools/docs/SIMULATED_meeting_minutes/
  - ../../../../Grokathon-main/data/schools/DERIVED_school_buildings.csv
related:
  - ./meeting-minutes-simulated.md
  - ./fca-extraction-schema.md
  - ./msba-process.md
  - ../README.md
updated: 2026-12-05
---

# Minutes extraction schema

Built from the 12 simulated minutes (all read). The documents are tiny and templated, so extraction is easy; the hard parts are **entity resolution** (names to `building_id`), **deduplication** of repeated staff paragraphs, and keeping **claims separate from facts**. Output Object types: `Meeting`, `Vote`, `Concern` (public comment), `StaffReportItem`, `ActionRequest`, `BuildingMention`. Link types: `Concern -> Building` (mentions), `ActionRequest -> Building`, `Meeting -> Concern`.

## Design rules
1. **A concern is a claim, not a condition.** Parents saying "the boiler must be broken again" is a `Concern` with `claim_type = "reported_by_public"`; it must never be written into a building's condition rating. Cross-check against FCA/work orders and emit `corroboration[]` (see [fca-reports-simulated.md](./fca-reports-simulated.md)).
2. **Resolve buildings with a confidence and the evidence used.** Address match = high; school name with unique match = medium; ambiguous name (e.g. "Quincy, Josiah", "Community Academy") = `needs_review` with all candidates listed.
3. **Deduplicate recurring text.** The same staff sentence appears in several meetings. Hash `(normalized_text)`; keep `first_seen`, `last_seen`, `occurrences`. Do not count three TechBoston boiler outages from three copies.
4. **Unnamed buildings stay unnamed.** Accessibility entrance, 85F classrooms, play yard and bottle fillers name no school; `building_id = null`, `scope = "unspecified"`.
5. **Preserve verbatim quotes** (in `quote`) for audit.

## JSON Schema (abbreviated)
```json
{
  "title": "Meeting",
  "type": "object",
  "required": ["meeting_id", "date", "body", "provenance", "source_file"],
  "properties": {
    "meeting_id": {"type": "string", "description": "facilities_subcommittee_YYYY-MM-DD"},
    "date": {"type": "string", "format": "date"},
    "body": {"const": "Boston School Committee: Facilities and Capital Planning Subcommittee"},
    "provenance": {"const": "SIMULATED"},
    "source_file": {"type": "string"},
    "location": {"type": "string"},
    "start_time": {"type": "string"}, "adjourn_time": {"type": "string"},
    "members_present": {"type": "integer"}, "quorum_confirmed": {"type": "boolean"},
    "staff_report_items": {"type": "array", "items": {"$ref": "#/$defs/StaffReportItem"}},
    "public_comments": {"type": "array", "items": {"$ref": "#/$defs/Concern"}},
    "votes": {"type": "array", "items": {"$ref": "#/$defs/Vote"}},
    "no_votes_taken": {"type": "boolean"}
  },
  "$defs": {
    "BuildingMention": {"type": "object", "properties": {
      "surface_text": {"type": "string", "description": "as written, e.g. 'TechBoston Academy (9 Peacevale Rd Dorchester, MA 02124)'"},
      "building_id": {"type": ["string", "null"], "pattern": "^BPS-\\d{3}[A-Z]?$"},
      "match_basis": {"enum": ["address", "unique_name", "ambiguous", "none"]},
      "candidates": {"type": "array", "items": {"type": "string"}},
      "confidence": {"enum": ["high", "medium", "low"]}}},
    "StaffReportItem": {"type": "object", "properties": {
      "topic": {"enum": ["boiler_outage", "capacity_utilization", "roof_leak", "work_orders_budget_summary", "other"]},
      "text": {"type": "string"},
      "buildings": {"type": "array", "items": {"$ref": "#/$defs/BuildingMention"}},
      "system": {"type": ["string", "null"], "description": "one of the 18 FCA system names when applicable"},
      "event": {"type": ["object", "null"], "properties": {"description": {"type": "string"}, "days_affected": {"type": ["integer", "null"]}, "recurrence": {"type": ["string", "null"], "description": "e.g. 'third winter'"}}},
      "utilization_claim": {"enum": ["over_capacity", "under_half_full", null]},
      "occurrence": {"type": "object", "properties": {"first_seen": {"type": "string", "format": "date"}, "last_seen": {"type": "string", "format": "date"}, "count": {"type": "integer"}}},
      "action_request": {"$ref": "#/$defs/ActionRequest"}}},
    "Concern": {"type": "object", "properties": {
      "speaker_role": {"enum": ["parent", "teacher", "student", "resident", "other"]},
      "multiplicity": {"enum": ["one", "several"], "description": "'Several parents' vs 'A parent'"},
      "category": {"enum": ["heating_boiler", "cooling_heat", "accessibility", "water_fixtures", "play_yard_site", "data_transparency", "other"]},
      "text": {"type": "string"}, "quote": {"type": ["string", "null"]},
      "buildings": {"type": "array", "items": {"$ref": "#/$defs/BuildingMention"}},
      "ask": {"type": ["string", "null"], "description": "e.g. 'replace before next winter'"},
      "claim_type": {"const": "reported_by_public"},
      "occurrence": {"type": "object"}}},
    "ActionRequest": {"type": "object", "properties": {
      "requested_by": {"enum": ["staff", "public", "committee"]},
      "request": {"type": "string", "description": "e.g. consider TechBoston boiler for next MSBA Accelerated Repair application"},
      "target_program": {"enum": ["MSBA_ARP", "MSBA_Core", "City_capital_plan", "operating_maintenance", "unspecified"]},
      "status_in_minutes": {"enum": ["asked", "voted", "deferred", "no_record"]}}},
    "Vote": {"type": "object", "properties": {
      "motion": {"type": "string", "description": "only text available: 'accept the facilities update'"},
      "result": {"enum": ["passed", "failed"]}, "ayes": {"type": "integer"}, "nays": {"type": "integer"}, "abstain": {"type": "integer"},
      "substantive": {"type": "boolean", "description": "false for 'accept the update'; true only if funding/filing/approval"}}}
  }
}
```

## Expected output on the 12 pack documents (sanity targets)
- 12 `Meeting` records; 6 with one `Vote` (3-0, "accept the facilities update", `substantive: false`); 6 with `no_votes_taken: true`.
- 0 substantive votes; 1 `ActionRequest` (2026-02-11, TechBoston boiler to MSBA Accelerated Repair, `status_in_minutes: asked`).
- Building mentions resolving to 5 IDs: BPS-124, BPS-123, BPS-101, BPS-058, BPS-049. BPS-123 vs BPS-126/025 and BPS-058 vs BPS-008A are the entity-resolution tests.
- Concern categories (distinct, with meeting counts): water fixtures 6, heating (Quincy) 5, accessibility entrance 5, heat/cooling 5, data transparency 5, play yard 3.
- Deduped staff items: TechBoston boiler (3 copies -> 1 event with `count: 3`), capacity statements (4 copies -> 1), BLA roof (2 copies -> 1), work-order/budget summary (12 copies -> 1 boilerplate; no figures to extract).

## Cross-links to other data (Link types)
`Concern(heating, BPS-123)` corroborated by `SIMULATED_work_orders.csv` boiler-lockout rows (30 for BPS-123) and contradicted in part by FCA rating of the boiler (2, Good) while distribution is rated 4. `StaffReportItem(utilization_claim)` verified by `SIMULATED_building_attributes.csv` (BPS-101 1518 vs 1158; BPS-058 39 vs 84). `ActionRequest(MSBA_ARP)` checked against program rules in [msba-process.md](./msba-process.md): boilers are not in the 2025/2026 ARP scope.

## Human sign-off
Anything that creates or changes an Action (file an SOI, add to capital plan) must be a draft for a human; minutes only supply evidence, and they contain no votes authorizing any such action.

## Open questions
- Should "Several parents" count as 1 or N complaints for severity scoring? The minutes do not give counts.
- Real minutes would have speaker names, motions and roll calls; the synthetic ones do not. The schema has room (`ayes`, `nays`) but they are always 3-0 here.
- Is a recurring concern that never gets an answer in 22 months (condition data) itself an escalation signal? A product decision, not a data fact.
