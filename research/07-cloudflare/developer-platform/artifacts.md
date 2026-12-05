---
title: Artifacts (Git-compatible versioned storage)
type: concept
domain: platform
confidence: MEDIUM
sources: [https://developers.cloudflare.com/artifacts/, https://developers.cloudflare.com/artifacts/platform/pricing/, https://blog.cloudflare.com/birthday-week-2026-wrap-up]
related: [sandbox-sdk.md, workers-builds-ci.md]
updated: 2026-12-05
---

# Artifacts

**What:** Create repos programmatically (Workers binding, REST, standard Git clients), import/fork, store versioned file trees, per-agent-session repos; Workers Builds integration. Open beta (Oct 2026). Paid only: 10,000 ops/month incl. then $0.15 per 1,000; 1 GB incl. then $0.50/GB-month.

## Use for us
Version agent-generated analyses, prompts and ontology definitions (ontology-as-code) with a diff trail for audit. Optional.

## Open questions
- Size/rate limits (not retrieved).
