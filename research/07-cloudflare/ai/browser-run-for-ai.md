---
title: Browser Run (formerly Browser Rendering) for AI - Quick Actions, sessions, human handoff
type: concept
domain: platform
confidence: HIGH
sources:
  - https://developers.cloudflare.com/browser-run/
  - https://developers.cloudflare.com/browser-run/pricing/
  - https://developers.cloudflare.com/browser-run/limits/
  - https://developers.cloudflare.com/browser-run/quick-actions/json-endpoint/
  - https://developers.cloudflare.com/browser-run/features/human-in-the-loop/
  - https://developers.cloudflare.com/browser-run/features/webmcp/
  - https://developers.cloudflare.com/agents/tools/browser/
related:
  - ./markdown-conversion.md
  - ./agents-sdk.md
  - ./ai-search.md
  - ./README.md
  - ../developer-platform/README.md
updated: 2026-12-05
---

# Browser Run for AI

Headless Chrome on Cloudflare; docs path is now `/browser-run/` (the product was called Browser Rendering; the REST API reference still uses `browser_rendering`) ([index](https://developers.cloudflare.com/browser-run/llms.txt)).

## Modes

| Mode | Endpoints / tools | Billing |
|---|---|---|
| **Quick Actions** (HTTP, no code) | `/content` (rendered HTML), `/markdown`, `/json` (AI extraction with a prompt or JSON schema; default model `@cf/meta/llama-3.3-70b-instruct-fp8-fast`, so Workers AI usage applies), `/crawl`, `/scrape` (CSS selectors), `/links`, `/screenshot`, `/pdf`, `/snapshot`, `/accessibilityTree` | browser hours only |
| **Browser Sessions** | Puppeteer, Playwright, Chrome DevTools Protocol, custom scripts, Stagehand, Playwright MCP server, CDP-over-MCP for coding agents | browser hours + concurrent browsers |
| **Agent tool** | Agents SDK browser tool keeps tabs, cookies and logins between turns ([browser tool](https://developers.cloudflare.com/agents/tools/browser/)) | same |
| **Kitesurf** | stateless agent-first browser on Workers | separate pricing |

Sources: [json endpoint](https://developers.cloudflare.com/browser-run/quick-actions/json-endpoint/), [index](https://developers.cloudflare.com/browser-run/llms.txt).

## Agent-relevant features

- **Human in the Loop:** the script calls `Cloudflare.getLiveView`, sends `Cloudflare.handoff` with instructions, waits for `Cloudflare.handoffComplete` (operator marks Done/Failed in Live View) - for logins, MFA, sensitive entry ([HITL](https://developers.cloudflare.com/browser-run/features/human-in-the-loop/)).
- **Guardrails** restrict outbound hostnames; **Outbound Workers** route/inspect requests; **Session recording** and Live View for debugging ([index](https://developers.cloudflare.com/browser-run/llms.txt)).
- **WebMCP:** pages expose structured tools via `document.modelContext`; experimental, Chrome lab sessions or Kitesurf ([WebMCP](https://developers.cloudflare.com/browser-run/features/webmcp/)).

## Pricing and limits

Workers Free: 10 browser-minutes per day, 3 concurrent browsers, 1 Quick Action request per 10 s, /crawl 5 jobs/day and 100 pages max. Workers Paid: 10 browser hours/month included then $0.09/hour; 10 concurrent browsers included then $2.00 per additional browser; up to 200 concurrent by default ([pricing](https://developers.cloudflare.com/browser-run/pricing/), [limits](https://developers.cloudflare.com/browser-run/limits/)).

## Fit for us

Not core. Use for (a) pulling public pages and PDFs for [04-domain public data](../../04-domain/README.md) (MassDOT portals, bid tabs), via `/crawl` + `/markdown`; (b) screenshots/PDF export of our own dashboard for reports; (c) driving a gov web form with human handoff. Respect robots.txt: Browser Run has its own robots.txt/sitemap handling page ([reference](https://developers.cloudflare.com/browser-run/reference/robots-txt/)) - content not read.

## Open questions

- Does Browser Run `/pdf` or any endpoint convert PDF pages to images (for scanned-report vision)? The `/pdf` endpoint generates PDFs from HTML; reverse direction not documented.
- Browser Run's user agent and whether state websites block it.
