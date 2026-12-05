import { handleApi } from './api'
import { handleAgent } from './agent'
import { handleMemory } from './memory'
import { handleImport } from './imports'

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url)
    if (!url.pathname.startsWith('/api/')) return new Response(null, { status: 404 })
    try {
      if (url.pathname.startsWith('/api/agent/')) return await handleAgent(req, env, url, ctx)
      if (/^\/api\/(memory|threads)(\/|$)/.test(url.pathname)) return await handleMemory(req, env, url)
      if (/^\/api\/(import|files)(\/|$)/.test(url.pathname)) return await handleImport(req, env, url, ctx)
      return await handleApi(req, env, url)
    } catch (e) {
      console.error(e)
      return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 })
    }
  },
} satisfies ExportedHandler<Env>
