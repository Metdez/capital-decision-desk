---
title: End-to-end walk-through, bridge inspection PDF to approved repair
type: case-study
domain: bridges
confidence: MEDIUM
sources: [https://www.palantir.com/docs/foundry/pipeline-builder/pipeline-builder-llm/, https://www.palantir.com/docs/foundry/action-types/overview/, https://www.palantir.com/docs/foundry/logic/blocks/, https://www.palantir.com/docs/foundry/automate/overview/, https://www.palantir.com/docs/foundry/workshop/overview/, https://www.palantir.com/docs/foundry/action-types/action-log/, https://www.palantir.com/docs/foundry/security/audit-logs-overview/]
related: [architecture-overview.md, ontology-core.md, action-types.md, aip-logic.md, workshop.md, security-model.md]
updated: 2026-12-05
---

# End to end: a bridge inspection report becomes an approved repair

Illustrative mapping. Each component is verified in Palantir docs; the scenario itself (and any "Bridge"/"Inspection" data) is hypothetical, not a Palantir example. Provenance: treat all figures as SIMULATED.

| # | Step | Foundry / AIP component | Detail |
|---|---|---|---|
| 1 | A PDF inspection report arrives (email, SFTP, upload) | **Data Connection** source + sync, or an email/HTTPS **listener** into a media set | Ingested "as-is" into a dataset/media set as a transaction ([data-connection.md](data-connection.md)) |
| 2 | PDF parsed into fields (BIN, date, deck/superstructure/substructure ratings, notes) | **Pipeline Builder** (LLM node and parsing) or **Code Repositories** Python transform | LLM-node results cached by row hash; build runs via a **Build** with a JobSpec; **Data Expectations** reject malformed ratings ([pipeline-builder-and-transforms.md](pipeline-builder-and-transforms.md)) |
| 3 | `Inspection` object created and linked to `Bridge` | **Ontology**: object type `Inspection` backed by the parsed dataset; **link type** Inspection to Bridge (many-to-one via bridge id foreign key) | **Funnel** indexes rows into the object database; **lineage** shows PDF to Inspection ([ontology-core.md](ontology-core.md)) |
| 4 | AI flags a worsening deck | **AIP Logic** function (or **Automate** + Logic) on new Inspection: *Query objects* tool pulls prior inspections of the linked Bridge; *Call function* computes rating trend; LLM writes rationale | Output is a proposed `RepairRecommendation` or flag, staged, not applied; quality guarded by an **AIP Evals** suite ([aip-logic.md](aip-logic.md), [aip-evals.md](aip-evals.md)) |
| 5 | Automation triggers on the flag | **Automate**: condition "new high-priority Inspection flag" then effect = Logic function / notification to the engineer | ([automate.md](automate.md)) |
| 6 | Engineer reviews | **Workshop** app: Object Table of flagged bridges, detail panel with the PDF, rating history chart, **Map** widget; optional **AIP Chatbot** for questions ([workshop.md](workshop.md)) | Reads only what the user's markings/roles allow ([security-model.md](security-model.md)) |
| 7 | Engineer clicks "Approve repair" | **Action type** `ApproveRepair`: parameters (Bridge, scope, cost estimate, reason); **submission criteria** (user in Engineers group, cost under threshold or second approver); rules set `Bridge.repairStatus`, create `RepairProject`, link it; optional **Checkpoint** asks for justification | ([action-types.md](action-types.md)) |
| 8 | Writeback and side effects | Edits merged into the object (user edits applied immediately, persisted by Funnel); **writeback webhook** pushes the approval to the work-order or asset-management system; **notification** to the district | Materialization/writeback dataset available downstream |
| 9 | Audit trail | **Action log** object (who, when, which parameters, summary); optional **edit history**; platform **audit logs** (`audit.3`) and **Checkpoint** justification record | The decision is now data that future analyses and Evals can use ([action-types.md](action-types.md)) |

Loop closes: the `RepairProject` and approval objects feed dashboards (**Quiver**/**Contour**), the next AI run, and priority lists.

## Open-source mapping hint
PDF to Docling/Unstructured; Dagster/dbt for steps 1-3; Postgres for the ontology; LangGraph/PydanticAI + MCP for step 4; FastAPI actions with OpenFGA for step 7; audit table + OpenTelemetry for step 9; React + MapLibre for step 6.

## Open questions
- Whether Foundry's Pipeline Builder has a native PDF text-extraction node suitable for scanned inspection reports was not verified.
- Whether staged AI recommendations are best modelled as objects with a status property (our assumption) or Logic-staged edits.
