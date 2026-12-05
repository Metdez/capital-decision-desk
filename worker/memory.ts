// Agent memory. CONTRACT STUB (orchestrator): signatures are fixed; package M replaces the bodies.
// Tables: migrations/0002_memory.sql. Vector index: env.MEMORY_INDEX (Vectorize, 768-dim cosine,
// metadata indexes user_id + building_id). Embeddings: env.AI.run('@cf/baai/bge-base-en-v1.5').
import type { ActionRun } from './actions'

export type Provenance = 'PUBLIC' | 'DERIVED' | 'SIMULATED'
export type MemoryKind = 'preference' | 'fact' | 'decision' | 'open_question'
export interface MemoryHit {
  memory_id: string; user_id: string; building_id: string | null; kind: MemoryKind; text: string
  provenance: Provenance; source_type: 'conversation' | 'action' | 'user'; source_ref: string | null
  score: number; created_at: string
}
export interface Turn {
  thread_id?: string | null; user_id: string; building_id?: string | null
  user_text: string; answer: string; citations: unknown[]; tool_calls: unknown[]; model: string
}

/** Top-k active memories for this user plus shared 'org' memories, most relevant first. Never throws: [] on failure. */
export async function recall(_env: Env, _q: { user_id: string; query: string; building_id?: string | null; k?: number }): Promise<MemoryHit[]> {
  return []
}

/** Persist one user/assistant exchange; creates the thread when thread_id is missing. Returns thread_id. */
export async function saveTurn(_env: Env, t: Turn): Promise<string> {
  return t.thread_id ?? crypto.randomUUID()
}

/** Mem0-style: extract candidate memories from the turn, then ADD/UPDATE/DELETE/NOOP against similar ones. Run in waitUntil. Never throws. */
export async function remember(_env: Env, _t: Turn & { thread_id: string }): Promise<void> {}

/** A human approved + applied an action: store it as a shared 'org' decision memory. Never throws. */
export async function rememberDecision(_env: Env, _run: ActionRun): Promise<void> {}

/** GET /api/memory, DELETE /api/memory/:id, GET /api/memory/:id/events, GET /api/threads, GET /api/threads/:id */
export async function handleMemory(_req: Request, _env: Env, _url: URL): Promise<Response> {
  return Response.json([])
}
