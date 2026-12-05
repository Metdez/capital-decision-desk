---
title: Workers Static Assets and Pages
type: concept
domain: platform
confidence: HIGH
sources: [https://developers.cloudflare.com/workers/static-assets/, https://developers.cloudflare.com/pages/, https://developers.cloudflare.com/pages/platform/limits/, https://developers.cloudflare.com/workers/platform/pricing/]
related: [workers.md, workers-tooling.md, workers-builds-ci.md]
updated: 2026-12-05
---

# Static Assets and Pages

**Workers Static Assets (GA):** upload HTML/CSS/JS/images with the Worker version; served from Cloudflare cache; **requests to static assets are free and unlimited** (pricing page). 20,000 files / 25 MiB each on Free, 100,000 files on Paid. `_headers` (100 rules) and `_redirects` (2,100) supported. Frameworks supported via guides; Vite plugin for React, TanStack Start, React Router v8.

**Pages:** Git/direct-upload static + Pages Functions. The Pages docs now say "For new static and full-stack applications, use Cloudflare Workers" and give a migration guide (https://developers.cloudflare.com/pages/). Limits: Free 500 builds/month, 1 concurrent build, 20-minute build timeout, 20,000 files, 25 MiB per file, 100 custom domains (https://developers.cloudflare.com/pages/platform/limits/). Pages Functions bill as Workers.

## Use for us
Host the React/Next-style UI (map, ontology explorer, approval inbox) as static assets in the same Worker as the API: free asset serving, one deploy. Prefer Workers over Pages for new work.

## Open questions
- Is Pages formally deprecated, or only de-emphasised? (docs wording only says "start with Workers").
