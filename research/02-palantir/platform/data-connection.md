---
title: Data Connection (ingestion)
type: concept
domain: platform
confidence: MEDIUM
sources: [https://www.palantir.com/docs/foundry/data-connection/overview/, https://www.palantir.com/docs/foundry/data-connection/set-up-source/, https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm, https://www.palantir.com/docs/foundry/data-integration/datasets/]
related: [datasets-transactions-branching.md, pipeline-builder-and-transforms.md, security-model.md]
updated: 2026-12-05
---

# Data Connection

## What
The ingestion layer: a **source** (connector config + credentials, ideally one Project per source for clean permissioning) plus **syncs** that pull specific data in ([set up a source](https://www.palantir.com/docs/foundry/data-connection/set-up-source/)). Sync kinds: batch (to datasets), streaming (streams), CDC (streams with changelog metadata), media syncs (media sets); scheduled or manual. **Listeners** let external systems push in: HTTPS webhooks, WebSockets, email-to-media-set ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)). Foundry-to-Foundry connector exists.

## Philosophy
Ingest "as-is" from the rawest source with minimal pre-processing, so the branched, version-controlled pipeline is the single record of every change from raw data to Ontology. Automatic retries, small-batch pulls, and health monitoring reduce corrupt loads ([overview](https://www.palantir.com/docs/foundry/data-connection/overview/)). File syncs choose a transaction type (snapshot/append/update) which determines incrementality ([datasets](https://www.palantir.com/docs/foundry/data-integration/datasets/)).

## Open-source equivalent candidates
Airbyte, Meltano/Singer, dlt, Apache NiFi, Debezium, Kafka Connect, Apache Camel, Benthos/Redpanda Connect, rclone, Apache Hop.

## Open questions
- Full connector catalog and agent-worker (on-prem) networking details not read.
- Rate/volume limits per sync not checked.
