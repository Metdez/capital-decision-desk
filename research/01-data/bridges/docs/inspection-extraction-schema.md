---
title: Inspection report extraction schema (JSON) for an LLM pipeline
type: concept
domain: bridges
confidence: HIGH
sources:
  - ../../../../Grokathon-main/data/bridges/docs/SIMULATED_inspection_reports/
  - ../../../../Grokathon-main/data/bridges/docs/PUBLIC_inspection_reports/
  - ../../../../Grokathon-main/data/bridges/docs/SIMULATED_scanned/
  - ../../../../Grokathon-main/data/bridges/rules/PUBLIC_massdot_inspection_handbook/bih_chapter4.pdf
related:
  - ./simulated-inspection-reports.md
  - ./public-inspection-reports.md
  - ./simulated-scanned.md
  - ./inspection-rules.md
  - ./change-detection.md
  - ../README.md
updated: 2026-12-05
---

# Inspection extraction schema

Built from what is **actually printed** in the three document families. One schema serves all three; fields that a family never prints are `null` and the `extraction_meta.family` field says which family was read. Ontology reading: one extracted JSON = one `Inspection` object, linked to one `Bridge`, owning many `Deficiency`, `ComponentRating`, `Recommendation` and `PhotoRef` objects.

## Differences by family (what exists where)
| Field | SIMULATED digital | SIMULATED scanned | PUBLIC real |
|---|---|---|---|
| Text layer | yes (use `-raw`) | **none** (vision/OCR) | yes (7 of 9); Pittsfield OCR layer |
| Structure no. format | `B160614RMDOTNBI` | same | `A13025-0FJ-MUN-NBI` (normalise: strip hyphens) |
| Report type | ROUTINE, SPECIAL MEMBER, SPECIAL (POST-FLOOD) | routine only | ROUTINE, OTHER, ROUTINE & SPECIAL MEMBER |
| Items 58, 59, 60, 61, 62 | yes, one rating each, word label (SATISFACTORY...) | same | yes in sub-item tables; overall number printed above each block |
| Sub-item ratings (e.g. 60.1.a Pedestals) | **no** | no | **yes**, with sub-item DEF code |
| Deficiency table | yes: severity, urgency, quantity+unit | same | **no table**: DEF codes (M-P, S-A) on sub-item rows and inline "DEF S-A:" bullets |
| Severity vocabulary | Minor, Moderate, Severe, Critical | same | M, S, C-S, C-H |
| Urgency vocabulary | Immediate, ASAP, Prioritize, Schedule | same | I, A, P |
| Quantity with unit | yes (LF, SF, EA) | yes | prose dimensions ("12" long x 6" wide x full height spall"), no structured field |
| Recommendations | bullets, **truncated ~120 chars** | same | none (action = DEF codes + re-rating block) |
| Frequency in months | yes, last bullet | yes | not printed on report (Item 91 lives in SI&A, not in these PDFs) |
| Element-level condition states (CS1-CS4) | **no** | no | no (ELBID is a separate attachment, Handbook 4.4 p4-2) |
| Photos | caption list, image "not included" | same | real images + caption list |
| Weight posting (actual, recommended) | no (finding text only, e.g. B-16-081) | no | yes (H, 3, 3S2, Single tons) |
| Rating-request block | no | no | yes (Y/N, HIGH/MEDIUM/LOW, reason) |
| Review/sign-off | "Reviewed: ____ Date: ____", blank in 61/61 | same | DBIE name printed in header; signature not extractable |
| Team | team leader, inspector, consultant | same | team leader, team members, project manager, DBIE |

