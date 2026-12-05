---
title: FCA extraction schema (JSON) for an LLM pipeline
type: concept
domain: schools
confidence: MEDIUM
sources:
  - ../../../../Grokathon-main/data/schools/docs/SIMULATED_fca_reports/
  - ../../../../Grokathon-main/data/schools/docs/PUBLIC_other_fca_examples/
  - ../../../../Grokathon-main/data/schools/SIMULATED_building_systems.csv
related:
  - ./fca-reports-simulated.md
  - ./fca-public-vermont-examples.md
  - ./minutes-extraction-schema.md
  - ./msba-process.md
  - ../README.md
updated: 2026-12-05
---

# FCA extraction schema

Goal: turn one FCA PDF into **Object types** `FcaReport` and `SystemAssessment` (and, for real reports, `Component`) that link to `Building` by `building_id`, ready to load as an ontology. The schema is built from what the 30 simulated PDFs actually contain (3 formats: A, B, C) and widened with what the 2 real Vermont reports contain. Fields marked `null-ok` are empty for the simulated reports. **Every extracted value keeps `provenance` (`SIMULATED` or `PUBLIC`) so simulated ratings are never shown as real.**

## Design rules
1. **Keep source values and a normalized value.** Consultant formats differ (see table below), so store `rating_raw` and a derived `condition_1_to_5`. The normalization must be reversible and flagged as `DERIVED`.
2. **Extract, do not compute, then validate.** Store `age_yrs`, `service_life_yrs` and `life_remaining_pct` as printed. Validate with `(life - age) / life`; mismatch is a signal, not an error (consultant C applies a condition haircut; see [fca-reports-simulated.md](./fca-reports-simulated.md)).
3. **Block, do not guess, on "Not present".** `install_year = null`, `present = false`; deficiency text on a not-present system is kept but flagged `deficiency_on_absent_system: true` (seen in BPS-123, BPS-106).
4. **Evidence required.** Every row carries `evidence: {page, quote}` so a human can sign off against the PDF (adoptability: auditability).
5. **Cross-check against the CSV, never overwrite it.** Emit `conflicts[]` (e.g. BPS-049 roof: PDF 1998 / rating 4 vs CSV 2016 / rating 2).

## Normalization maps (from the simulated reports)
| Source scale | Values | `condition_1_to_5` |
|---|---|---|
| A: 1-5 | 1 Excellent, 2 Good, 3 Fair, 4 Poor, 5 Critical | as is |
| B: words | Good / Fair / Poor / Failed | Good -> 2 (lossy: may be 1), Fair 3, Poor 4, Failed 5 |
| C: % life remaining | 0-100% | not mappable without rules; keep `life_remaining_pct`; do not invent a 1-5 (the CSV has its own) |
| B priority | None / Plan (3-5 yrs) / Soon (1-2 yrs) / Now | `urgency_bucket`: none / within_5_years / within_2_years / immediate (matches CSV `URGENCY`: "Within 5 years", "Within 2 years", "Immediate") |

