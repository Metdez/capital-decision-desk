---
title: Palantir glossary (one line per term)
type: concept
domain: platform
confidence: MEDIUM
sources: [https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm, https://www.palantir.com/docs/foundry/ontology/overview/, https://www.palantir.com/docs/foundry/data-integration/datasets/, https://www.palantir.com/docs/foundry/security/markings/]
related: [README.md, architecture-overview.md]
updated: 2026-12-05
---

# Glossary

Definitions from the linked Palantir docs; entries marked (unverified) are from memory.

- **Action / Action type**: a user-initiated transaction on objects / its definition (parameters, rules, criteria, side effects).
- **Action log**: auto-generated object type recording each successful action submission.
- **AIP**: Palantir's AI Platform (Logic, Chatbot Studio, Evals, Assist).
- **AIP Assist**: in-platform LLM help bot trained on Palantir docs.
- **AIP Chatbot / Chatbot Studio (ex Agent Studio)**: LLM assistants with retrieval context and tools.
- **AIP Evals**: test suites for LLM-backed functions.
- **AIP Logic**: no-code builder for LLM-powered functions.
- **Apollo**: continuous delivery platform (hub and spokes, plans, constraints, release channels).
- **Application state**: chatbot variables that mirror app variables.
- **Automate**: conditions plus effects automation app.
- **Branch / Global branch**: parallel version of datasets, code, ontology, apps; global ones span apps and merge by proposal.
- **Build / Job / JobSpec**: computation of dataset versions / unit of work / its definition.
- **Checkpoints**: justification prompts before sensitive actions.
- **Classification-based access control (CBAC)**: mandatory control using classification labels.
- **Code Repositories**: web IDE on Git for transforms and functions.
- **Code Workbook / Code Workspaces**: legacy notebook app / Jupyter-RStudio environments.
- **Compute Modules**: bring-your-own-container compute.
- **Connector / Source / Sync**: integration type / configured connection / data pull.
- **Contour**: point-and-click table analytics.
- **Control Panel**: admin settings app (e.g. enabling AIP, registering models).
- **Data Connection**: ingestion application.
- **Data Expectations / Data Health**: quality assertions / monitoring app.
- **Dataset**: versioned file collection with schema.
- **Developer Console**: OSDK app, OAuth and MCP management.
- **Edit history**: optional per-object-type log of all edits.
- **Enrollment**: a customer's Foundry deployment.
- **Foundry**: data operations platform.
- **Function / Function-backed action/column**: server-side code / action or column implemented by one.
- **Funnel (Object Data Funnel)**: service indexing datasources and edits into object databases.
- **Fusion**: spreadsheet app with writeback.
- **Insight**: point-and-click object analysis app.
- **Interface**: abstract ontology type for polymorphism.
- **Link / Link type**: relationship instance / definition.
- **Listener**: inbound endpoint (HTTPS, WebSocket, email).
- **Marking**: mandatory access label; conjunctive, inherited through lineage.
- **Marketplace**: packaging and install of products across environments.
- **Materialization (writeback dataset in OSv1)**: dataset of objects merged with user edits.
- **MCP Hub / Ontology MCP / Palantir MCP**: central list / ontology as MCP tools / builder tooling.
- **MMDP (Multimodal Data Plane)**: open data and compute architecture (Iceberg, Spark, Flink, DataFusion, Polars, DuckDB).
- **Notepad**: object-aware report editor.
- **Object / Object type / Object set**: instance / schema / collection.
- **Object Explorer / Object View**: search app / reusable object page.
- **Object Storage v1 (Phonograph) / v2**: legacy / current object databases.
- **Object Set Service (OSS)**: serves ontology reads.
- **Ontology**: operational layer mapping data to real-world objects, with actions, functions and security.
- **Ontology Manager**: UI for defining ontology types.
- **Ontology SQL**: read-only parameterized SQL functions over objects.
- **OSDK**: generated typed SDK for the Ontology.
- **Organization**: mandatory control siloing users.
- **Pilot**: AI app builder from prompts.
- **Pipeline Builder**: no-code pipeline app.
- **Primary key**: unique object identifier.
- **Project / Role**: security container / Owner, Editor, Viewer, Discoverer.
- **Property / Shared property**: attribute / property reused across types.
- **Proposal**: pull-request-like review of a global branch.
- **Quiver**: object and time series analytics.
- **Restricted view**: row-level policy view of a dataset.
- **Retrieval context**: documents or objects fed to a chatbot.
- **RID**: resource identifier (e.g. `ri.ontology.main.ontology.<uuid>`).
- **Slate**: HTML/CSS/JS app builder.
- **Submission criteria**: conditions that gate an action.
- **Transaction (SNAPSHOT, APPEND, UPDATE, DELETE)**: atomic dataset change.
- **Transform**: code producing output datasets from inputs.
- **Value type**: reusable constrained type for validation.
- **Vertex**: system graph and simulation app.
- **Webhook (writeback / side effect)**: external call from an action.
- **Workflow Lineage**: execution history and traces for functions, actions, LLM calls.
- **Workshop / Widget / Variable / Event / Layout**: app builder and its parts.
- **Gotham**: Palantir's separate government/intelligence platform (unverified here; only nav listing seen).

## Open-source equivalent candidates
n/a (terminology file).

## Open questions
- Terms like "Foundry Rules", "Scenarios", "Machinery" appear in nav or docs but were not read.
