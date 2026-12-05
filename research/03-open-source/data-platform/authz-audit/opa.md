---
title: Open Policy Agent (OPA)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://github.com/open-policy-agent/opa', 'https://startwithidentity.com/vendors/authorization/styra-opa', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# Open Policy Agent (OPA)

**Verdict: MAYBE** | Layer: authz audit | Foundry equivalent: Foundry markings / policy-as-code

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [open-policy-agent/opa](https://github.com/open-policy-agent/opa) | 12,565 | Apache-2.0 | 2026-12-05 | Go | no |

Numbers from `gh api repos/open-policy-agent/opa` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
General policy engine with Rego; CNCF graduated. In Aug 2025 OPA's creators and many Styra staff joined Apple; the project stayed CNCF-governed under Apache-2.0.

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
Best for data-marking style rules (a column tagged PII is hidden unless purpose=X) and is the most procurement-recognised engine. Rego has a learning curve.

## Risks and gaps
Rego learning curve; maintainer concentration after the Apple move (monitor).

## Sources
- https://github.com/open-policy-agent/opa
- https://startwithidentity.com/vendors/authorization/styra-opa

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
