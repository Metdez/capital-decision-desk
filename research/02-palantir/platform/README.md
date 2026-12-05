---
title: Palantir platform research hub
type: hub
domain: platform
confidence: HIGH
sources: [https://www.palantir.com/docs/foundry/, https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm]
related: [../README.md, ../../CONVENTIONS.md]
updated: 2026-12-05
---

# Palantir Foundry + AIP: how it works

Docs-verified notes aimed at rebuilding the core from open source. Primary source: Palantir's own docs, including its reviewed "[Foundry platform summary for LLMs](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)". Confidence is lower on Vertex, Map, lineage, Assist (overview pages only).

## Start here
- [architecture-overview.md](architecture-overview.md): layers, mermaid diagram, decision loop
- [how-it-works-end-to-end.md](how-it-works-end-to-end.md): bridge PDF to approved repair
- [glossary.md](glossary.md): every term in one line

## Ontology and logic
- [ontology-core.md](ontology-core.md): object/link types, interfaces, object sets, Funnel
- [action-types.md](action-types.md): rules, criteria, side effects, writeback, logs
- [functions.md](functions.md): TypeScript/Python functions
- [osdk-and-apis.md](osdk-and-apis.md): OSDK, Developer Console, REST, MCP

## Data layer
- [datasets-transactions-branching.md](datasets-transactions-branching.md): Git for data
- [pipeline-builder-and-transforms.md](pipeline-builder-and-transforms.md): no-code and code pipelines
- [data-lineage-and-builds.md](data-lineage-and-builds.md): builds, JobSpecs, lineage
- [data-connection.md](data-connection.md): sources, syncs, listeners

## Apps and analytics
- [workshop.md](workshop.md), [object-explorer.md](object-explorer.md), [quiver.md](quiver.md), [vertex.md](vertex.md), [map.md](map.md), [contour.md](contour.md)

## AI
- [llm-grounding-ontology-as-tools.md](llm-grounding-ontology-as-tools.md): the core AI idea
- [aip-logic.md](aip-logic.md), [aip-agent-studio.md](aip-agent-studio.md), [aip-assist.md](aip-assist.md), [aip-evals.md](aip-evals.md), [automate.md](automate.md)

## Governance and ops
- [security-model.md](security-model.md), [apollo.md](apollo.md)

## Open questions
- Palantir internals (service boundaries, query planner, permission evaluation order) are not public; this vault documents behaviour, not implementation.
- Video/dev-talk transcripts were not mined; everything here is from docs and Palantir blog posts.