## JSON Schema (draft 2020-12, abbreviated)
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "FcaReport",
  "type": "object",
  "required": ["building_id", "provenance", "source_file", "systems"],
  "properties": {
    "building_id": {"type": "string", "pattern": "^BPS-\\d{3}[A-Z]?$", "description": "Join key to DERIVED_school_buildings.csv"},
    "provenance": {"enum": ["SIMULATED", "PUBLIC"]},
    "source_file": {"type": "string"},
    "consultant": {"type": "object", "properties": {
      "letter": {"enum": ["A", "B", "C", null]},
      "firm": {"type": "string", "description": "e.g. Harborline Facilities Consulting (fictional)"}}},
    "site_visit_date": {"type": "string", "format": "date"},
    "report_date": {"type": ["string", "null"], "format": "date"},
    "building": {"type": "object", "properties": {
      "school_name": {"type": "string"}, "address": {"type": "string"},
      "year_built": {"type": ["integer", "null"], "description": "'Unknown' -> null (BPS-096B)"},
      "gsf": {"type": "integer"}, "typology": {"type": "string"},
      "enrollment_sy2026": {"type": "integer"}}},
    "rating_scale": {"enum": ["1-5", "good_fair_poor_failed", "pct_life_remaining", "good_fair_poor_failed_uniformat"]},
    "key_findings": {"type": "array", "maxItems": 6, "items": {"type": "object", "properties": {
      "system": {"type": "string"}, "text": {"type": "string"}}}},
    "systems": {"type": "array", "items": {"$ref": "#/$defs/SystemAssessment"}},
    "totals": {"type": "object", "properties": {
      "deferred_maintenance_usd": {"type": ["number", "null"], "description": "B: printed total in $ millions; A: sum of repair_cost_usd; C: null"},
      "deferred_maintenance_basis": {"enum": ["printed", "summed", "none"]},
      "cost_year_basis": {"type": "string", "description": "'2025 dollars', excludes escalation, design fees, abatement"}}},
    "fci": {"type": ["object", "null"], "description": "Real FCAs only",
      "properties": {"replacement_value_usd": {"type": "number"}, "cost_per_sf": {"type": "number"},
        "current": {"type": "number"}, "yr3": {"type": "number"}, "yr5": {"type": "number"}, "yr10": {"type": "number"},
        "depleted_value_index": {"type": ["number", "null"]}}},
    "recommendations_text": {"type": "string"},
    "limitations_text": {"type": "string"},
    "conflicts": {"type": "array", "items": {"type": "object", "properties": {
      "system": {"type": "string"}, "field": {"type": "string"},
      "pdf_value": {}, "csv_value": {}, "note": {"type": "string"}}}}
  },
  "$defs": {
    "SystemAssessment": {
      "type": "object",
      "required": ["system", "evidence"],
      "properties": {
        "system": {"enum": ["Roof", "Exterior walls & masonry", "Windows & exterior doors", "Boiler / heating plant",
          "Heating distribution (piping, radiators)", "Ventilation / air handling", "Cooling", "Controls / building automation",
          "Electrical service & distribution", "Lighting", "Fire alarm & life safety", "Fire sprinklers",
          "Toilets & plumbing fixtures", "Plumbing distribution", "Elevator / vertical access",
          "Accessibility (entrances, toilets, routes)", "Secure entry", "Site paving, play areas & drainage"]},
        "system_group": {"enum": ["Envelope", "HVAC", "Electrical", "Life safety", "Plumbing", "Conveying", "Accessibility", "Security", "Site"]},
        "present": {"type": "boolean"},
        "install_or_replaced_year": {"type": ["integer", "null"], "description": "A table column; C gives age instead"},
        "age_yrs": {"type": ["integer", "null"]},
        "service_life_yrs": {"type": ["integer", "null"], "description": "C prints it; A/B do not (CSV EXPECTED_LIFE_YRS has it)"},
        "life_remaining_pct": {"type": ["number", "null"]},
        "remaining_useful_life_years": {"type": ["number", "null"], "description": "Real FCAs (RUL); derive for C as life-age only if flagged DERIVED"},
        "rating_raw": {"type": "string"},
        "condition_1_to_5": {"type": ["integer", "null"], "minimum": 1, "maximum": 5},
        "condition_label": {"type": ["string", "null"]},
        "deficiency": {"type": ["string", "null"], "description": "Free text, e.g. 'Steam traps failing; uneven heat in the cafeteria'"},
        "deficiency_on_absent_system": {"type": "boolean"},
        "repair_cost_usd": {"type": ["number", "null"], "description": "A only (simulated)"},
        "replacement_cost_usd": {"type": ["number", "null"], "description": "Not in any simulated PDF; CSV only"},
        "priority": {"type": ["string", "null"], "description": "B: None | Plan (3-5 yrs) | Soon (1-2 yrs) | Now"},
        "urgency_bucket": {"enum": ["none", "within_5_years", "within_2_years", "immediate", null]},
        "priority_score": {"type": ["number", "null"], "description": "Real FCAs only (e.g. 88.7)"},
        "plan_type": {"enum": ["Safety", "Performance/Integrity", "Accessibility", "Environmental", "Retrofit/Adaptation", "Lifecycle/Renewal", null]},
        "uniformat_code": {"type": ["string", "null"]},
        "recommended_year": {"type": ["integer", "null"]},
        "evidence": {"type": "object", "required": ["page", "quote"], "properties": {"page": {"type": "integer"}, "quote": {"type": "string"}}}
      }
    }
  }
}
```

## Simulated vs public: what maps to what
| Concept | Simulated A | Simulated B | Simulated C | Real Vermont (BV) |
|---|---|---|---|---|
| Rating | `Rating (1-5)` | `Condition` word | none (percent) | `Condition` word per component |
| Age / install | `Installed / replaced` year | none | `Age (yrs)` | not in the summary tables |
| Service life | none (CSV only) | none | `Service life (yrs)` | implicit in RUL |
| Remaining life | none | none | `Life remaining` % | `RUL` years, Depleted Value Index |
| Cost | `Est. repair cost` per system | building total | none | per item, by year, plus FCI at 0/3/5/10 yrs |
| Priority | none | `Priority` words | none | `Priority Score` + `Plan Type` |
| Deficiency text | `Observed deficiency` | `Notes` ("No significant issues observed." when none) | `Comment` | `Description` + narrative |

Empty-deficiency conventions differ: A and C leave the cell blank, B writes "No significant issues observed." Normalize both to `deficiency = null`.

## Pipeline notes
- Use a text-layer parser (`pdftotext -raw`, or a layout-aware table extractor) first; fall back to a vision model only for wrapped rows. Wrapped system names ("Heating distribution (piping, / radiators)") broke my regex parser on ~17% of rows; an LLM with the fixed 18-system enum handles this trivially.
- Branch on `rating_scale` read from the building-summary row ("Rating scale used"), then use one prompt per scale (A, B, C).
- Gate: if an extracted `building_id` is not in `DERIVED_school_buildings.csv`, reject; if `condition_1_to_5` disagrees with the CSV, write a `conflicts[]` entry and route to human review (this is how the BPS-049 roof surfaces).
- Human sign-off Action: "Accept FCA extraction into the system of record" should be a user-approved Action, not automatic.

## Open questions
- B's "Good" maps ambiguously to 1 or 2; is ranking of buildings by mean condition acceptable with that loss? Not tested.
- Whether C's percent should be converted to a 1-5 band for cross-consultant comparison; no rule is given in the data. A band mapping would be an invented rule and must be labeled DERIVED.
- The real BPS FCA format (Bureau Veritas) is not in the pack; the public part of the schema is based on Vermont reports only.
