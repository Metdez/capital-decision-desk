---
title: "Repo eval: Palantir OSDK and Foundry API emulators"
type: repo-eval
domain: platform
confidence: LOW
sources: [https://github.com/palantir/osdk-ts, https://github.com/palantir/foundry-platform-python, https://github.com/przyval/openfoundry, https://github.com/smilebank7/OpenFoundry, https://github.com/u485349-coder/OpenFoundry]
related: [comparison.md, recommendation.md, ../../02-palantir/README.md]
updated: 2026-12-05
---

# Palantir's own OSS and "OpenFoundry" lookalikes

## Palantir's published client code
- `palantir/osdk-ts`: 118 stars, `package.json` says Apache-2.0 (GitHub shows no detected license), pushed 2026-12-05, TypeScript. Includes `foundry-sdk-generator`, `generator`, `react-components`, `ontology-explorer-*`. This is a **client** for Foundry's Ontology API; it does not run without a Foundry stack.
- `palantir/foundry-platform-python`: 215 stars, Apache-2.0, pushed 2026-12-04, Python. Same: client only.

Useful as a **design reference** for what a generated Ontology SDK looks like (typed object types, object sets, actions), not as infrastructure.

## Third-party "OpenFoundry" repos (name collision, several unrelated projects)
| Repo | Stars | License | Note |
|---|---|---|---|
| przyval/openfoundry | 44 | Apache-2.0 | Local emulator of Foundry API endpoints (ontology, objects, actions, ObjectSet loadObjects with 7 set types, aggregations, linked objects via searchAround, mock AIP chat). Postgres optional. Pest-control sample only; anonymous-looking author. Interesting for running real OSDK code locally; unverified fidelity. |
| smilebank7/OpenFoundry | 7 | Apache-2.0 | Phase 0 architecture docs: Trino + OPA + Keycloak + MinIO, "Foundry feature map". Skeleton only. |
| u485349-coder/OpenFoundry | 183 | none detected | Marketing README, Rust + Svelte claimed, license unclear. Avoid. |
| Shamdon/openfoundry, CapTrix/openfoundry | 14, 1 | AGPL-3.0 | Tiny, AGPL. Avoid for government adoption. |

## Verdict
Do not build on these. Mine przyval/openfoundry's ObjectSet and SearchJsonQuery operator list as a spec for the query surface in [patterns.md](patterns.md).

## Open questions
- Does przyval/openfoundry actually pass the real `@osdk/client` against its gateway? Not tested.
