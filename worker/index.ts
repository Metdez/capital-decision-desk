import { handleApi } from './api'
import { handleAgent } from './agent'

export default {
  async fetch(req, env) {
    const url = new URL(req.url)
    if (!url.pathname.startsWith('/api/')) return new Response(null, { status: 404 })
    try {
      return url.pathname.startsWith('/api/agent/') ? await handleAgent(req, env, url) : await handleApi(req, env, url)
    } catch (e) {
      console.error(e)
      return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 })
    }
  },
} satisfies ExportedHandler<Env>
