---
title: Pandera
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://github.com/unionai-oss/pandera', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# Pandera

**Verdict: PICK** | Layer: quality | Foundry equivalent: Foundry Expectations on datasets (Data Health) at code level

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [unionai-oss/pandera](https://github.com/unionai-oss/pandera) | 4,548 | MIT | 2026-12-05 | Python | no |

Numbers from `gh api repos/unionai-oss/pandera` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
Typed DataFrame schemas and validation (pandas, Polars, DuckDB via Ibis-style adapters) with decorators and Pydantic-like models.

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
Cheapest strong check: define a schema per Object type (BridgeId unique, condition rating 0-9, lat/lon within MA bounds) and fail loudly in the transform. Lightweight and MIT.

## Risks and gaps
DataFrame-bound; no results UI or history by itself (pair with Dagster asset checks to persist results).

## Sources
- https://github.com/unionai-oss/pandera

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
