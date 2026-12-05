---
title: OpenLineage + Marquez
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://github.com/OpenLineage/OpenLineage', 'https://github.com/MarquezProject/marquez', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# OpenLineage + Marquez

**Verdict: MAYBE** | Layer: lineage catalog | Foundry equivalent: Foundry Data Lineage (standard + server)

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [OpenLineage/OpenLineage](https://github.com/OpenLineage/OpenLineage) | 2,811 | Apache-2.0 | 2026-12-03 | Java | no |

Numbers from `gh api repos/OpenLineage/OpenLineage` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
OpenLineage is the open standard for lineage events (job, run, dataset facets); Marquez (MarquezProject/marquez: 2,320 stars, Apache-2.0, pushed 2026-11-23, Java) is the reference server and UI. Dagster, dbt, Airflow and Spark emit OpenLineage.

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
Right for the 3-month architecture (cross-tool lineage store, auditable). For the hackathon day, Dagster's own asset graph plus dbt docs already show lineage with zero extra services.

## Risks and gaps
Extra service (Marquez + Postgres) for little demo gain at one-day scale.

## Sources
- https://github.com/OpenLineage/OpenLineage
- https://github.com/MarquezProject/marquez

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
