---
title: Cloudflare Containers
type: concept
domain: platform
confidence: HIGH
sources: [https://developers.cloudflare.com/containers/pricing/, https://developers.cloudflare.com/containers/platform-details/limits/, https://blog.cloudflare.com/faster-agent-sandboxes, https://developers.cloudflare.com/workers/ci-cd/builds/]
related: [sandbox-sdk.md, durable-objects.md, workers.md, dynamic-workers.md]
updated: 2026-12-05
---

# Containers

**What:** Run any Linux container image (microVM, own kernel) on demand, controlled by a Worker and a Durable Object that supervises it. Scales to zero; billed per 10 ms active. Sandbox containers use the Durable Object scheduling policy, described as public beta in the Sandbox docs. Birthday Week 2026 rebuild added faster startup, flexible image/instance selection, scheduling controls and filesystem snapshots (https://blog.cloudflare.com/faster-agent-sandboxes).

## Instance types (docs)
lite 1/16 vCPU 256 MiB 2 GB; basic 1/4 vCPU 1 GiB 4 GB; standard-1 1/2 vCPU 4 GiB 8 GB; standard-2 1 vCPU 6 GiB 12 GB; standard-3 2 vCPU 8 GiB 16 GB; standard-4 4 vCPU 12 GiB 20 GB. Custom types allowed (min 1/16 vCPU, 256 MiB, 2 GB).

## Limits
Per account: 1,500 concurrent vCPU, 6 TiB concurrent memory, 30 TB concurrent disk, 50 GB total image storage; outbound HTTP body 100 MiB default.

## Pricing
Workers Paid only (no Free). Included monthly: 25 GiB-hours memory, 375 vCPU-minutes, 200 GB-hours disk; then $0.0000025/GiB-s, $0.000020/vCPU-s, $0.00000007/GB-s. Egress $0.025/GB NA+EU (1 TB included), $0.05 Oceania/Korea/Taiwan, $0.04 elsewhere (500 GB included).

## Use for us
Run what an isolate cannot: DuckDB/GeoPandas over the 330 MB CSVs, PDF OCR/layout parsing for the ~170 PDFs, a Postgres/PostGIS or open-source ontology server (see [../../03-open-source/README.md](../../03-open-source/README.md)). Container is stateless-by-default; persist to [r2.md](r2.md) or snapshots.

## Open questions
- Is the Durable Object scheduling policy now GA? Cold-start time for a 1 GB image?
- Can a container mount R2 directly (FUSE) or must we copy?
