---
title: Vertex (system graphs and simulation)
type: concept
domain: platform
confidence: LOW
sources: [https://www.palantir.com/docs/foundry/vertex/overview/]
related: [ontology-core.md, quiver.md]
updated: 2026-12-05
---

# Vertex

Vertex "allows you to visualize and quantify cause and effect across the digital twin" of an organization. Users explore curated system graphs or build new ones, with stated goals: transparency (live network view), focus (central alerting on top risks and how they affect targets), simulation of the future, and learn/optimize loops ([overview](https://www.palantir.com/docs/foundry/vertex/overview/)). Only the overview page was read; node/edge model, simulation engine and scenario mechanics are NOT verified. Fit for us: dependency graphs (bridge on a freight corridor, school feeding a catchment) and what-if repair scenarios.

## Open-source equivalent candidates
Cytoscape.js, React Flow, Sigma.js, vis-network, Neo4j Bloom, NetworkX, SimPy, Mesa (agent-based), OR-Tools, Kepler.gl.

## Open questions
- Scenario/simulation mechanics and how simulated edits stay separate from production (Palantir "scenarios" concept is mentioned in docs navigation but not read).
