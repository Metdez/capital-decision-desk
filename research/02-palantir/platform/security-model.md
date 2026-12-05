---
title: Security model (markings, roles, restricted views, purpose controls, propagation, audit)
type: concept
domain: platform
confidence: MEDIUM
sources: [https://www.palantir.com/docs/foundry/security/markings/, https://www.palantir.com/docs/foundry/security/access-control-propagation/, https://www.palantir.com/docs/foundry/security/restricted-views/, https://www.palantir.com/docs/foundry/security/audit-logs-overview/, https://palantir.com/docs/foundry/checkpoints/overview, https://palantir.com/docs/foundry/security/data-protection-and-governance, https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm, https://www.palantir.com/docs/foundry/action-types/submission-criteria/]
related: [action-types.md, osdk-and-apis.md, llm-grounding-ontology-as-tools.md, data-lineage-and-builds.md]
updated: 2026-12-05
---

# Security model

## Two families ([propagation](https://www.palantir.com/docs/foundry/security/access-control-propagation/))
- **Mandatory controls** (organizations, **markings**, classification-based access control): enforced regardless of role or app logic; they **propagate through derivation** so no derived artifact can expose data to a user lacking the marking.
- **Discretionary controls**: **roles** (Owner, Editor, Viewer, Discoverer) granted on Projects (the main security boundary), plus row/column controls.

## Markings ([markings](https://www.palantir.com/docs/foundry/security/markings/))
Conjunctive (a user needs every marking, boolean AND). Inherited along the file hierarchy and via data dependencies, so downstream datasets keep them unless explicitly removed. Removing needs the marking's Expand Access permission, which Owner role alone does not grant. Best practice: markings plus resource roles (eligibility plus need).

## Row/column controls
**Restricted views** filter rows by granular policies comparing user attributes to columns; **object security policies** and **property security policies** apply at the ontology level ([restricted views](https://www.palantir.com/docs/foundry/security/restricted-views/)). Critical caveat repeated across docs: they filter reads only, and "do not extend to functions, actions, AIP Logic, OSDK responses, writeback operations, or exports". Pair with markings/CBAC for downstream protection.

## Purpose-based access
**Checkpoints** prompts users for a justification before sensitive actions (60+ integrated action types, including granting marking access); justifications are recorded for admin review, and have been used for in-workflow justification of AI-suggested decisions ([Checkpoints](https://palantir.com/docs/foundry/checkpoints/overview), [governance](https://palantir.com/docs/foundry/security/data-protection-and-governance), [Palantir blog](https://blog.palantir.com/how-palantirs-strategic-privacy-investments-enable-future-customer-success-21f5cb4c15ee)). A dedicated page named "purpose-based access controls" returned 404 in my fetch; treat "purpose-based" as Checkpoints plus markings tied to purposes (Privacy whitepaper wording: [PDF](https://www.palantir.com/assets/xrfr7uokpv1b/6pey1VnYHULqeggNbPKqP0/9f577de3e3dfb9fc031bd75dc7526517/Palantir_Privacy_and_Governance_Whitepaper__1_.pdf)).

## Action-level security
Submission criteria can gate actions on groups, markings, orgs and user attributes ([submission criteria](https://www.palantir.com/docs/foundry/action-types/submission-criteria/)).

## Audit logs
Schema `audit.3`: events named PRODUCT_ENDPOINT_NAME in caps, with categories, entities, origin(s) (spoofable), org id, and user id; categories describe actions on core concepts (e.g. dataLoad), so security analysts can build product-agnostic monitoring ([audit logs](https://www.palantir.com/docs/foundry/security/audit-logs-overview/)). Logs are exportable to datasets via audit APIs ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)).

## Also
Encryption at rest/in transit, SSO/MFA (SAML), AD integration, retention policies, sensitive data scanning ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)).

## Open-source equivalent candidates
Keycloak, Authentik, Ory Kratos/Keto, OpenFGA, SpiceDB, Open Policy Agent, Casbin, Cerbos, PostgreSQL row-level security, Apache Ranger, Vault, OpenTelemetry + Loki/OpenSearch (audit sink), pgAudit.

## Open questions
- Exact role-to-permission mapping and how organizations differ from markings in practice were summarized from secondary pages; the roles page 404'd.
- No evidence on marking propagation through Ontology objects (vs datasets) beyond the propagation page.
