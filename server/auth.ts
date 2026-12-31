import { checkPassword } from '../shared/check-content.ts'
import type { Errors } from '../shared/forms.ts'
import { failure, invalid, json, type Body, type Query } from './http.ts'

const SESSION_DAYS = 7
const MAX_FAILURES = 10
const COOKIE = 'sessao'
// Custo do bcrypt. O cálculo é feito no banco, para não pesar no servidor da API.
const SALT = `gen_salt('bf', 11)`

export type Admin = { id: string; name: string; email: string }

const asText = (value: unknown, max = 200) => (typeof value === 'string' ? value.trim().slice(0, max) : '')

async function hash(token: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function readToken(request: Request) {
  const cookies = request.headers.get('cookie')?.split(/;\s*/) ?? []
  return cookies.find((cookie) => cookie.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1)
}

function cookie(request: Request, value: string, maxAge: number) {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : ''
  return `${COOKIE}=${value}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`
}

async function startSession(request: Request, admin: Admin, query: Query) {
  const token = crypto.randomUUID() + crypto.randomUUID()
  await query('delete from sessions where expires_at < now()', [])
  await query(
    `insert into sessions (token_hash, admin_id, expires_at) values ($1, $2, now() + interval '${SESSION_DAYS} days')`,
    [await hash(token), admin.id],
  )
  const user = { name: admin.name, email: admin.email }
  return json(200, { user }, { 'set-cookie': cookie(request, token, SESSION_DAYS * 86_400) })
}

export async function findAdmin(request: Request, query: Query): Promise<Admin | null> {
  const token = readToken(request)
  if (!token) return null
  const { rows } = await query(
    `select admins.id, admins.name, admins.email from sessions
     join admins on admins.id = admin_id where token_hash = $1 and expires_at > now()`,
    [await hash(token)],
  )
  return (rows[0] as Admin | undefined) ?? null
}

export async function hasAdmin(query: Query) {
  return (await query('select 1 from admins limit 1', [])).rows.length > 0
}

type Account = { name: string; email: string; password: string }

export function checkAccount(body: Body): { account: Account; errors: Errors } {
  const errors: Errors = {}
  const name = asText(body.name)
  const email = asText(body.email).toLowerCase()
  if (!name) errors.name = 'Informe seu nome.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Confira o e-mail. Exemplo: nome@email.com'
  const passwordError = checkPassword(body.password)
  if (passwordError) errors.password = passwordError
  return { account: { name, email, password: String(body.password) }, errors }
}

/** Cria o acesso, ou troca a senha se o e-mail já existe. Usado só pelo comando que prepara o banco. */
export async function saveAdmin({ name, email, password }: Account, query: Query) {
  const { rows } = await query(
    `insert into admins (name, email, password_hash) values ($1, $2, crypt($3, ${SALT}))
     on conflict (email) do update set name = excluded.name, password_hash = excluded.password_hash returning id`,
    [name, email, password],
  )
  await query('delete from sessions where admin_id = $1', [rows[0].id])
  await query('delete from login_attempts where email = $1', [email])
}

/** Cria o primeiro acesso. Não faz nada se já existir algum. */
export async function createFirstAdmin(request: Request, body: Body, query: Query) {
  const { account, errors } = checkAccount(body)
  if (Object.keys(errors).length > 0) return invalid(errors)

  const { rows } = await query(
    `insert into admins (name, email, password_hash)
     select $1, $2, crypt($3, ${SALT}) where not exists (select 1 from admins) returning id, name, email`,
    [account.name, account.email, account.password],
  )
  if (rows.length === 0) return failure(409, 'O primeiro acesso já foi criado. Entre com ele.')
  return startSession(request, rows[0] as Admin, query)
}

/** Conta a tentativa antes de conferir a senha, para que pedidos ao mesmo tempo não escapem do limite. */
async function tooManyAttempts(email: string, query: Query) {
  await query(`delete from login_attempts where created_at < now() - interval '15 minutes'`, [])
  await query('insert into login_attempts (email) values ($1)', [email])
  const { rows } = await query('select count(*)::int as total from login_attempts where email = $1', [email])
  return Number(rows[0].total) > MAX_FAILURES
}

export async function signIn(request: Request, body: Body, query: Query) {
  const email = asText(body.email).toLowerCase()
  const password = typeof body.password === 'string' ? body.password.slice(0, 200) : ''
  if (!email || !password) return failure(400, 'Informe o e-mail e a senha.')
  if (await tooManyAttempts(email, query)) {
    return failure(429, 'Muitas tentativas. Espere 15 minutos e tente de novo.')
  }
  const { rows } = await query(
    `select id, name, email, crypt($2, password_hash) = password_hash as valid from admins where email = $1`,
    [email, password],
  )
  // Sem conta com esse e-mail, gasta o mesmo tempo, para não revelar quais e-mails existem.
  if (rows.length === 0) await query(`select crypt($1, ${SALT})`, [password])
  if (!rows[0]?.valid) return failure(401, 'E-mail ou senha incorretos.')
  await query('delete from login_attempts where email = $1', [email])
  return startSession(request, rows[0] as Admin, query)
}

export async function signOut(request: Request, query: Query) {
  const token = readToken(request)
  if (token) await query('delete from sessions where token_hash = $1', [await hash(token)])
  return json(200, { ok: true }, { 'set-cookie': cookie(request, '', 0) })
}

/** Troca a senha e encerra as outras sessões. */
export async function changePassword(request: Request, admin: Admin, body: Body, query: Query) {
  const passwordError = checkPassword(body.password)
  if (passwordError) return invalid({ password: passwordError })
  if (await tooManyAttempts(admin.email, query)) {
    return failure(429, 'Muitas tentativas. Espere 15 minutos e tente de novo.')
  }
  const { rows } = await query(
    `update admins set password_hash = crypt($2, ${SALT})
     where id = $1 and crypt($3, password_hash) = password_hash returning id`,
    [admin.id, body.password, asText(body.current) ? body.current : ''],
  )
  if (rows.length === 0) return invalid({ current: 'A senha atual não confere.' })
  await query('delete from login_attempts where email = $1', [admin.email])
  await query('delete from sessions where admin_id = $1', [admin.id])
  return startSession(request, admin, query)
}
