---
title: AIP Assist (in-platform help LLM)
type: concept
domain: platform
confidence: MEDIUM
sources: [https://www.palantir.com/docs/foundry/assist/overview/, https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm]
related: [aip-agent-studio.md, aip-logic.md]
updated: 2026-12-05
---

# AIP Assist

An LLM-powered support tool for navigating and using the platform: users ask in natural language; it is trained on Palantir's platform documentation and uses NLP plus third-party LLMs. Opened from the nav bar or Cmd/Ctrl+Shift+U; requires an admin to enable AIP in Control Panel. Custom content sources can be added to its knowledge base, or you can build focused AIP chatbots that use only your custom source ([overview](https://www.palantir.com/docs/foundry/assist/overview/)). It also offers developer help and suggested actions ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)). It is a docs copilot, not part of the decision loop; low priority to clone.

## Open-source equivalent candidates
Open WebUI, Dify, AnythingLLM, Inkeep-style docs RAG (Mintlify), Kapa-like RAG (self-hosted: Danswer/Onyx), LlamaIndex.

## Open questions
- Retrieval pipeline and modes ("modes" section) not read.
