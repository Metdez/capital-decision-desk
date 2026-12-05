---
title: Hamilton
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://github.com/apache/hamilton', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# Hamilton

**Verdict: SKIP** | Layer: orchestration transforms | Foundry equivalent: Foundry Python transforms

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [apache/hamilton](https://github.com/apache/hamilton) | 2,643 | Apache-2.0 | 2026-12-02 | Python (GitHub: Jupyter Notebook) | no |

Numbers from `gh api repos/apache/hamilton` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
Declarative Python dataframe-function DAGs (Apache incubator).

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
Nice for feature-style Python transforms, but redundant with dbt for SQL and with Dagster for DAG. Skip for this build.

## Risks and gaps
Redundant; Apache incubating status.

## Sources
- https://github.com/apache/hamilton

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
