---
title: Secrets Store
type: concept
domain: platform
confidence: HIGH
sources: [https://developers.cloudflare.com/secrets-store/]
related: [workers.md]
updated: 2026-12-05
---

# Secrets Store

**What:** Account-level encrypted secrets reusable across Workers and AI Gateway (BYOK); open beta. Bound with `secrets_store_secrets`; `await env.SECRET.get()` (unverified syntax). Pricing not retrieved.

## Use for us
Keep LLM API keys (e.g. xAI Grok key) once and bind into several Workers. Never commit `.env`.

## Open questions
- Pricing after beta.
