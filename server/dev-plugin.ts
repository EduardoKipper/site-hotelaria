import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Connect, Plugin } from 'vite'
import type { Query } from './api.ts'

let local: Promise<Query> | undefined

async function openDatabase(): Promise<Query> {
  const { openLocalDatabase } = await import('./local-database.ts')
  return (await openLocalDatabase('.data/postgres')).query
}

async function answer(incoming: IncomingMessage, response: ServerResponse) {
  const { handleApi } = await import('./api.ts')
  const chunks: Buffer[] = []
  for await (const chunk of incoming) chunks.push(chunk as Buffer)

  const hasBody = incoming.method !== 'GET' && incoming.method !== 'HEAD'
  const request = new Request(`http://localhost${incoming.url ?? '/'}`, {
    method: incoming.method,
    headers: {
      'content-type': incoming.headers['content-type'] ?? '',
      'content-length': incoming.headers['content-length'] ?? '',
    },
    body: hasBody ? Buffer.concat(chunks) : undefined,
  })
  local ??= openDatabase()
  local.catch(() => (local = undefined))
  const result = await handleApi(request, await local)
  response.statusCode = result.status
  response.setHeader('content-type', 'application/json')
  response.end(await result.text())
}

const middleware: Connect.NextHandleFunction = (request, response, next) => {
  if (!request.url?.startsWith('/api/')) return next()
  answer(request, response).catch(next)
}

/** Atende /api durante o desenvolvimento, com o banco local em .data/postgres. */
export function localApi(): Plugin {
  return {
    name: 'local-api',
    configureServer: (server) => void server.middlewares.use(middleware),
    configurePreviewServer: (server) => void server.middlewares.use(middleware),
  }
}
