---
title: PostgreSQL + PostGIS (+ RLS)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://github.com/postgis/postgis', 'https://www.postgresql.org/docs/current/ddl-rowsecurity.html', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# PostgreSQL + PostGIS (+ RLS)

**Verdict: PICK** | Layer: storage query | Foundry equivalent: Foundry object storage + restricted views / markings (row level)

> **License note:** GPL-2.0 (copyleft); fine as a database extension but flag for counsel.

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [postgis/postgis](https://github.com/postgis/postgis) | 2,278 | GPL-2.0 | 2026-12-05 | PLpgSQL | no |

Numbers from `gh api repos/postgis/postgis` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
PostGIS adds geometry types and spatial indexes to PostgreSQL. PostgreSQL itself (PostgreSQL License, permissive; not a GitHub repo we queried) provides row-level security (RLS), roles, extensions such as pgaudit, and is the backing store for most tools below (Dagster, OpenMetadata, Marquez, OpenFGA, Cerbos, DuckLake catalog).

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
If we want a real multi-user serving DB with per-role row filters (for example a school-committee role sees only its schools), Postgres RLS is the simplest enforceable control and a recognised procurement-safe choice. PostGIS is only needed if spatial joins (bridge to school proximity) must run server-side; DuckDB spatial can do it at hackathon scale.

## Risks and gaps
PostGIS is GPL-2.0 (copyleft, but used as a database extension, not linked into our code; still flag for counsel). Postgres adds an ops burden vs DuckDB. RLS is bypassed by table owners and superusers unless FORCE ROW LEVEL SECURITY is set.

## Sources
- https://github.com/postgis/postgis
- https://www.postgresql.org/docs/current/ddl-rowsecurity.html

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
