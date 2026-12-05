---
title: 02-palantir hub — how Foundry/AIP works and what it does with data like ours
type: hub
domain: platform
confidence: MEDIUM
sources: [https://www.palantir.com/docs/foundry/]
related: [../03-open-source/README.md, ../06-council/architecture-decision.md]
updated: 2026-12-05
---

# 02-palantir: the thing we are rebuilding from open source

| Folder | Holds |
|---|---|
| [platform/README.md](platform/README.md) | 26 concept files from Palantir's docs: [architecture overview](platform/architecture-overview.md), [ontology core](platform/ontology-core.md), [action types](platform/action-types.md), [LLM grounding](platform/llm-grounding-ontology-as-tools.md), [security model](platform/security-model.md), [end-to-end bridge walkthrough](platform/how-it-works-end-to-end.md), [glossary](platform/glossary.md) |
| [use-cases/README.md](use-cases/README.md) | Case studies (rail, Army maintenance, Airbus, utilities, disaster, NHS, facilities), [patterns to copy](use-cases/patterns.md), [procurement and criticism](use-cases/procurement.md), [competitors incl. Enlaye](use-cases/competitors.md) |

## Five insights
1. **The Ontology is data + logic + action + security in one layer.** The "kinetic" half (actions, functions) is what sets it apart from a semantic layer.
2. **Actions are the only governed write path.** Parameters, rules, submission criteria and an action log give human sign-off and audit nearly free. Build this first.
3. **AI is grounded through three tool kinds:** query objects, call vetted functions, propose actions. The LLM never writes directly; a human applies.
4. **No public Palantir case for a state DOT bridge program or a school district.** Don't claim precedent; nearest analogues are rail turnouts, utilities, facilities maintenance.
5. **Government buying is under pressure** (no-compete awards, NHS cost growth, NYC H+H not renewing). Owner-controlled data, open formats and human sign-off are our edge.

## Open questions
- Vertex, Map and lineage pages were only read at overview depth.
- No real Foundry screenshots were reviewed (see [05-design](../05-design/palantir-visual-language.md)).
