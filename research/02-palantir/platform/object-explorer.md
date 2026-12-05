---
title: Object Explorer (and Object Views)
type: concept
domain: platform
confidence: MEDIUM
sources: [https://www.palantir.com/docs/foundry/object-explorer/overview/, https://www.palantir.com/docs/foundry/ontology/overview/, https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm]
related: [ontology-core.md, quiver.md, action-types.md]
updated: 2026-12-05
---

# Object Explorer

Search and analysis tool for "anything in the Ontology". Users run keyword searches or property filters, then view results as an exploration, a table, or a single **Object View** (reusable per-object page). They can compare object sets, take **bulk Actions** (writeback) on a set, open the set in other apps (e.g. Quiver), export, and save explorations to revisit ([overview](https://www.palantir.com/docs/foundry/object-explorer/overview/)). The platform summary positions it as discovery over unfamiliar ontology data, versus Insight for known data ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)).

## Open-source equivalent candidates
OpenSearch Dashboards, Kibana, Meilisearch, Typesense, Superset, Metabase, NocoDB, Datasette, Directus.

## Open questions
- Object View configuration model (tabs, widgets, "form" vs "panel") not verified.
