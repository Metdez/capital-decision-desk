---
title: Workers Builds (CI/CD) and Previews
type: concept
domain: platform
confidence: MEDIUM
sources: [https://developers.cloudflare.com/workers/ci-cd/builds/, https://blog.cloudflare.com/cloudflare-developer-platform-keeps-getting-better-faster-and-more-powerful]
related: [workers-tooling.md, artifacts.md]
updated: 2026-12-05
---

# Workers Builds

**What:** Git-connected builds (GA since Birthday Week 2025): production-branch builds create a version, preview branches create Preview URLs, automatic PRs from "autoconfig" for existing projects, Artifacts repos as a source. For Workers with Containers, use `wrangler deploy` on production (preview `versions upload` does not update containers). Build quotas not retrieved.

## Use for us
Push to GitHub -> auto preview URL for the demo. Optional.

## Open questions
- Build minutes quota.
