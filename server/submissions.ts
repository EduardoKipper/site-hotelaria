import { checkApplication, checkEventRequest, checkPartner, MAX_RESUME_BYTES, type Values } from '../shared/forms.ts'
import { plain } from '../shared/text.ts'
import { base64Size, failure, invalid, json, type Query } from './http.ts'

const PDF_START = 'JVBERi' // "%PDF-" em base64
const PAGE_SIZE = 30

const optional = (value: string | undefined) => value?.trim() || null

export async function saveApplication(values: Values, query: Query) {
  const errors = checkApplication(values)
  if (!errors.resume) {
    if (!values.resume.startsWith(PDF_START)) errors.resume = 'O arquivo precisa ser um PDF.'
    else if (base64Size(values.resume) > MAX_RESUME_BYTES) errors.resume = 'O PDF precisa ter até 2 MB.'
  }
  if (Object.keys(errors).length > 0) return invalid(errors)

  // O arquivo segue em base64 e é convertido pelo banco, o que poupa processamento aqui.
  await query(
    `insert into applications (name, email, phone, hotel, area, message, resume_name, resume)
     values ($1, $2, $3, $4, $5, $6, $7, decode($8, 'base64'))`,
    [
      values.name.trim(),
      values.email.trim(),
      values.phone.trim(),
      optional(values.hotel),
      values.area,
      optional(values.message),
      optional(values.resumeName) ?? 'curriculo.pdf',
      values.resume,
    ],
  )
  return json(201, { ok: true })
}

export async function savePartner(values: Values, query: Query) {
  const errors = checkPartner(values)
  if (Object.keys(errors).length > 0) return invalid(errors)

  await query(
    `insert into partners (company, type, name, email, phone, message) values ($1, $2, $3, $4, $5, $6)`,
    [values.company, values.type, values.name, values.email, values.phone, values.message].map((value) =>
      value.trim(),
    ),
  )
  return json(201, { ok: true })
}

export async function saveEventRequest(values: Values, query: Query) {
  const errors = checkEventRequest(values)
  if (Object.keys(errors).length > 0) return invalid(errors)

  const { name, company, phone, email, startDate, endDate, destination, hotel, type, guests, schedule, message } = values
  await query(
    `insert into event_requests (name, phone, email, company, start_date, end_date, destination, hotel, type, guests, schedule, message)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
    [
      name.trim(),
      phone.trim(),
      email.trim(),
      ...[company, startDate, endDate, destination, hotel, type, guests, schedule, message].map(optional),
    ],
  )
  return json(201, { ok: true })
}

const lists = {
  curriculos: {
    table: 'applications',
    columns: 'id, name, email, phone, hotel, area, message, resume_name as "resumeName", created_at as "createdAt"',
    searched: `concat_ws(' ', name, email, phone, hotel, area, message)`,
  },
  parceiros: {
    table: 'partners',
    columns: 'id, company, type, name, email, phone, message, created_at as "createdAt"',
    searched: `concat_ws(' ', company, type, name, email, phone, message)`,
  },
  'pedidos-de-evento': {
    table: 'event_requests',
    columns: `id, name, company, phone, email, start_date::text as "startDate", end_date::text as "endDate", destination,
      hotel, type, guests, schedule, message, created_at as "createdAt"`,
    searched: `concat_ws(' ', name, company, phone, email, destination, hotel, type, schedule, message)`,
  },
}
export type SubmissionKind = keyof typeof lists
export const isSubmissionKind = (kind: string): kind is SubmissionKind => Object.hasOwn(lists, kind)

/** Os envios mais novos primeiro. A busca olha todos os campos, sem ligar para acentos. */
export async function listSubmissions(kind: SubmissionKind, params: URLSearchParams, query: Query) {
  const { table, columns, searched } = lists[kind]
  const words = plain(params.get('busca') ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 8)
    .map((word) => `%${word.replace(/[\\%_]/g, '\\$&')}%`)
  const page = Math.min(10_000, Math.max(1, Math.floor(Number(params.get('pagina'))) || 1))
  const { rows } = await query(
    `select ${columns}, count(*) over ()::int as total from ${table}
     where translate(lower(${searched}), 'áàâãäéèêëíìîïóòôõöúùûüçñ', 'aaaaaeeeeiiiiooooouuuucn') like all ($1::text[])
     order by created_at desc, id limit ${PAGE_SIZE} offset $2`,
    [words, (page - 1) * PAGE_SIZE],
  )
  const total = Number(rows[0]?.total ?? 0)
  for (const row of rows) delete row.total
  return json(200, { items: rows, total, pageSize: PAGE_SIZE })
}

export async function deleteSubmission(kind: SubmissionKind, id: string, query: Query) {
  await query(`delete from ${lists[kind].table} where id::text = $1`, [id])
  return json(200, { ok: true })
}

export async function readResume(id: string, query: Query) {
  const { rows } = await query('select resume, resume_name from applications where id::text = $1', [id])
  if (rows.length === 0) return failure(404, 'Currículo não encontrado.')
  return new Response(rows[0].resume as Uint8Array<ArrayBuffer>, {
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': `attachment; filename*=UTF-8''${encodeURIComponent(String(rows[0].resume_name)).replace(/['()*]/g, (char) => `%${char.charCodeAt(0).toString(16)}`)}`,
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    },
  })
}
