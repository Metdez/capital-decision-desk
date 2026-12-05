---
title: A Foundry/AIP-style agent stack built entirely on Cloudflare AI products (with Grok)
type: concept
domain: cross
confidence: MEDIUM
sources:
  - https://developers.cloudflare.com/agents/
  - https://developers.cloudflare.com/agents/harnesses/think/actions/
  - https://developers.cloudflare.com/agents/concepts/agentic-patterns/human-in-the-loop/
  - https://developers.cloudflare.com/agents/model-context-protocol/apis/handler-api/
  - https://developers.cloudflare.com/ai-gateway/usage/providers/grok/
  - https://developers.cloudflare.com/ai-gateway/observability/logging/
  - https://developers.cloudflare.com/ai-search/configuration/data-source/
  - https://developers.cloudflare.com/ai-search/how-to/human-in-the-loop-knowledge-base/
  - https://developers.cloudflare.com/workers-ai/features/batch-api/
related:
  - ./README.md
  - ./models.md
  - ./ai-gateway.md
  - ./agents-sdk.md
  - ./remote-mcp-servers.md
  - ./code-mode.md
  - ./ai-search.md
  - ./vectorize.md
  - ./markdown-conversion.md
  - ../developer-platform/README.md
  - ../platform-fit/README.md
  - ../../01-data/bridges/docs/inspection-extraction-schema.md
  - ../../01-data/bridges/ontology-draft.md
updated: 2026-12-05
---

# Agent stack on Cloudflare

This file is a **design proposal** assembled from the documented capabilities in this folder; the wiring itself is untested. Storage and orchestration primitives (R2, D1, Workflows, Queues, Durable Objects, Access) belong to [../developer-platform/README.md](../developer-platform/README.md); compliance and pricing to [../platform-fit/README.md](../platform-fit/README.md).

## Foundry/AIP concept to Cloudflare product

