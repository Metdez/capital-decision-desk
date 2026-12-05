---
title: Cerbos
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://github.com/cerbos/cerbos', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# Cerbos

**Verdict: PICK** | Layer: authz audit | Foundry equivalent: Foundry object permissions (RBAC/ABAC)

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [cerbos/cerbos](https://github.com/cerbos/cerbos) | 4,679 | Apache-2.0 | 2026-12-03 | Go | no |

Numbers from `gh api repos/cerbos/cerbos` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
YAML policy (resource, role, condition) with a decision API and audit log output.

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
Fastest authz to demo: readable YAML policies that non-engineers can review, plus decision logs for audit. Strong fit if the UI needs 'who can approve this repair'.

## Risks and gaps
Cerbos Hub is the commercial extra; core is Apache-2.0. Smaller community than OPA.

## Sources
- https://github.com/cerbos/cerbos

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
