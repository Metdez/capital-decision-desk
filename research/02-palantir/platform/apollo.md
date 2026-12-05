---
title: Apollo (continuous delivery and deployment)
type: concept
domain: platform
confidence: MEDIUM
sources: [https://www.palantir.com/docs/apollo/core/overview/, https://www.palantir.com/docs/apollo/core/how-apollo-works/, https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm]
related: [architecture-overview.md, security-model.md]
updated: 2026-12-05
---

# Apollo

Palantir's continuous-delivery platform managing infrastructure and zero-downtime upgrades across hundreds of services; one of three layers (Apollo, Foundry, AIP) of the "Enterprise Operating System" ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)).

Hub-and-spoke ([overview](https://www.palantir.com/docs/apollo/core/overview/), [how it works](https://www.palantir.com/docs/apollo/core/how-apollo-works/)):
- **Hub** holds the **Orchestration Engine**, product catalog, release channels and environment settings; changes to settings go through change management and approval.
- **Spoke** environments run a control-plane **agent** that reports state (versions, config, liveness, telemetry) and polls for **Plans**.
- No fixed target state: entities are defined as a Product plus a **Release Channel**; the engine proposes Plans that satisfy **Constraints** (preconditions) and issues them to agents, which execute and report back.
Relevance for a hackathon: none to build; the analog is Helm/Argo CD GitOps.

## Open-source equivalent candidates
Argo CD, Flux, Helm, Kubernetes operators, Spinnaker, Renovate, Terraform/OpenTofu, Crossplane.

## Open questions
- Release-channel promotion rules and air-gapped operation details not read.