| Foundry / AIP idea | Cloudflare piece | Notes |
|---|---|---|
| Object types, properties, link types | D1 (SQL) tables; entity text in Vectorize | Ontology draft: [ontology-draft.md](../../01-data/bridges/ontology-draft.md) |
| Ontology SDK / object tools for agents | Remote MCP server via `createMcpHandler` (+ optional Code Mode connector) | [remote-mcp-servers.md](./remote-mcp-servers.md), [code-mode.md](./code-mode.md) |
| Pipeline Builder / document extraction | Workflow + Workers AI Batch + Grok vision through AI Gateway | [workers-ai.md](./workers-ai.md) |
| Document retrieval with citations | AI Search (OCR on) or Vectorize with our own chunk metadata | [ai-search.md](./ai-search.md), [vectorize.md](./vectorize.md) |
| AIP Agent / Logic | Agents SDK `Think` or `Agent` Durable Object per case | [agents-sdk.md](./agents-sdk.md) |
| Actions with human sign-off | Think `action()` approvals or Workflow `waitForApproval()` or Code Mode `requiresApproval` | [HITL](https://developers.cloudflare.com/agents/concepts/agentic-patterns/human-in-the-loop/) |
| Audit / lineage | AI Gateway logs + D1 `audit_events` + Workflow step history + Code Mode execution history | below |
| Model access control and spend | AI Gateway policies, BYOK, DLP, Guardrails | [ai-gateway.md](./ai-gateway.md) |

## Diagram

```mermaid
flowchart LR
  subgraph Ingest["Ingest (per document)"]
    PDF["170 PDFs, scanned + digital"] --> R2[("R2 raw files")]
    R2 --> WF["Workflow per document"]
    WF -->|text layer| TMD["env.AI.toMarkdown"]
    WF -->|scanned pages as PNG| VIS["Vision extraction JSON schema"]
    VIS --> GW
    TMD --> EXT["Clairic or LLM typed extraction"]
    EXT --> GW
  end

  subgraph Models["Models"]
    GW["AI Gateway: logs, DLP, guardrails, cache, policies"]
    GW --> GROK["xAI Grok (BYOK or Unified Billing)"]
    GW --> WAI["Workers AI: gemma-4, gpt-oss, embeddings, reranker"]
  end

  subgraph Data["Ontology + evidence"]
    D1[("D1: objects, links, actions, audit_events, evidence(doc,page,quote)")]
    VEC[("Vectorize or AI Search: chunks with page metadata")]
  end

  EXT --> D1
  WF --> VEC
  GW -.every call logged.-> LOGS[("Gateway logs, Logpush to R2")]

  subgraph AgentLayer["Agent layer"]
    UI["Web UI with Access login"] <--> AG["Agent / Think Durable Object per case"]
    AG --> GW
    AG --> MCP["Ontology MCP server createMcpHandler"]
    MCP --> D1
    MCP --> VEC
    AG --> APPR["Action: propose then waitForApproval"]
    APPR --> HUMAN["Human approver in UI"]
    HUMAN --> APPR
    APPR -->|approved| D1
  end
```

## Flow, step by step

1. **Ingest.** Upload PDFs to R2; a Workflow instance per document (retries, durable steps). Digital PDFs: `env.AI.toMarkdown` gets text (no OCR for scans, see [markdown-conversion.md](./markdown-conversion.md)). Scanned PDFs: render pages to PNG (container Sandbox or an offline pre-step; Workers AI has no PDF-to-image) and send images to a vision model. Optionally index the same files in an AI Search instance with `use_ocr=true` for fast "find me anything about bearing corrosion" retrieval (10 MiB per PDF limit; [ai-search.md](./ai-search.md)).
2. **Extraction with citations.** Ask the model for the fields in [inspection-extraction-schema.md](../../01-data/bridges/docs/inspection-extraction-schema.md) as JSON schema output, and require each value to carry `{doc_id, page, quote}`. Verify deterministically: the quote must appear in the page text we hold (reject or flag otherwise) - this check is our code, not a Cloudflare feature. Clairic can return source spans for text input ([models.md](./models.md)). Store values in D1 with an `evidence` table (value to doc/page/quote) and a confidence; low-confidence or schema-failed rows go to a review queue (Clef decision models can score "needs review").
3. **Embeddings.** Per-page chunks embedded with `@cf/baai/bge-m3` or `qwen3-embedding-0.6b` through the Batch API; upsert to Vectorize with metadata `{doc_id, page, bridge_id|school_id, doc_type, date}` (metadata indexes created first; [vectorize.md](./vectorize.md)). Rerank with `bge-reranker-base`.
4. **Agent.** One Durable Object agent per analyst session or per case; model = Grok via `createAI` and the gateway. Tools are the ontology MCP server (`get_object`, `traverse_links`, `search_documents`, `get_evidence`, `propose_action`). The system prompt and response schema force: every claim cites `evidence_id`s returned by tools; the UI renders them as clickable page snippets.
5. **Human approval.** `propose_action({type: "approve_repair", bridge_id, cost, rationale, evidence_ids})` writes a pending Action row and starts a Workflow that parks on `waitForApproval({timeout: "7 days"})`. A named approver (identity from Cloudflare Access JWT) approves or rejects in the UI; the approval and approver are written back. This mirrors Foundry Actions and satisfies "human sign-off" in the judging rubric. Alternative with less code: Think `action()` with `needsApproval`-style gating and an idempotency ledger ([actions](https://developers.cloudflare.com/agents/harnesses/think/actions/)).
6. **Audit log.** Three layers, none requiring custom infrastructure beyond a table: (a) AI Gateway logs every model call (prompt, response, cost, model, latency) with our `cf-aig-metadata` (case_id, user, action_id), exportable via Logpush ([logging](https://developers.cloudflare.com/ai-gateway/observability/logging/)); (b) append-only D1 `audit_events` for tool calls, approvals, writes; (c) Workflow step history and, if Code Mode is used, durable execution history ([code-mode.md](./code-mode.md)).
7. **Controls.** Gateway DLP (SSN/financial profiles free) and Guardrails (Llama Guard + prompt-guard) before data reaches Grok; gateway policies cap spend per user; Zero Data Retention routing for Unified Billing traffic ([ai-gateway.md](./ai-gateway.md)). Remember DLP does not inspect base64 images.

## Where Grok plugs in

| Route | How | Gives | Use when |
|---|---|---|---|
| **A. AI Gateway provider-native** | `baseURL = https://gateway.ai.cloudflare.com/v1/{acct}/{gw}/grok`, xAI key as BYOK or request header | logs, cache, DLP, guardrails, retries, fallback; standard xAI model names (`grok-4`, etc.) | default: keeps OpenAI-SDK-style code and our own xAI key |
| **B. Unified binding** | `env.AI.run("xai/grok-4.7", {messages})` or `createAI({binding: env.AI})("xai/grok-4.7")` | same features, one binding, Cloudflare auth; pay from prepaid credits (5% fee) or BYOK `default` alias | simplest wiring inside a Worker/agent |
| **C. Direct to xAI** | `fetch("https://api.x.ai/v1/...")` | nothing from Cloudflare | only if the gateway is down or a feature (e.g. xAI-native tools) is not passed through - not verified |

Sources: [xAI provider page](https://developers.cloudflare.com/ai-gateway/usage/providers/grok/), [grok-4.7 page](https://developers.cloudflare.com/ai/models/xai/grok-4.7/), [unified billing](https://developers.cloudflare.com/ai-gateway/features/unified-billing/), [Agents models](https://developers.cloudflare.com/agents/models/). Suggested split: Grok for scanned-page vision, the tool-calling agent loop and the final cited answer; Workers AI for embeddings, reranking, bulk text extraction (batch) and guard models. Fallback chain through a gateway dynamic route: Grok then `gpt-oss-120b` or `glm-4.7-flash`.

## Build order for the hackathon (timeboxed suggestion)

1. 30 min: gateway + BYOK Grok + one `env.AI.run("xai/...")` call; confirm a vision call on one scanned page.
2. 60 min: extraction Workflow for 5 bridge reports to D1 with evidence rows.
3. 45 min: AI Search instance (OCR on) over the same R2 bucket as the retrieval index; compare with step 2's output.
4. 60 min: ontology MCP server + Think/Agent with 4 tools; cited answers.
5. 45 min: `propose_action` + approval UI + audit table.
6. Remaining: Guardrails/DLP toggle demo, cost dashboard from gateway analytics.

## Risks

- OCR/vision quality on bad scans is unmeasured; budget a test set.
- Several pieces are experimental (Think, Code Mode, Agent Memory, Clairic preview); Workers AI frontier models are rate-limited to 20 rpm unless prepaid credits are loaded ([limits](https://developers.cloudflare.com/workers-ai/platform/limits/)), and 24 older models are retired.
- `McpAgent` examples online are deprecated; use `createMcpHandler`.
- Data residency / FedRAMP-type procurement questions are outside this folder: [../platform-fit/README.md](../platform-fit/README.md).

## Open questions

- Can a gateway dynamic route fail over from Grok to a Workers AI model automatically on a 429 (docs describe fallbacks, behavior for xAI untested)?
- Which approval primitive should be primary: Workflow `waitForApproval` or Think `action()`? Latter is experimental.
- Do we keep page images in R2 and link evidence to a rendered crop so reviewers can see the source (not covered by any Cloudflare AI product)?
- Is the hackathon-provided Grok access an xAI API key (route A) or something else?
