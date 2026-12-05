// One door to the model: env.AI.run(MODEL), retry once on FALLBACK_MODEL, every attempt logged to ai_call.
// Each attempt has a hard timeout, so a slow model can never hang the request.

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

// The JSON object in a model reply, tolerating ```json fences and prose around it. null if there is none.
export function parseJson(s: string): Record<string, unknown> | null {
  const a = s.indexOf('{'), b = s.lastIndexOf('}')
  if (a < 0 || b < a) return null
  try { return JSON.parse(s.slice(a, b + 1)) } catch { return null }
}

async function sha256(s: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function withTimeout<T>(run: (signal: AbortSignal) => Promise<T>, ms: number): Promise<T> {
  const ac = new AbortController()
  let timer: ReturnType<typeof setTimeout> | null = null
  const timeout = new Promise<never>((_, reject) => { timer = setTimeout(() => { ac.abort(); reject(new Error(`timeout after ${ms} ms`)) }, ms) })
  return Promise.race([run(ac.signal), timeout]).finally(() => clearTimeout(timer))
}

export interface LlmOpts {
  timeoutMs: [primary: number, fallback: number]
  max_tokens: number
  json?: boolean // reply must contain a JSON object, else the attempt counts as failed and the fallback runs
}

export async function callLlm(env: Env, purpose: string, input: { messages: Msg[]; tools?: unknown[] }, opts: LlmOpts): Promise<LlmResult> {
  const hash = await sha256(JSON.stringify(input.messages))
  let lastErr: unknown
  for (const [i, model] of ([env.MODEL, env.FALLBACK_MODEL] as string[]).entries()) {
    const t0 = Date.now()
    let out: LlmOut | null = null
    // gpt-oss always reasons; low effort keeps it inside the timeout. Grok rejects reasoning_effort, so only the fallback gets it.
    const body = { ...input, max_tokens: opts.max_tokens, ...(model === env.FALLBACK_MODEL ? { reasoning_effort: 'low' } : {}) }
    try {
      out = normalize(await withTimeout((signal) => env.AI.run(model as never, body as never, { signal }), opts.timeoutMs[i]))
      if (!out.content && !out.tool_calls.length) throw new Error(`empty response from ${model}`)
      if (opts.json && !parseJson(out.content)) throw new Error(`no JSON object in reply from ${model}`)
    } catch (e) {
      lastErr = e
      console.error('llm', model, purpose, e)
      // keep token counts of a rejected reply for the log, but mark it failed
      await log(env, model, purpose, hash, out, Date.now() - t0, 0)
      continue
    }
    await log(env, model, purpose, hash, out, Date.now() - t0, 1)
    return { ...out, model }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr))
}

function log(env: Env, model: string, purpose: string, hash: string, out: LlmOut | null, ms: number, ok: number) {
  return env.DB.prepare('INSERT INTO ai_call (model, purpose, prompt_hash, input_tokens, output_tokens, latency_ms, ok) VALUES (?,?,?,?,?,?,?)')
    .bind(model, purpose, hash, out?.input_tokens ?? null, out?.output_tokens ?? null, ms, ok)
    .run().catch((e) => console.error('ai_call log', e))
}
