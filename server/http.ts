import type { Errors } from '../shared/forms.ts'

export type Row = Record<string, unknown>

/**
 * Qualquer cliente de PostgreSQL serve: o banco local, o Neon ou outro servidor.
 * Colunas bytea precisam chegar como Uint8Array, e json como objeto.
 */
export type Query = (sql: string, params: unknown[]) => Promise<{ rows: Row[] }>

export type Body = Record<string, unknown>

export const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { 'cache-control': 'no-store', ...headers } })
export const failure = (status: number, error: string) => json(status, { error })
export const invalid = (errors: Errors) => json(400, { errors })
export const notFound = () => failure(404, 'Endereço não encontrado.')

/** Tamanho em bytes de um arquivo que está em base64. */
export function base64Size(content: string) {
  const padding = content.endsWith('==') ? 2 : content.endsWith('=') ? 1 : 0
  return (content.length * 3) / 4 - padding
}

export const errorCode = (error: unknown) => (error as { code?: string } | null)?.code
export const FOREIGN_KEY = '23503'
