---
title: Storage and query (data platform sub-layer)
type: hub
domain: platform
confidence: MEDIUM
sources: [gh api verification 2026-12-05]
related: [../README.md, ../comparison.md]
updated: 2026-12-05
---

# Storage and query

- [DuckDB](duckdb.md): **PICK**. Foundry equivalent: Foundry dataset query engine / Contour backend / Ontology SQL
- [DuckLake](ducklake.md): **PICK**. Foundry equivalent: Foundry dataset transactions + snapshots (partial)
- [PostgreSQL + PostGIS (+ RLS)](postgres-postgis.md): **PICK**. Foundry equivalent: Foundry object storage + restricted views / markings (row level)
- [SQLite (what the data already ships as)](sqlite.md): **MAYBE**. Foundry equivalent: Foundry local dataset file

## Open questions
- See each file; none were load-tested on the real files.