## JSON Schema (draft 2020-12)
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "BridgeInspectionReport",
  "type": "object",
  "required": ["report_id", "extraction_meta", "bridge", "inspection", "ratings"],
  "properties": {
    "report_id": {"type": "string", "description": "file name without extension"},
    "extraction_meta": {
      "type": "object",
      "required": ["family", "page_count"],
      "properties": {
        "family": {"enum": ["SIMULATED_DIGITAL", "SIMULATED_SCANNED", "PUBLIC_MASSDOT_FORM", "PUBLIC_CONSULTANT_NARRATIVE"]},
        "page_count": {"type": "integer"},
        "source_path": {"type": "string"},
        "ocr_engine": {"type": ["string", "null"]},
        "model": {"type": ["string", "null"]},
        "field_confidence": {"type": "object", "additionalProperties": {"type": "number", "minimum": 0, "maximum": 1}},
        "flags": {"type": "array", "items": {"type": "string"}, "description": "e.g. RECOMMENDATION_TRUNCATED, STRUCTURE_NO_NOT_IN_TABLE, SEVERITY_URGENCY_MISMATCH"}
      }
    },
    "bridge": {
      "type": "object",
      "required": ["structure_number_008", "br_dept_no", "bin"],
      "properties": {
        "structure_number_008": {"type": "string", "pattern": "^[A-Z0-9]{9}[A-Z0-9]{3,6}$", "description": "hyphens removed; joins DERIVED_bridges.STRUCTURE_NUMBER_008"},
        "br_dept_no": {"type": "string", "description": "e.g. B-16-061"},
        "bin": {"type": "string", "minLength": 3, "maxLength": 3},
        "town": {"type": "string"},
        "district": {"type": "string"},
        "facility_carried_07": {"type": "string"},
        "feature_intersected_06": {"type": "string"},
        "year_built_27": {"type": ["integer", "null"]},
        "year_rebuilt_106": {"type": ["integer", "null"]},
        "structure_type_43": {"type": "string"},
        "owner_22": {"type": "string"},
        "maintainer_21": {"type": ["string", "null"]},
        "adt_29": {"type": ["integer", "null"]},
        "percent_trucks_109": {"type": ["integer", "null"]},
        "detour_km_19": {"type": ["integer", "null"]},
        "status_41": {"type": ["string", "null"]},
        "scour_critical_113": {"type": ["string", "null"]}
      }
    },
    "inspection": {
      "type": "object",
      "required": ["date", "type"],
      "properties": {
        "date": {"type": "string", "format": "date"},
        "routine_date": {"type": ["string", "null"], "format": "date", "description": "PUBLIC Other/Special reports print both"},
        "type": {"enum": ["ROUTINE", "SPECIAL_MEMBER", "SPECIAL_POST_FLOOD", "ROUTINE_AND_SPECIAL_MEMBER", "OTHER", "CONSULTANT_ASSESSMENT"]},
        "team_leader": {"type": ["string", "null"]},
        "inspector": {"type": ["string", "null"]},
        "team_members": {"type": "array", "items": {"type": "string"}},
        "consultant_or_unit": {"type": ["string", "null"]},
        "dbie_name": {"type": ["string", "null"]},
        "weather": {"type": ["string", "null"]},
        "air_temp": {"type": ["string", "null"]},
        "frequency_months": {"type": ["integer", "null"]},
        "total_hours": {"type": ["integer", "null"]},
        "reviewed_by": {"type": ["string", "null"]},
        "reviewed_date": {"type": ["string", "null"], "format": "date"}
      }
    },
    "ratings": {
      "type": "object",
      "description": "NBI 0-9 or N; keys are the NBI item numbers",
      "properties": {
        "item_58_deck": {"$ref": "#/$defs/rating"},
        "item_59_superstructure": {"$ref": "#/$defs/rating"},
        "item_60_substructure": {"$ref": "#/$defs/rating"},
        "item_61_channel": {"$ref": "#/$defs/rating"},
        "item_62_culvert": {"$ref": "#/$defs/rating"}
      }
    },
    "sub_item_ratings": {
      "type": "array",
      "description": "PUBLIC form only",
      "items": {
        "type": "object",
        "properties": {
          "item": {"enum": ["58", "59", "60", "61", "62", "36"]},
          "sub_item": {"type": "string", "description": "e.g. 60.1.a"},
          "name": {"type": "string"},
          "rating": {"type": "string", "pattern": "^[0-9NHXR]$"},
          "def_code": {"$ref": "#/$defs/defCode"}
        }
      }
    },
    "deficiencies": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["seq", "description"],
        "properties": {
          "seq": {"type": "integer"},
          "group": {"enum": ["DECK", "SUPER", "SUB", "CHANNEL", "CULVERT", "APPROACH", "TRAFFIC_SAFETY", "OTHER"]},
          "element": {"type": "string", "description": "e.g. Beams/girders, Abutments, Scour"},
          "description": {"type": "string"},
          "location": {"type": ["string", "null"], "description": "free text: beam 2, south abutment, west bearing"},
          "quantity": {"type": ["object", "null"], "properties": {"value": {"type": "number"}, "unit": {"enum": ["LF", "SF", "EA", "SY", "CY", "LS", "OTHER"]}}},
          "dimensions_text": {"type": ["string", "null"], "description": "PUBLIC prose dimensions verbatim"},
          "severity_raw": {"type": ["string", "null"], "description": "verbatim: Minor|Moderate|Severe|Critical or M|S|C-S|C-H"},
          "urgency_raw": {"type": ["string", "null"], "description": "verbatim: Immediate|ASAP|Prioritize|Schedule or I|A|P"},
          "def_code": {"$ref": "#/$defs/defCode"},
          "photo_refs": {"type": "array", "items": {"type": "integer"}},
          "sketch_refs": {"type": "array", "items": {"type": "integer"}},
          "page": {"type": "integer"},
          "quote": {"type": "string", "description": "verbatim source text, for audit"}
        }
      }
    },
    "recommendations": {
      "type": "array",
      "items": {"type": "object", "properties": {"urgency_raw": {"type": "string"}, "target_element": {"type": "string"}, "text": {"type": "string"}, "truncated": {"type": "boolean"}}}
    },
    "weight_posting": {"type": ["object", "null"], "properties": {"actual_tons": {"type": "object"}, "recommended_tons": {"type": "object"}, "signs_in_place": {"type": ["boolean", "null"]}}},
    "rating_request": {"type": ["object", "null"], "properties": {"recommended": {"type": "boolean"}, "priority": {"enum": ["HIGH", "MEDIUM", "LOW", null]}, "reason": {"type": ["string", "null"]}}},
    "photos": {"type": "array", "items": {"type": "object", "properties": {"n": {"type": "integer"}, "caption": {"type": "string"}, "image_included": {"type": "boolean"}, "linked_deficiency_seq": {"type": ["integer", "null"]}}}},
    "element_condition_states": {"type": ["array", "null"], "description": "NOT printed in any supplied PDF; leave null and join DERIVED_elements by structure_number_008"}
  },
  "$defs": {
    "rating": {"type": "object", "properties": {"value": {"type": "string", "pattern": "^[0-9N]$"}, "label": {"type": ["string", "null"]}}},
    "defCode": {"type": ["object", "null"], "properties": {"category": {"enum": ["M", "S", "C-S", "C-H"]}, "urgency": {"enum": ["P", "A", "I"]}, "mapping_assumed": {"type": "boolean"}}}
  }
}
```

## Normalisation rules the extractor must apply
1. `structure_number_008`: strip hyphens and spaces; the suffix may be `DOTNBI`, `MUNNBI`, `DOT634`, `MBTNBI`, `MPANBI`, `MDCNBI` or (non-NBI) `MUNBRI`; verify the first 9 characters equal `br_dept_no` without hyphens plus BIN.
2. Photo to deficiency link: in SIMULATED reports photos 1 and 2 are general and photo `n >= 3` maps 1:1 in order to deficiency `n - 2` (verified on B-16-061: photos 3-7 = deficiencies 1-5). Do not assume this for PUBLIC reports; there the "Photo n" refs appear inline in the remarks.
3. SIMULATED severity/urgency to handbook codes (assumption, set `mapping_assumed: true`): Critical+Immediate to `C-S`/`I` (use `C-H` only if the text describes a hazard to the public, which none of the simulated rows do); Severe+ASAP to `S`/`A`; Moderate+Prioritize to `S`/`P` or `M`/`P` (ambiguous, handbook has no "Moderate"); Minor+Schedule to `M`/`P` ("Schedule" is not a handbook urgency; Prioritize is the lowest). Always keep `severity_raw` and `urgency_raw` verbatim.
4. Rating words are redundant with the digit (9 EXCELLENT ... 0 FAILED per the FHWA guide, p38 of the guide, PDF p49). Store the digit; flag a digit/word contradiction.
5. Never invent element CS quantities, photos, signatures or the DBIE review. Leave null.

## Extraction method notes
- SIMULATED digital: deterministic parsing is enough (`pdftotext -raw`, regex on the 5-field deficiency rows). I parsed 61 + 29 reports with one 30-line script and obtained 0 unparsed rows apart from the "No deficiencies" row on B-16-052 prior.
- PUBLIC form: use the LLM. Tables are positional and narrative holds the evidence; ask the model to return `quote` for each deficiency and verify the quote occurs in the source text.
- SCANNED: render pages and use a vision model or OCR, then apply the same schema ([ocr-needs](./ocr-needs.md)).
- Validate every output with [inspection-rules](./inspection-rules.md) rules R1 to R12 before it becomes an Object.

## Open questions
- Should `ratings` also carry the sub-item roll-up check (Handbook 4.10.3 item 3: Items 58-62 consistent with sub-items)? Only the PUBLIC family has sub-items.
- Is the Moderate to M/S mapping acceptable to the owner, or should the simulated vocabulary be kept as its own enumeration?
