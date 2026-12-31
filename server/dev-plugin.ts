import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Connect, Plugin } from 'vite'
import type { Query } from './http.ts'

async function openDatabase(large: boolean): Promise<Query> {
  const { openLocalDatabase } = await import('./local-database.ts')
  const { exampleContent, largeContent } = await import('../db/example/index.ts')
  const { query } = large
    ? await openLocalDatabase(largeContent(), '.data/grande')
    : await openLocalDatabase(exampleContent, '.data/postgres')
  return query
}

const isLocal = (address = '') => ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(address)

async function answer(incoming: IncomingMessage, response: ServerResponse, database: () => Promise<Query>) {
  const { handleApi } = await import('./api.ts')
  const chunks: Buffer[] = []
  for await (const chunk of incoming) chunks.push(chunk as Buffer)

  const hasBody = incoming.method !== 'GET' && incoming.method !== 'HEAD'
  const request = new Request(`http://localhost${incoming.url ?? '/'}`, {
    method: incoming.method,
    headers: {
      'content-type': incoming.headers['content-type'] ?? '',
      'content-length': incoming.headers['content-length'] ?? '',
      cookie: incoming.headers.cookie ?? '',
    },
    body: hasBody ? Buffer.concat(chunks) : undefined,
  })
  const result = await handleApi(request, {
    query: await database(),
    allowSetup: isLocal(incoming.socket.remoteAddress),
  })
  response.statusCode = result.status
  result.headers.forEach((value, name) => response.setHeader(name, value))
  response.end(Buffer.from(await result.arrayBuffer()))
}

/** Atende /api durante o desenvolvimento, com o banco local na pasta .data. */
export function localApi(): Plugin {
  let large = false
  let opened: Promise<Query> | undefined
  function database() {
    opened ??= openDatabase(large).catch((error: unknown) => {
      opened = undefined
      throw error
    })
    return opened
  }
  const middleware: Connect.NextHandleFunction = (request, response, next) => {
    if (!request.url?.startsWith('/api/')) return next()
    answer(request, response, database).catch(next)
  }
  return {
    name: 'local-api',
    configResolved: (config) => void (large = config.mode === 'grande'),
    configureServer: (server) => void server.middlewares.use(middleware),
    configurePreviewServer: (server) => void server.middlewares.use(middleware),
  }
}
