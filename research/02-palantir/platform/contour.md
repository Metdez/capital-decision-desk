---
title: Contour (tabular analytics)
type: concept
domain: platform
confidence: MEDIUM
sources: [https://www.palantir.com/docs/foundry/contour/overview/, https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm]
related: [quiver.md, datasets-transactions-branching.md]
updated: 2026-12-05
---

# Contour

Point-and-click analysis on **tables/datasets** at scale: visualize, filter, transform without code; organize analyses as paths; parameterize; build interactive dashboards; save results as a new dataset; use an expression language. Best when data is not in the Ontology, when joins exceed ~100,000 objects or aggregations ~50,000 rows, or when you want a dataset output ([overview](https://www.palantir.com/docs/foundry/contour/overview/)). Code Workbook is legacy; Code Workspaces (Jupyter/RStudio) is the notebook path ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)).

## Open-source equivalent candidates
Apache Superset, Metabase, Redash, Lightdash, Evidence, DuckDB, Jupyter, Marimo, Observable.

## Open questions
- The 100k/50k thresholds are from the doc's guidance text and may be advisory.
