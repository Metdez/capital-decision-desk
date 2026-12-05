// One door to the model: env.AI.run(MODEL), retry once on FALLBACK_MODEL, every attempt logged to ai_call.

export interface ToolCall { id: string; name: string; args: Record<string, unknown> }
export interface LlmOut { content: string; tool_calls: ToolCall[]; input_tokens: number | null; output_tokens: number | null }
export interface LlmResult extends LlmOut { model: string }
export type Msg = Record<string, unknown> // OpenAI chat message (role/content/tool_calls/tool_call_id)

const parseArgs = (a: unknown): Record<string, unknown> => {
  if (a && typeof a === 'object') return a as Record<string, unknown>
  try { return JSON.parse(String(a ?? '{}')) } catch { return {} }
}

// Normalizes the two shapes the binding returns: OpenAI-style `choices[0].message` and Workers AI `{response, tool_calls}`.
export function normalize(raw: any): LlmOut {
  const usage = raw?.usage ?? {}
  const tok = { input_tokens: usage.prompt_tokens ?? usage.input_tokens ?? null, output_tokens: usage.completion_tokens ?? usage.output_tokens ?? null }
  const msg = raw?.choices?.[0]?.message
  const calls: any[] = (msg ? msg.tool_calls : raw?.tool_calls) ?? []
  const content = msg ? msg.content : raw?.response
  return {
    content: content == null ? '' : typeof content === 'string' ? content : JSON.stringify(content),
    tool_calls: calls.map((c, i) => ({ id: c.id ?? `call_${i}`, name: c.function?.name ?? c.name, args: parseArgs(c.function?.arguments ?? c.arguments) })),
    ...tok,
  }
}

async function sha256(s: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function callLlm(env: Env, purpose: string, input: { messages: Msg[]; tools?: unknown[]; response_format?: unknown }): Promise<LlmResult> {
  const hash = await sha256(JSON.stringify(input.messages))
  let lastErr: unknown
  for (const model of [env.MODEL, env.FALLBACK_MODEL] as string[]) {
    const t0 = Date.now()
    let out: LlmOut | null = null
    try {
      out = normalize(await env.AI.run(model as never, input as never))
      if (!out.content && !out.tool_calls.length) throw new Error(`empty response from ${model}`)
    } catch (e) {
      lastErr = e
      out = null
      console.error('llm', model, e)
    }
    await env.DB.prepare('INSERT INTO ai_call (model, purpose, prompt_hash, input_tokens, output_tokens, latency_ms, ok) VALUES (?,?,?,?,?,?,?)')
      .bind(model, purpose, hash, out?.input_tokens ?? null, out?.output_tokens ?? null, Date.now() - t0, out ? 1 : 0)
      .run().catch((e) => console.error('ai_call log', e))
    if (out) return { ...out, model }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr))
}
