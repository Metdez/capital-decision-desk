---
title: Wrangler, cf CLI, C3 and the Vite plugin
type: concept
domain: platform
confidence: HIGH
sources: [https://developers.cloudflare.com/cf/, https://developers.cloudflare.com/workers/vite-plugin/, https://developers.cloudflare.com/workers/wrangler/]
related: [workers.md, workers-builds-ci.md]
updated: 2026-12-05
---

# Tooling

- **Wrangler:** CLI for Workers configured with `wrangler.jsonc`/`.toml` (dev, deploy, d1, r2, secrets, tail, `versions upload`).
- **`cf` CLI (new, Birthday Week 2026):** one CLI for the whole public API (2,900+ commands), `cloudflare.config.ts`, `cf dev/build/deploy`, `cf cli search`, `cf migrate` from Wrangler. Install `npm i -g cf`.
- **C3 (`npm create cloudflare@latest`):** project scaffolding with framework templates.
- **Vite plugin:** runs the Worker in local `workerd`, supports TanStack Start and React Router v8; Vite+ recommended for new projects; Vinext 1.0 runs Next.js on Vite.
- Local Explorer for local data debugging (Agents Week).

## Use for us
`npm create cloudflare@latest` + Vite plugin = fastest path to React UI + API Worker in one deploy.

## Open questions
- Is `cf` stable enough for a hackathon vs Wrangler (use Wrangler).
