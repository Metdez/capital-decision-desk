---
title: Authorization, markings and audit (data platform sub-layer)
type: hub
domain: platform
confidence: MEDIUM
sources: [gh api verification 2026-12-05]
related: [../README.md, ../comparison.md]
updated: 2026-12-05
---

# Authorization, markings and audit

- [OpenFGA](openfga.md): **MAYBE**. Foundry equivalent: Foundry object-level permissions / relationships (Zanzibar-style)
- [Open Policy Agent (OPA)](opa.md): **MAYBE**. Foundry equivalent: Foundry markings / policy-as-code
- [Cerbos](cerbos.md): **PICK**. Foundry equivalent: Foundry object permissions (RBAC/ABAC)
- [Oso](oso.md): **SKIP**. Foundry equivalent: Foundry permissions (library)
- [Apache Ranger](ranger.md): **SKIP**. Foundry equivalent: Foundry markings across Hadoop-style stores
- [pgaudit (+ temporal tables / event log)](pgaudit.md): **PICK**. Foundry equivalent: Foundry audit log (who read or changed what)

## Open questions
- See each file; none were load-tested on the real files.
