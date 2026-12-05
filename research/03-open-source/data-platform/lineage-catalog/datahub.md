---
title: DataHub
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://github.com/datahub-project/datahub', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# DataHub

**Verdict: SKIP** | Layer: lineage catalog | Foundry equivalent: Foundry Data Catalog

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [datahub-project/datahub](https://github.com/datahub-project/datahub) | 13,054 | Apache-2.0 | 2026-12-05 | Python | no |

Numbers from `gh api repos/datahub-project/datahub` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
Metadata platform with lineage, ownership, domains and a GraphQL API; strong Kafka-based metadata event model.

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
Capable, and more extensible, but heavier than OpenMetadata (Kafka, Elasticsearch, MySQL, GMS). No advantage here.

## Risks and gaps
Operationally heavy; overlaps OpenMetadata.

## Sources
- https://github.com/datahub-project/datahub

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
