---
title: OpenFGA
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://github.com/openfga/openfga', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# OpenFGA

**Verdict: MAYBE** | Layer: authz audit | Foundry equivalent: Foundry object-level permissions / relationships (Zanzibar-style)

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [openfga/openfga](https://github.com/openfga/openfga) | 6,243 | Apache-2.0 | 2026-12-05 | Go | no |

Numbers from `gh api repos/openfga/openfga` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
Relationship-based access control: tuples like (user:alice, viewer, school:Mario_Umana), checked via API. CNCF project (incubating status unverified here).

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
Fits the ontology: authorisation per Object instance and per Link type (a user can see inspections of bridges in their district). Good match for the agent layer: the agent calls Check before returning an object.

## Risks and gaps
Another service plus a Postgres. Pick OpenFGA OR Cerbos OR plain Postgres RLS, not all three.

## Sources
- https://github.com/openfga/openfga

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
