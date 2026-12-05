---
title: Airbyte
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://github.com/airbytehq/airbyte', 'https://raw.githubusercontent.com/airbytehq/airbyte/master/LICENSE', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# Airbyte

**Verdict: SKIP** | Layer: ingestion | Foundry equivalent: Foundry Data Connection (connector catalogue + UI)

> **LICENSE FLAG: not permissive/OSI-standard.** Elastic License 2.0 (ELv2). Procurement risk for government adoption.

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [airbytehq/airbyte](https://github.com/airbytehq/airbyte) | 22,485 | Elastic License 2.0 (ELv2) | 2026-12-05 | Python | no |

Numbers from `gh api repos/airbytehq/airbyte` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
300+ connectors with a UI and scheduler.

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
Closest to Foundry's connector UI, but heavyweight (Kubernetes or abctl, many containers). Our sources are static files, so the connector catalogue is unused value.

## Risks and gaps
LICENSE is Elastic License 2.0: you may not offer it as a managed service and it is not OSI open source. Flag for government adoption. Heavy to run.

## Sources
- https://github.com/airbytehq/airbyte
- https://raw.githubusercontent.com/airbytehq/airbyte/master/LICENSE

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
