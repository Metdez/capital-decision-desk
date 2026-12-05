---
title: OSDK TypeScript (osdk-ts) repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/palantir/osdk-ts]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# OSDK TypeScript (osdk-ts)

**Verdict: STUDY, do not depend** (fit 2/5)

| Field | Value |
|---|---|
| Repo | [palantir/osdk-ts](https://github.com/palantir/osdk-ts) |
| Stars | 118 (GitHub API, 2026-12-05) |
| Licence | Apache-2.0 (per packages/client/package.json; repo has no LICENSE file detected by the GitHub API) |
| Last push | 2026-12-05 |
| Language | TypeScript |
| Licence flag | License metadata inconsistent: GitHub API reports none |
| Palantir analogue | Typed client for Foundry's Ontology (objects, links, actions) from a web app |

## What it is

Client library for talking to a real Palantir Foundry stack's Ontology; README says 'To get started, visit the developer console application on your Foundry stack'. Useful only as a design reference for how a typed Object/Link/Action SDK should look (generated types, `client(Object).where().fetchPage()`, `applyAction`). It needs a Foundry backend, so it cannot run on hackathon data.

## Risks and caveats

Hard dependency on Palantir hosted APIs. Copy the API shape, not the code.

Stars, licence, push date and archived status were read with `gh api repos/palantir/osdk-ts` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
