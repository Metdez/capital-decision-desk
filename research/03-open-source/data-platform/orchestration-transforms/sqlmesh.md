---
title: SQLMesh
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://github.com/TobikoData/sqlmesh', 'https://daily.dev/posts/fivetran-donates-its-sqlmesh-data-transformation-framework-to-the-linux-foundation-ab7yq69rm', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# SQLMesh

**Verdict: MAYBE** | Layer: orchestration transforms | Foundry equivalent: Foundry branches-for-transforms (virtual environments)

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [TobikoData/sqlmesh](https://github.com/TobikoData/sqlmesh) | 3,371 | Apache-2.0 | 2026-12-05 | Python | no |

Numbers from `gh api repos/TobikoData/sqlmesh` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
dbt alternative with virtual data environments (cheap dev branches of the whole warehouse), column-level lineage, and plan/apply semantics. Acquired by Fivetran (Sept 2025), then donated to the Linux Foundation.

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
Its plan/apply and virtual environments are the nearest open equivalent to Foundry branch-then-merge for transforms, and column-level lineage is built in. Good 3-month candidate.

## Risks and gaps
Governance in flux (acquisition then Linux Foundation donation); smaller community than dbt. Verify current foundation status before commitment.

## Sources
- https://github.com/TobikoData/sqlmesh
- https://daily.dev/posts/fivetran-donates-its-sqlmesh-data-transformation-framework-to-the-linux-foundation-ab7yq69rm

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
