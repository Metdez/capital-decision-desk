---
title: Hyperdrive
type: concept
domain: platform
confidence: HIGH
sources: [https://developers.cloudflare.com/hyperdrive/, https://developers.cloudflare.com/hyperdrive/platform/limits/, https://developers.cloudflare.com/workers/platform/pricing/]
related: [workers.md, d1.md, workers-vpc-mesh.md]
updated: 2026-12-05
---

# Hyperdrive

**What:** Connection pooling and query caching for existing Postgres or MySQL databases (AWS, GCP, Azure, Supabase, Neon, PlanetScale, CockroachDB, Timescale) from Workers. GA. Default-on caching of popular reads.
**Limits:** 10 configs Free / 25 Paid; query max 60 s; cached response max 50 MB.
**Pricing:** included in Free (100k queries/day) and Paid (unlimited queries); no extra fee.

## Use for us
If we choose Postgres/PostGIS (spatial joins for bridge locations vs school catchments) hosted at Neon/Supabase/PlanetScale, Hyperdrive makes it fast from the Worker. Otherwise skip.

## Open questions
- Does Hyperdrive support PostGIS types transparently? (pass-through expected, unverified)
