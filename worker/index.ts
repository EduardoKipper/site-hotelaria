import { handleApi } from '../server/api.ts'
import { openNeonDatabase } from '../server/neon-database.ts'

type Env = { DATABASE_URL: string }

/** Atende /api na Cloudflare. As páginas e fotos do próprio site são entregues sem passar por aqui. */
export default {
  fetch: (request: Request, env: Env) => handleApi(request, { query: openNeonDatabase(env.DATABASE_URL) }),
}
