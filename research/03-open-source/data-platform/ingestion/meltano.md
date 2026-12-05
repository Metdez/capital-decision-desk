---
title: Meltano
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://github.com/meltano/meltano', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# Meltano

**Verdict: MAYBE** | Layer: ingestion | Foundry equivalent: Foundry Data Connection (Singer taps)

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [meltano/meltano](https://github.com/meltano/meltano) | 2,690 | MIT | 2026-12-05 | Python | no |

Numbers from `gh api repos/meltano/meltano` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
CLI-first ELT framework built on Singer taps and targets, with plugin management and orchestration hooks.

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
Permissive and light. But the Singer ecosystem is uneven in quality and dlt is simpler for Python teams. Reasonable fallback if someone on the team already knows Singer.

## Risks and gaps
Singer tap quality varies; overlapping with dlt, so pick one.

## Sources
- https://github.com/meltano/meltano

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
