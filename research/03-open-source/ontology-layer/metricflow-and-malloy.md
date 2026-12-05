---
title: "Repo eval: dbt MetricFlow and Malloy"
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/dbt-labs/metricflow, https://github.com/dbt-labs/dbt-mcp, https://github.com/malloydata/malloy, https://www.credibledata.com/malloy, https://www.getdot.ai/blog/malloy-semantic-layer, https://www.upsolve.com/blog/dbt-semantic-layer]
related: [comparison.md, cube.md, wrenai.md]
updated: 2026-12-05
---

# dbt MetricFlow and Malloy

| Repo | Stars | License | Pushed | Lang |
|---|---|---|---|---|
| dbt-labs/metricflow | 1,909 | Apache-2.0 | 2026-12-02 | Python |
| dbt-labs/dbt-mcp | 626 | Apache-2.0 | 2026-12-04 | Python |
| malloydata/malloy | 2,633 | MIT (SPDX line in LICENSE; GitHub shows NOASSERTION) | 2026-12-05 | TypeScript |

## MetricFlow
Metric definitions in YAML (semantic models, entities, measures, dimensions). The **dbt MCP server's semantic-layer tools rely on dbt platform APIs** (dbt Cloud), not local MetricFlow, per Atlan and a Medium author who wrote a custom MCP server to bridge dbt Core. So agent access on a free stack needs custom glue. Needs a dbt project first.

## Malloy
Modeling language (by Lloyd Tabb, Looker founder; Linux Foundation project per Credible) that compiles to SQL; **Malloy Publisher** (MIT, maintained by Credible, a venture-backed company) serves models over REST and MCP, starts on DuckDB examples with `npx @malloy-publisher/server`. Fastest path to a "semantic layer + MCP" on local files/DuckDB.

## Fit
Both are metric/query layers: no object editing, Actions, or audit. Malloy+DuckDB suits the hackathon CSVs well; MetricFlow suits teams already on dbt.

## Verdict
Optional. Malloy Publisher is worth a 20-minute look if the agent needs governed analytic queries; otherwise SQL views.

## Open questions
- Production readiness of Publisher (seed funding stage startup, July 2026 per Dot blog). Not hands-on tested.
