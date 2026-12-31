import { mkdir, readFile } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'
import type { Query } from './api.ts'

/** PostgreSQL que roda dentro do Node, só para desenvolvimento e testes. */
export async function openLocalDatabase(folder?: string) {
  if (folder) await mkdir(folder, { recursive: true })
  const database = new PGlite(folder)
  await database.exec(await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8'))
  const query: Query = (sql, params) => database.query(sql, params)
  return { database, query }
}
