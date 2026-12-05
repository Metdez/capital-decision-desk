---
title: Unity Catalog OSS and Amundsen
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://github.com/unitycatalog/unitycatalog', 'https://github.com/amundsen-io/amundsen', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# Unity Catalog OSS and Amundsen

**Verdict: SKIP** | Layer: lineage catalog | Foundry equivalent: Foundry Compass (governed catalog)

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [unitycatalog/unitycatalog](https://github.com/unitycatalog/unitycatalog) | 3,601 | Apache-2.0 | 2026-12-05 | Java | no (Amundsen: yes, archived) |

Numbers from `gh api repos/unitycatalog/unitycatalog` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
Unity Catalog OSS: 3,601 stars, Apache-2.0, pushed 2026-12-05 (LF AI and Data). Amundsen (amundsen-io/amundsen): 4,780 stars, Apache-2.0, ARCHIVED (last push 2026-09-10).

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
Amundsen is archived: do not adopt. Unity Catalog OSS is a Databricks-flavoured governed catalog with a REST API; relevant only if we go Delta/Iceberg, which we are not.

## Risks and gaps
Amundsen archived. UC OSS maturity for non-Databricks use is limited (unverified).

## Sources
- https://github.com/unitycatalog/unitycatalog
- https://github.com/amundsen-io/amundsen

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
