---
title: Vault hygiene scan (links, frontmatter, Open questions)
type: council
domain: cross
confidence: HIGH
sources: [../CONVENTIONS.md]
related: [verification.md, contradictions.md, ../CONVENTIONS.md]
updated: 2026-12-05
---

# Vault hygiene

Scanned every `.md` under `research/` (370 files at scan time, other agents were still writing 06 and 07). Script checks: markdown links `[text](path)` outside code spans and code fences, relative targets only (anchors stripped, http/mailto skipped); frontmatter block present with `title`, `type`, `confidence`, `updated`; `type` in the CONVENTIONS list; an `## Open questions` heading; a `README.md` in every folder that holds `.md` files. Other agents' files were not changed.

## Counts

| Check | Result |
|---|---|
| Markdown files scanned | 370 |
| **Broken relative body links** | **10** (9 in 07-cloudflare, 1 in 06-council) |
| Missing frontmatter | 0 |
| Missing a required key | 1 (`CONVENTIONS.md` has no `confidence`; it is `type: meta`, acceptable) |
| Invalid `type` value | 0 (`meta` is used only by CONVENTIONS) |
| Missing `## Open questions` | 1 (`CONVENTIONS.md`, a meta file) |
| Folders with `.md` but no `README.md` | 5 |
| Broken paths inside frontmatter `related:` (extra check) | 37 (19 in 07-cloudflare, 7 in 03-open-source, 3 each in 05-design, 02-palantir, 06-council, 2 in 04-domain) |

## Broken body links

| File | Target that does not exist |
|---|---|
| `07-cloudflare/platform-fit/application-services.md` | `./fit-for-our-stack.md` |
| `07-cloudflare/platform-fit/public-sector-compliance.md` | `./pricing-and-free-tiers.md` |
| `07-cloudflare/developer-platform/durable-objects.md` | `d1.md` |
| `07-cloudflare/developer-platform/workers.md` | `../ai/README.md` |
| `07-cloudflare/developer-platform/workers.md` | `workers-vpc-mesh.md` |
| `07-cloudflare/developer-platform/workers.md` | `hyperdrive.md` |
| `07-cloudflare/developer-platform/workers.md` | `../platform-fit/README.md` |
| `07-cloudflare/developer-platform/containers.md` | `../../03-open-source/README.md` |
| `07-cloudflare/developer-platform/containers.md` | `r2.md` |
| `06-council/risks-and-pitfalls.md` | `./gov-adoption-checklist.md` |

All ten look like files still being written (07-cloudflare is in progress; `gov-adoption-checklist.md` is another council agent's pending file), not typos. Re-run before the vault is frozen. A re-scan a few minutes later (406 files) gave 19 broken links (17 in 07-cloudflare, 2 in 06-council pointing at the pending `unified-ontology.md`): the count grows while agents write, and this review's three files pass. **01-data, 02-palantir, 03-open-source, 04-domain and 05-design have zero broken body links.**

## Folders without a README hub

- `04-domain/external-data/bridges`
- `04-domain/external-data/schools`
- `07-cloudflare/platform-fit`
- `07-cloudflare/developer-platform`
- `06-council` (this folder, until the council hub is written)

## Vault-level gaps (outside the per-file checks)

- No `README.md` at `01-data/`, `02-palantir/`, `03-open-source/`, `04-domain/` and none at the vault root, and no `SUMMARY.md`, though CONVENTIONS lists them as hubs. Frontmatter `related:` entries and 07-cloudflare links point at `../README.md`, `../../02-palantir/README.md` and `../03-open-source/README.md`; these are the most common missing targets in the 37 frontmatter hits.
- `confidence: LOW` files exist (9); the CONVENTIONS rule says unverified items lower confidence, which these follow.

## Open questions
- Who owns the missing top-level hubs and the root `README.md` / `SUMMARY.md`?
- Should frontmatter `related:` paths be link-checked in CI, since 37 are already dangling?
