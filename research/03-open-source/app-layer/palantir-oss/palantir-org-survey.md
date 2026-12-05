---
title: Palantir GitHub org survey (UI/app relevance)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/palantir, https://github.com/palantir/blueprint, https://github.com/palantir/osdk-ts]
related: [README.md, blueprint.md, osdk-ts.md, ../recommendation.md]
updated: 2026-12-05
---

# Palantir org survey

Listed with `gh api orgs/palantir/repos` on 2026-12-05 (top 45 by stars checked).

| Repo | Stars | Licence | Relevance to the app layer |
|---|---|---|---|
| [blueprint](https://github.com/palantir/blueprint) | 22,261 | Apache-2.0 | The only repo that matters for building a Foundry-looking UI. See [blueprint.md](blueprint.md). |
| [plottable](https://github.com/palantir/plottable) | 3,136 | MIT | D3 chart library; skip, see [plottable.md](plottable.md). |
| [osdk-ts](https://github.com/palantir/osdk-ts) | 118 | no LICENSE file; package.json says Apache-2.0 | Needs a real Foundry stack. See [osdk-ts.md](osdk-ts.md). |
| [foundry-platform-python](https://github.com/palantir/foundry-platform-python) / [foundry-platform-typescript](https://github.com/palantir/foundry-platform-typescript) | 215 / 35 | Apache-2.0 / none reported | Foundry REST clients; no use offline. |
| [conjure](https://github.com/palantir/conjure) | 499 | Apache-2.0 | API definition language used in Foundry services; useful idea (typed API contracts) but not for a 1-day build. |
| policy-bot, bulldozer, go-githubapp | 1,091 / 817 / 450 | Apache-2.0 | Git-review automation. Interesting only as a model of "approval policy as code" (unverified fit). |
| terraform-provider-palantir-foundry | 25 | NOASSERTION | Infra only. |

Not found as public repos: Workshop, Object Explorer, Vertex, Quiver, Contour, Map. Foundry's application layer itself is closed source. `palantir/osdk-python` and `palantir/foundry-dev-tools` returned 404 on the GitHub API.

Foundry's use of Blueprint is common knowledge from Palantir docs but I did not re-verify that claim in this pass (unverified).

## Open questions

- Is there an OSDK-compatible mock server we could use to demo the OSDK shape locally? Not found.
