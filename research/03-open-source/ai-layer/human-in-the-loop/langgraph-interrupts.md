---
title: LangGraph interrupts (pattern)
type: concept
domain: platform
confidence: HIGH
sources: [https://github.com/langchain-ai/langgraph, https://turion.ai/blog/langgraph-human-in-the-loop-interrupt-tutorial, https://www.akshaydharphale.com/blog/human-in-the-loop-interrupt-langgraph]
related: [../agent-frameworks/langgraph.md, ../reference-architecture.md]
updated: 2026-12-05
---

# LangGraph interrupts

**Mechanism.** `interrupt(payload)` inside any node pauses the graph, persists state via a **required** checkpointer, and returns the payload to the caller. Resume with `Command(resume=value)` on the same `thread_id`; `value` becomes the return value of `interrupt()`, so the reviewer can approve, reject or **edit** the proposal ([turion](https://turion.ai/blog/langgraph-human-in-the-loop-interrupt-tutorial), [dharphale](https://www.akshaydharphale.com/blog/human-in-the-loop-interrupt-langgraph)). Production needs a durable (database-backed) checkpointer, not the in-memory one.

**Pattern for our Actions.**
1. Agent node calls `propose_action` tool (writes `proposals` row, status pending).
2. Approval node: `decision = interrupt({proposal_id, action, params, evidence})`.
3. Router: approve goes to `apply_action` (non-LLM code, writes ontology + audit row with approver id and timestamp); reject returns reason to the agent; edit re-validates the edited params.
4. Tool-level routing: low-risk reads auto-pass; only writes interrupt.

**Why this fits adoptability (20% of score).** The pause survives restarts, the approver is a person with a login, and the audit row ties decision to evidence.

## Open questions
- Multi-approver (two-person) rule: needs custom logic; not a built-in.
