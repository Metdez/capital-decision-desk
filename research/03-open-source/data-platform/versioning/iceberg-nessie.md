---
title: Apache Iceberg + Project Nessie
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://github.com/projectnessie/nessie', 'https://github.com/apache/iceberg', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# Apache Iceberg + Project Nessie

**Verdict: SKIP** | Layer: versioning | Foundry equivalent: Foundry dataset branches (Nessie) + open table format (Iceberg)

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [projectnessie/nessie](https://github.com/projectnessie/nessie) | 1,533 | Apache-2.0 | 2026-12-05 | Java | no |

Numbers from `gh api repos/projectnessie/nessie` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
Iceberg (apache/iceberg: 9,468 stars, Apache-2.0, pushed 2026-12-05) is the dominant open table format; Nessie is a transactional catalog adding git-like branches, tags and commits across tables.

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
Technically the right pattern for dataset branching with Iceberg engines, and proven at scale. At 330 MB it is overkill: it needs a JVM catalog service, an object store, and an Iceberg-capable engine. Mention it as the 3-month 'scale-up' path, not the hackathon pick.

## Risks and gaps
Operational weight (JVM service, object store, REST catalog) for no benefit at this size. Branching only on Iceberg tables.

## Sources
- https://github.com/projectnessie/nessie
- https://github.com/apache/iceberg

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
