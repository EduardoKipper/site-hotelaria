import { neon } from '@neondatabase/serverless'
import type { Query, Row } from './http.ts'

const BYTEA = 17

/** Fala com o Neon por HTTP, sem manter conexões abertas entre um pedido e outro. */
export function openNeonDatabase(address: string): Query {
  const sql = neon(address, { fullResults: true })
  return async (text, params) => {
    const result = await sql.query(text, params, {
      types: {
        getTypeParser: (type: number) => parsers[type] ?? ((value: string) => value),
      },
    })
    return { rows: result.rows as Row[] }
  }
}

const number = (value: string) => Number(value)
const object = (value: string) => JSON.parse(value) as unknown

// Só os tipos usados em db/schema.sql e nas consultas. Os outros chegam como texto.
const parsers: Record<number, (value: string) => unknown> = {
  16: (value) => value === 't',
  [BYTEA]: (value) => Buffer.from(value.slice(2), 'hex'),
  20: number,
  23: number,
  114: object,
  3802: object,
  1184: (value) => new Date(value),
}
