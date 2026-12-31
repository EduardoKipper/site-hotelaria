import { checkApplication, checkPartner, MAX_RESUME_BYTES, type Errors, type Values } from '../shared/forms.ts'

/** Qualquer cliente de PostgreSQL serve: o banco local, o Neon ou outro servidor. */
export type Query = (sql: string, params: unknown[]) => Promise<unknown>

const MAX_BODY = Math.ceil((MAX_RESUME_BYTES * 4) / 3) + 20_000
const PDF_START = 'JVBERi' // "%PDF-" em base64

const json = (status: number, body: unknown) => Response.json(body, { status })
const invalid = (errors: Errors) => json(400, { errors })
const optional = (value: string | undefined) => value?.trim() || null

async function readValues(request: Request): Promise<Values | null> {
  try {
    const body: unknown = await request.json()
    if (typeof body !== 'object' || body === null || Array.isArray(body)) return null
    return Object.values(body).every((value) => typeof value === 'string') ? (body as Values) : null
  } catch {
    return null
  }
}

async function saveApplication(values: Values, query: Query) {
  const errors = checkApplication(values)
  if (!errors.resume) {
    const padding = values.resume.endsWith('==') ? 2 : values.resume.endsWith('=') ? 1 : 0
    const size = (values.resume.length * 3) / 4 - padding
    if (!values.resume.startsWith(PDF_START)) errors.resume = 'O arquivo precisa ser um PDF.'
    else if (size > MAX_RESUME_BYTES) errors.resume = 'O PDF precisa ter até 2 MB.'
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

async function savePartner(values: Values, query: Query) {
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

const routes: Record<string, (values: Values, query: Query) => Promise<Response>> = {
  '/api/curriculos': saveApplication,
  '/api/parceiros': savePartner,
}

export async function handleApi(request: Request, query: Query): Promise<Response> {
  const save = routes[new URL(request.url).pathname]
  if (!save) return json(404, { error: 'Endereço não encontrado.' })
  if (request.method !== 'POST') return json(405, { error: 'Método não aceito.' })
  // Só JSON: impede que outro site envie o formulário pelo navegador de alguém.
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return json(415, { error: 'Envie os dados em JSON.' })
  }
  const length = Number(request.headers.get('content-length'))
  if (!length) return json(411, { error: 'Tamanho do envio não informado.' })
  if (length > MAX_BODY) return json(413, { errors: { resume: 'O PDF precisa ter até 2 MB.' } })

  const values = await readValues(request)
  if (!values) return json(400, { error: 'Dados inválidos.' })
  // Campo invisível: pessoas não preenchem, robôs sim. Responde como se tivesse dado certo.
  if (values.website) return json(201, { ok: true })

  try {
    return await save(values, query)
  } catch (error) {
    console.error('Falha ao gravar no banco:', error instanceof Error ? error.message : 'erro desconhecido')
    return json(500, { error: 'Não foi possível gravar.' })
  }
}
