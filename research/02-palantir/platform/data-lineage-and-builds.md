---
title: Data lineage and the build system
type: concept
domain: platform
confidence: MEDIUM
sources: [https://www.palantir.com/docs/foundry/data-lineage/overview/, https://www.palantir.com/docs/foundry/data-integration/builds/, https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm, https://www.palantir.com/docs/foundry/security/markings/]
related: [datasets-transactions-branching.md, pipeline-builder-and-transforms.md, security-model.md]
updated: 2026-12-05
---

# Data lineage and builds

## Builds
A **build** computes new versions of datasets. It is made of **jobs**; a job computes one or more outputs (multi-output jobs always update together). A **JobSpec** defines how to build a job (InputSpecs declaring input datasets and views plus the logic) and is published when transform logic is committed. **Schedules** run builds over time; the Builds app shows live logs ([builds](https://www.palantir.com/docs/foundry/data-integration/builds/)).

## Lineage
Data Lineage is an interactive tool giving "a holistic view of how data flows through the platform" ([lineage](https://www.palantir.com/docs/foundry/data-lineage/overview/)). The platform summary says the platform maintains complete lineage of how every dataset was produced and by what logic, and **Workflow Lineage** adds execution history (seven days), trace views across functions, actions and LLM calls ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)). Lineage also drives security: markings propagate along data dependencies ([markings](https://www.palantir.com/docs/foundry/security/markings/)).

## Rebuild notes
Capture dependencies at registration time (input to output edges), not by log scraping, so you can both visualize and propagate permissions.

## Open-source equivalent candidates
OpenLineage, Marquez, OpenMetadata, DataHub, Dagster asset graph, dbt docs lineage, Apache Atlas, Amundsen, OpenTelemetry (traces).

## Open questions
- The lineage page body was truncated in extraction; UI features (colour-by-status, impact analysis) unverified.
