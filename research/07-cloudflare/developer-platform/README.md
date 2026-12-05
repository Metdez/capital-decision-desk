---
title: Cloudflare developer platform (hub)
type: hub
domain: platform
confidence: MEDIUM
sources: [https://developers.cloudflare.com/llms.txt, https://blog.cloudflare.com/birthday-week-2026-wrap-up, https://blog.cloudflare.com/agents-week-in-review]
related: [../README.md, ../ai/README.md, ../platform-fit/README.md]
updated: 2026-12-05
---

# Developer platform

Sister folders: [../ai/README.md](../ai/README.md), [../platform-fit/README.md](../platform-fit/README.md). Table of everything: [catalog.md](catalog.md).

**Compute:** [workers.md](workers.md), [python-workers.md](python-workers.md), [workers-static-assets.md](workers-static-assets.md) (+Pages), [containers.md](containers.md), [sandbox-sdk.md](sandbox-sdk.md), [dynamic-workers.md](dynamic-workers.md), [workers-for-platforms.md](workers-for-platforms.md), [durable-objects.md](durable-objects.md), [workflows.md](workflows.md), [cron-triggers.md](cron-triggers.md)
**Messaging:** [queues.md](queues.md), [k2.md](k2.md)
**Storage/data:** [d1.md](d1.md), [r2.md](r2.md), [r2-data-migration.md](r2-data-migration.md), [basin.md](basin.md), [kv.md](kv.md), [hyperdrive.md](hyperdrive.md), [analytics-engine.md](analytics-engine.md), [artifacts.md](artifacts.md), [secrets-store.md](secrets-store.md), [flagship.md](flagship.md), [agent-memory.md](agent-memory.md)
**Media:** [images.md](images.md), [stream.md](stream.md), [realtime-moq.md](realtime-moq.md)
**App services:** [email-service.md](email-service.md), [browser-run.md](browser-run.md), [access-internal-tools.md](access-internal-tools.md)
**Dev tooling/ops:** [workers-tooling.md](workers-tooling.md), [workers-builds-ci.md](workers-builds-ci.md), [observability.md](observability.md), [workers-vpc-mesh.md](workers-vpc-mesh.md), [other-new-products.md](other-new-products.md)

## Recommended minimal stack for our build
Workers (API + static UI) + D1 (Objects/Links) + R2 (PDFs, Parquet) + Durable Objects (per-object action state) + Workflows (human approval) + Access (gate) + Observability/Analytics Engine (audit), with Containers/Sandbox only for heavy parsing.

## Open questions
- Which products are beta vs GA is unclear on several new products (see catalog).
