---
title: Dagster
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://github.com/dagster-io/dagster', 'https://docs.dagster.io/integrations/libraries/dbt', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# Dagster

**Verdict: PICK** | Layer: orchestration transforms | Foundry equivalent: Foundry Pipeline Builder scheduling + Data Lineage app + Data Health

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [dagster-io/dagster](https://github.com/dagster-io/dagster) | 16,512 | Apache-2.0 | 2026-12-04 | Python | no |

Numbers from `gh api repos/dagster-io/dagster` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
Asset-centric orchestrator: you declare software-defined assets, it builds the dependency graph, materialisation history, freshness checks, asset checks and a lineage UI. First-class dbt, dlt and DuckDB integrations.

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
The best single approximation of Foundry's dataset graph: every table is an asset with upstream/downstream lineage, run history, and attached quality checks, all visible in `dagster dev` (one command, SQLite-backed locally). It gives us lineage, orchestration and data-health in one tool for the hackathon.

## Risks and gaps
Python-code-defined, not drag-and-drop like Pipeline Builder. Production deploys need Postgres and a daemon; the OSS UI has limited RBAC (SSO and fine RBAC are in the paid tier, unverified detail).

## Sources
- https://github.com/dagster-io/dagster
- https://docs.dagster.io/integrations/libraries/dbt

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
