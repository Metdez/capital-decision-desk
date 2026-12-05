---
title: OpenMetadata
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://github.com/open-metadata/OpenMetadata', 'https://docs.open-metadata.org/', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# OpenMetadata

**Verdict: MAYBE** | Layer: lineage catalog | Foundry equivalent: Foundry Data Catalog / Compass + Data Health + lineage

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [open-metadata/OpenMetadata](https://github.com/open-metadata/OpenMetadata) | 15,961 | Apache-2.0 | 2026-12-05 | Java | no |

Numbers from `gh api repos/open-metadata/OpenMetadata` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
Unified catalog: discovery, column lineage, glossary, tags, data-quality tests, roles and policies, 100+ connectors, with an MCP server in recent versions (unverified).

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
Best single catalog for the 3-month version: glossary terms and classification tags map to Foundry markings vocabulary; ingestion from dbt, Dagster-adjacent and Postgres. Heavy for a day (Elasticsearch/OpenSearch + MySQL/Postgres + server).

## Risks and gaps
Needs several containers (several GB RAM). Use in the 3-month plan, not the 1-day demo.

## Sources
- https://github.com/open-metadata/OpenMetadata
- https://docs.open-metadata.org/

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
