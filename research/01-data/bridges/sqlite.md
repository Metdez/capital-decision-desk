---
title: bridges.sqlite versus the CSVs
type: dataset
domain: bridges
confidence: HIGH
sources: [../../../Grokathon-main/data/bridges/bridges.sqlite]
related: [README.md, entity-relationship.md, derived-bridges.md, stretch-nbi-full-2025.md]
updated: 2026-12-05
---

# bridges.sqlite

File: [bridges.sqlite](../../../Grokathon-main/data/bridges/bridges.sqlite) (9.8 MB). I opened it read-only and compared every table with its CSV.

## Contents
8 tables, **no views, no indexes, no foreign keys, no primary keys**. Every column is declared `TEXT` (all values load as strings: cast before math, e.g. `CAST(ADT_029 AS INTEGER)`).

| SQLite table | CSV | Rows | Columns | Identical to CSV? |
|---|---|---|---|---|
| `derived_bridges` | [DERIVED_bridges.csv](derived-bridges.md) | 200 | 125 | yes, same columns and values |
| `derived_elements` | [DERIVED_elements.csv](derived-elements.md) | 1,278 | 9 | yes |
| `derived_rating_history` | [DERIVED_rating_history.csv](derived-rating-history.md) | 4,814 | 144 | yes |
| `derived_unit_costs` | [DERIVED_unit_costs.csv](derived-unit-costs.md) | 553 | 12 | yes |
| `derived_projects` | [DERIVED_projects.csv](derived-projects.md) | 61 | 12 | yes |
| `public_storm_events` | [PUBLIC_storm_events.csv](public-storm-events.md) | 6,992 | 51 | yes |
| `simulated_work_orders` | [SIMULATED_work_orders.csv](simulated-work-orders.md) | 3,043 | 13 | yes |
| `simulated_crews_calendar` | [SIMULATED_crews_calendar.csv](simulated-crews-calendar.md) | 7 | 9 | yes |

Table names carry the provenance prefix (`derived_`, `public_`, `simulated_`), which makes provenance queryable.

## Not in the database
- **Stretch files:** the 5,311-row statewide NBI and the 24,798-row statewide elements are CSV/txt only ([stretch NBI](stretch-nbi-full-2025.md), [stretch elements](stretch-elements-full-2025.md)).
- **All PDFs, rules, templates** ([docs README](docs/README.md)).

## Traps
1. **Blank CSV cells are SQL NULL.** 1,732 NULLs in `derived_bridges`, 127,643 in `derived_rating_history`, 103,335 in `public_storm_events`. Test with `IS NULL`, not `= ''`.
2. **Text-typed numbers.** `ORDER BY ADT_029` sorts as text ("9" after "42492"). Cast.
3. Leading-zero loss in `DATE_OF_INSPECT_090` and mixed padding in 93A-C ([nbi-code-decoder.md](nbi-code-decoder.md)).
4. There is no index; the 4,814-row and 6,992-row tables are small enough that it does not matter. For the statewide stretch data load into DuckDB or SQLite with indexes.
5. The database does not enforce the joins documented in [entity-relationship.md](entity-relationship.md); it is a convenience copy.

## Useful starter query (verified join)
```sql
SELECT b.TOWN, b.STRUCTURE_NUMBER_008, b.BRIDGE_CONDITION, COUNT(w.WORK_ORDER_ID) AS open_orders
FROM derived_bridges b
LEFT JOIN simulated_work_orders w
  ON w.STRUCTURE_NUMBER_008 = b.STRUCTURE_NUMBER_008 AND w.STATUS <> 'Closed'
GROUP BY 1,2,3 ORDER BY open_orders DESC;
```

## Open questions
- Whether the organizers will ship an updated database during the event.
- Whether to add indexes and typed columns in a derived copy (never modify the original).
