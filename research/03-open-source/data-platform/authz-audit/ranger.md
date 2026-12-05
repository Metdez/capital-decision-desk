---
title: Apache Ranger
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://github.com/apache/ranger', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# Apache Ranger

**Verdict: SKIP** | Layer: authz audit | Foundry equivalent: Foundry markings across Hadoop-style stores

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [apache/ranger](https://github.com/apache/ranger) | 1,094 | Apache-2.0 | 2026-12-05 | Java | no |

Numbers from `gh api repos/apache/ranger` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
Central policy admin for the Hadoop ecosystem (Hive, HDFS, Trino).

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
Wrong ecosystem for DuckDB or Postgres; heavyweight. Skip.

## Risks and gaps
Hadoop-centric.

## Sources
- https://github.com/apache/ranger

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
