---
title: Soda Core
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://github.com/sodadata/soda-core', 'https://raw.githubusercontent.com/sodadata/soda-core/main/LICENSE', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# Soda Core

**Verdict: SKIP** | Layer: quality | Foundry equivalent: Foundry Data Health checks

> **LICENSE FLAG: not permissive/OSI-standard.** Elastic License 2.0. Procurement risk for government adoption.

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [sodadata/soda-core](https://github.com/sodadata/soda-core) | 2,467 | Elastic License 2.0 | 2026-12-04 | Python | no |

Numbers from `gh api repos/sodadata/soda-core` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
YAML-based checks (SodaCL).

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
LICENSE file in the repo reads Elastic License 2.0 (GitHub shows NOASSERTION). Not permissive; avoid for a government deliverable when Apache-2.0 alternatives exist.

## Risks and gaps
ELv2 licensing flag.

## Sources
- https://github.com/sodadata/soda-core
- https://raw.githubusercontent.com/sodadata/soda-core/main/LICENSE

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
