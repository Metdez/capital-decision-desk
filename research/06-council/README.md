---
title: 06-council hub — review verdicts on the whole vault
type: hub
domain: cross
confidence: MEDIUM
sources: []
related: [../README.md, ../SUMMARY.md]
updated: 2026-12-05
---

# 06-council: what the reviewers decided

Five Sonnet reviewers read the research and judged it from different seats.

| Seat | File | Holds |
|---|---|---|
| Red team | [verification.md](verification.md) | 16 load-bearing claims re-run against raw data: CONFIRMED / WRONG / PARTIAL |
| Red team | [contradictions.md](contradictions.md) | Where agents disagreed and who is right |
| Red team | [vault-hygiene.md](vault-hygiene.md) | Broken links, missing frontmatter |
| Chief architect | [architecture-decision.md](architecture-decision.md) | The decided stack (ADR): 1-day and 3-month |
| Chief architect | [unified-ontology.md](unified-ontology.md) | One ontology across both tracks: objects, links, actions, traps |
| Chief architect | [build-plan.md](build-plan.md) | Phased plan: P0–P7 hackathon day, M1–M6 pilot |
| Owner + judge | [product-concepts.md](product-concepts.md) | 4–6 concepts per track, weighted scores |
| Owner + judge | [demo-script.md](demo-script.md) | 3-minute pitch + likely judge questions |
| Risk + gov adoption | [risks-and-pitfalls.md](risks-and-pitfalls.md) | Ranked pitfalls |
| Risk + gov adoption | [gov-adoption-checklist.md](gov-adoption-checklist.md) | What "adoptable in government" must show |
| Risk + gov adoption | [license-table.md](license-table.md) | One license table for every recommended component |
| Cloudflare fit | [cloudflare-fit-review.md](cloudflare-fit-review.md) | Where Cloudflare fits the decided stack |

## Verdicts in one line each
- **Data:** claims hold; one fix applied (bad DESE codes are 30, not 34).
- **Stack:** Postgres system of record + DuckDB reader + FastAPI + Pydantic AI on Grok + Docling + Next.js/shadcn; approvals as `action_run` rows with edit-log triggers.
- **Product:** Bridges "Inspection Review Desk" and Schools "Capital Decision Desk" both score 4.25/5; lean Bridges.
- **Risk #1:** simulated data shown as real.

## Open questions
- Which judge pair scores which track?
