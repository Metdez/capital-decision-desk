---
title: Quiver (object and time series analytics)
type: concept
domain: platform
confidence: MEDIUM
sources: [https://www.palantir.com/docs/foundry/quiver/overview/, https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm]
related: [contour.md, object-explorer.md, ontology-core.md, workshop.md]
updated: 2026-12-05
---

# Quiver

Point-and-click analysis over Ontology objects and time series. Links are native so users "do not have to perform joins or identify primary or foreign keys" (a "search around" returns linked objects). Includes a time-series library (signal processing, optional specialized time series DB), embeddable dashboards (e.g. in Workshop), and can write analytic decisions back via Actions ([overview](https://www.palantir.com/docs/foundry/quiver/overview/)). Use Quiver for ontology-mapped data and time series; Contour for large raw tables ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)). Relevant here for repeated bridge condition-rating time series.

## Open-source equivalent candidates
Apache Superset, Metabase, Grafana, Apache ECharts, Observable Framework, Evidence, TimescaleDB, InfluxDB, Jupyter, Streamlit.

## Open questions
- Quiver's formula language and card model not documented here.
