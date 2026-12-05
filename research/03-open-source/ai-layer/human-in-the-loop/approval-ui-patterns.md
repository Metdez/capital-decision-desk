---
title: Approval UI patterns
type: concept
domain: platform
confidence: MEDIUM
sources: [https://github.com/langchain-ai/agent-inbox, https://github.com/langchain-ai/open-agent-platform]
related: [langgraph-interrupts.md, pydantic-ai-deferred-tools.md, ../reference-architecture.md]
updated: 2026-12-05
---

# Approval UI patterns

**Reusable open-source UIs: thin.** `langchain-ai/agent-inbox` (1,095 stars, MIT, last push 2026-09-18) and `open-agent-platform` (1,895 stars, MIT, last push 2026-02-25) are both **archived** per gh api. Do not build on them; copy the ideas.

**Pattern (design, ours).** A proposal card shows:
1. What will change: object type, id, property diff (before/after) or the new Action.
2. Why: agent rationale in two sentences.
3. Evidence: each claim with a citation chip (doc, page, quote); clicking opens the page image with the bbox highlighted.
4. Controls: Approve / Edit and approve / Reject (reason required). Approver identity from SSO or a name field in the demo.
5. Consequence line: "Writes to WorkOrder 1234; does not change funding."
6. Audit footer: proposal id, model id and version, prompt hash, trace link.

**Cheap implementations.** Streamlit or Gradio table with a detail pane (hours), or a Next.js page over the `proposals` table.

**Governance hooks.** Two-person rule above a cost threshold; read-only agent role in the DB; all writes via one `apply_action` function; append-only `audit_log`.

## Open questions
- Whether Streamlit can render PDF page + bbox overlays comfortably (use PNG + CSS overlay; untested).
