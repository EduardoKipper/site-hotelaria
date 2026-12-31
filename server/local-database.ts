import { mkdir } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto'
import type { Content } from '../shared/content.ts'
import type { Query, Row } from './http.ts'
import { prepareDatabase } from './setup.ts'

/** PostgreSQL que roda dentro do Node, só para desenvolvimento e testes. */
export async function openLocalDatabase(content: Content, folder?: string) {
  if (folder) await mkdir(folder, { recursive: true })
  const database = new PGlite({ dataDir: folder, extensions: { pgcrypto } })
  const query: Query = (sql, params) => database.query<Row>(sql, params)
  await prepareDatabase(content, query)
  return { database, query }
}
