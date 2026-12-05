---
title: Great Expectations (GX Core)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://github.com/great-expectations/great_expectations', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# Great Expectations (GX Core)

**Verdict: MAYBE** | Layer: quality | Foundry equivalent: Foundry Data Health checks

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [great-expectations/great_expectations](https://github.com/great-expectations/great_expectations) | 11,970 | Apache-2.0 | 2026-12-02 | Python | no |

Numbers from `gh api repos/great-expectations/great_expectations` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
Expectation suites, validation results and Data Docs HTML.

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
Mature and recognisable, with human-readable Data Docs for an auditor. But verbose to configure; for one day, dbt tests plus Pandera give 90% of the value.

## Risks and gaps
Verbose; cloud product pushes paid features (unverified).

## Sources
- https://github.com/great-expectations/great_expectations

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
