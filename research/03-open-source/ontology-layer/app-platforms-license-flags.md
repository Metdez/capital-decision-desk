---
title: "Repo eval: Open-core app/data platforms with license traps (Twenty, Directus, NocoDB)"
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/twentyhq/twenty, https://github.com/directus/directus, https://github.com/nocodb/nocodb]
related: [comparison.md, postgres-typed-api-layer.md]
updated: 2026-12-05
---

# Low-code "objects and fields" platforms: license-flagged

These would give you typed objects, relations, REST/GraphQL, permissions and UI quickly, but each license is a procurement problem. Read from each repo's LICENSE file on 2026-12-05.

| Repo | Stars | License | Pushed | Flag |
|---|---|---|---|---|
| twentyhq/twenty | 61,910 | Mostly **AGPL-3.0**, some files under a commercial "Enterprise" license, some packages MIT | 2026-12-05 | AGPL plus enterprise-gated files |
| directus/directus | 38,852 | "Monospace Sustainable Core License" (MSCL-1.0-GPL): any purpose except **Competing Use** | 2026-12-05 | Source-available, not OSI |
| nocodb/nocodb | 65,688 | "Sustainable Use License" (Jan 2026) | 2026-12-05 | Source-available, not OSI |

## Verdict
Do not build the government-adoptable stack on these. Directus is attractive technically (introspects an existing Postgres, flows, activity log, revisions), so confirm with counsel before using it even as an internal tool. For comparison, ObjectStack ([objectstack-framework.md](objectstack-framework.md)) offers a similar shape under Apache-2.0.

## Open questions
- Does Directus's "Competing Use" clause bite a consultancy that ships a customized instance to a state agency? Needs legal read.
