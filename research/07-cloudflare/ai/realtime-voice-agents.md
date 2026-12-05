---
title: Realtime and voice agents on Cloudflare
type: concept
domain: platform
confidence: MEDIUM
sources:
  - https://developers.cloudflare.com/agents/agent-class/communication-channels/voice/
  - https://developers.cloudflare.com/agents/examples/voice-agent/
  - https://developers.cloudflare.com/realtime/
  - https://developers.cloudflare.com/realtime/realtimekit/agents/
  - https://developers.cloudflare.com/realtime/sfu/examples/ai-audio/
  - https://developers.cloudflare.com/workers-ai/models/flux/
  - https://developers.cloudflare.com/ai/models/xai/grok-voice/
related:
  - ./models.md
  - ./agents-sdk.md
  - ./ai-gateway.md
  - ./README.md
updated: 2026-12-05
---

# Realtime and voice agents

| Option | What it is | Status | Source |
|---|---|---|---|
| **Agents SDK voice** (`agents/voice`) | `withVoice` mixin: mic audio over WebSocket binary frames, continuous STT, LLM, sentence-chunked streaming TTS, interruption handling, SQLite conversation persistence, pipeline hooks; React hook `useVoiceAgent`; defaults to `WorkersAIFluxSTT` and `WorkersAITTS`; swap STT per session (Flux vs Nova 3). Replaces deprecated `@cloudflare/voice` (agents >= 0.23.0). "~30 lines of server code" | Beta | [voice](https://developers.cloudflare.com/agents/agent-class/communication-channels/voice/) |
| **Realtime SFU / RealtimeKit** | WebRTC audio/video/data; RealtimeKit "Agent Participant" lets a server-side agent join a meeting, receive transcripts and presence, send chat/polls; SFU AI-audio example (experimental, unauthenticated publisher) | GA product, agent features newer | [RealtimeKit agents](https://developers.cloudflare.com/realtime/realtimekit/agents/), [AI audio](https://developers.cloudflare.com/realtime/sfu/examples/ai-audio/) |
| **Workers AI voice models** | `@cf/deepgram/flux` (conversational STT built for voice agents, $0.0077/min websocket), `nova-3` ($0.0052/min; $0.0092 websocket; 10 languages), `aura-1` ($0.015/1k chars), `aura-2-en/es` ($0.03/1k chars), `whisper-large-v3-turbo` ($0.000513/min), `smart-turn-v2` (turn detection), `phonellm-mini-alpha-2` (LLM tuned for voice agents, 262k context, tools) | active | [models.md](./models.md) |
| **xAI voice through the gateway** | `xai/grok-voice` realtime websocket ($0.05/audio min), `xai/grok-stt`, `xai/grok-tts` | catalog | [grok-voice](https://developers.cloudflare.com/ai/models/xai/grok-voice/) |

## Fit for us

Stretch goal only: "talk to the inspection file" (inspector asks about a bridge in the field, hears the answer). A Grok-backed voice path through `xai/grok-voice` would fit the sponsor. The AI Search tutorial "Talk to your knowledge base" builds exactly this on AI Search ([how-to list](https://developers.cloudflare.com/ai-search/llms.txt)). Keep out of the critical path.

## Open questions

- Latency of `withVoice` with a Grok text model through AI Gateway (no figures in docs).
- Whether DLP/Guardrails can be applied to the realtime WebSocket path (Guardrails does not support streaming).
