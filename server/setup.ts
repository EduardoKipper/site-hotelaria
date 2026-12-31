import { readFile } from 'node:fs/promises'
import { cityPlaces } from '../db/example/places.ts'
import type { Content } from '../shared/content.ts'
import { seedContent } from './content.ts'
import type { Query } from './http.ts'

/** Cria as tabelas que faltam e, se o banco estiver vazio, grava o conteúdo inicial. */
export async function prepareDatabase(content: Content, query: Query) {
  const schema = await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8')
  // Um comando por vez, porque o Neon por HTTP não aceita vários juntos.
  for (const statement of schema.split(/;\s*$/m)) {
    if (statement.trim()) await query(statement, [])
  }
  await seedContent(content, query, cityPlaces)
}
