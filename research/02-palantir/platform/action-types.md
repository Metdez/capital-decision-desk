---
title: Action types (rules, parameters, submission criteria, side effects, writeback, edit history)
type: concept
domain: platform
confidence: HIGH
sources: [https://www.palantir.com/docs/foundry/action-types/overview/, https://www.palantir.com/docs/foundry/action-types/rules/, https://www.palantir.com/docs/foundry/action-types/parameter-overview/, https://www.palantir.com/docs/foundry/action-types/submission-criteria/, https://www.palantir.com/docs/foundry/action-types/function-actions-overview/, https://www.palantir.com/docs/foundry/action-types/webhooks/, https://www.palantir.com/docs/foundry/action-types/action-log/, https://www.palantir.com/docs/foundry/object-edits/overview/, https://www.palantir.com/docs/foundry/api/ontology-resources/actions/apply-action/]
related: [ontology-core.md, functions.md, security-model.md, aip-logic.md, how-it-works-end-to-end.md]
updated: 2026-12-05
---

# Action types

## What
An **action** is "a single transaction that changes the properties of one or more objects", defined by an **action type**: parameters + rules + submission criteria + side effects ([overview](https://www.palantir.com/docs/foundry/action-types/overview/)). Changes commit to the Ontology and show in all apps; the same logic and validation is reused across Workshop, Object Views, APIs. Actions are the only way users (and AI agents) edit objects in OSv2 ([OSv2 changes](https://www.palantir.com/docs/foundry/object-backend/object-storage-v2-breaking-changes/)).

## Anatomy
- **Parameters**: typed inputs (object references, strings, dropdowns...). They are the interface between rules and apps; each can be exposed or hidden, user-editable or fixed, and can carry a value type for reusable validation ([parameters](https://www.palantir.com/docs/foundry/action-types/parameter-overview/)).
- **Rules** transform parameters into edits. Ontology rules create/modify/delete objects and links (1:1 and 1:N links are changed by editing the foreign-key property). The backend compiles multiple rules into one edit per object; deleting before add/modify, modifying before add, or creating twice in one submission is unsupported ([rules](https://www.palantir.com/docs/foundry/action-types/rules/)). Property values map from: a parameter, an object-parameter property, or a static value.
- **Submission criteria** (formerly validations): boolean conditions over user (groups, markings, orgs, attributes), parameters and object data; each root condition has its own failure message; testable in Ontology Manager. Docs warn against `NOT` on group/marking/org membership because scoped tokens may lack the attribute ([submission criteria](https://www.palantir.com/docs/foundry/action-types/submission-criteria/)).
- **Side effects**: notifications and webhooks. A *writeback webhook* runs before other rules and, if it fails, nothing changes (only one allowed); a *side-effect webhook* runs after the edits and may complete after the user sees success ([webhooks](https://www.palantir.com/docs/foundry/action-types/webhooks/)). Schedule rules can trigger builds ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)).
- **Function-backed actions**: logic expressed in a TypeScript/Python Ontology-edit function when declarative rules are not enough; subject to action and function limits ([function-backed](https://www.palantir.com/docs/foundry/action-types/function-actions-overview/)).

## Audit and history
- **Action log**: generates an object type (`[Log]`) recording each successful submission with chosen property values and a human-readable summary, so decisions are queryable data ([action log](https://www.palantir.com/docs/foundry/action-types/action-log/)).
- **Edit history** can be enabled per object type to log all edits ([action log](https://www.palantir.com/docs/foundry/action-types/action-log/)).
- Platform audit logs also record API calls (see [security-model.md](security-model.md)).

## Invocation
Workshop buttons/inline actions, Object Explorer bulk actions, Automate, AIP Logic/Chatbot tools, and REST: `POST /api/v1/ontologies/{ontologyRid}/actions/{actionApiName}/apply` with a `parameters` map ([API](https://www.palantir.com/docs/foundry/api/ontology-resources/actions/apply-action/)). OSv2 edits are visible immediately after the action completes.

## Why it matters for AI
Actions give a governed, validated, audited write path. An LLM proposes parameters; submission criteria and permissions still gate the write; AIP Logic edits are only persisted when called from an action or automation ([AIP Logic blocks](https://www.palantir.com/docs/foundry/logic/blocks/)).

## Open-source equivalent candidates
Temporal, Camunda/Zeebe, Postgres (transactions + triggers + audit tables), pgAudit, Debezium (change capture), Hasura Actions, FastAPI + Pydantic, JSON Schema, Open Policy Agent, Casbin, OpenFGA, Windmill, n8n.

## Open questions
- Exact atomicity/rollback semantics across multi-object edits plus webhooks beyond the statement above.
- Limits (max objects per action) not captured; check "action type limits" docs.
