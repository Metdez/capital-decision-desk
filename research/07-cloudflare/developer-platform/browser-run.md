---
title: Browser Run (formerly Browser Rendering)
type: concept
domain: platform
confidence: HIGH
sources: [https://developers.cloudflare.com/browser-run/, https://developers.cloudflare.com/browser-run/pricing/, https://developers.cloudflare.com/browser-run/limits/, https://developers.cloudflare.com/browser-run/quick-actions/crawl-endpoint/, https://blog.cloudflare.com/agents-week-in-review]
related: [workers.md, ../ai/README.md]
updated: 2026-12-05
---

# Browser Run

**What:** Headless Chrome on Cloudflare's network: Quick Actions (REST: screenshot, PDF, markdown, JSON extraction, `/crawl`), Puppeteer, Playwright (Cloudflare fork), CDP, Stagehand/Playwright MCP. Agents Week 2026 added Live View, Human in the Loop, session recordings, 4x concurrency. Free and Paid.

**`/crawl`:** async crawl jobs (`render:true` headless, `render:false` plain fetch run on Workers, not billed during beta); max 7-day job; Free 5 jobs/day and 100 pages/crawl.
**Limits:** Free 10 browser-min/day, 3 concurrent, 1 new browser per 20 s, 60 s idle timeout. **Pricing:** Paid 10 hours/month incl. then $0.09/hour; 10 concurrent browsers averaged incl. then $2 each.

## Use for us
Scrape MassDOT/BPS pages and PDF links for extra public data ([../../04-domain/README.md](../../04-domain/README.md)); `/crawl` returns markdown/JSON.

## Open questions
- Robots/ToS of target sites (MassDOT).
