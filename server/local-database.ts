import { mkdir, readFile } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto'
import type { Content } from '../shared/content.ts'
import { seedContent } from './content.ts'
import type { Query, Row } from './http.ts'

/** PostgreSQL que roda dentro do Node, só para desenvolvimento e testes. */
export async function openLocalDatabase(content: Content, folder?: string) {
  if (folder) await mkdir(folder, { recursive: true })
  const database = new PGlite({ dataDir: folder, extensions: { pgcrypto } })
  await database.exec(await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8'))
  const query: Query = (sql, params) => database.query<Row>(sql, params)
  await seedContent(content, query)
  return { database, query }
}
