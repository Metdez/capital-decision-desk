---
title: R2 Super Slurper and Sippy
type: concept
domain: platform
confidence: MEDIUM
sources: [https://developers.cloudflare.com/r2/data-migration/]
related: [r2.md]
updated: 2026-12-05
---

# Super Slurper and Sippy

**Super Slurper:** bulk migration from other cloud providers into R2. **Sippy:** incremental, lazy migration that populates the bucket as objects are requested. Source: https://developers.cloudflare.com/r2/data-migration/. Pricing and limits not retrieved (migration itself believed free apart from R2 ops; unverified).

## Use for us
Not relevant: our data is local files/small downloads. Just `wrangler r2 object put` or S3 sync.

## Open questions
- None.
