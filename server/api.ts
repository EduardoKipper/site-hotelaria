import { MAX_RESUME_BYTES, type Values } from '../shared/forms.ts'
import { changePassword, createFirstAdmin, findAdmin, hasAdmin, signIn, signOut } from './auth.ts'
import { deleteItem, isContentKind, readContent, readPhoto, saveItem, savePhoto, saveSite } from './content.ts'
import { failure, json, notFound, type Body, type Query } from './http.ts'
import {
  deleteSubmission,
  isSubmissionKind,
  listSubmissions,
  readResume,
  saveApplication,
  saveEventRequest,
  savePartner,
} from './submissions.ts'

export type ApiOptions = {
  query: Query
  /** Deixa criar o primeiro acesso pela tela do admin. Só para uso no próprio computador. */
  allowSetup?: boolean
}

const MAX_BODY = Math.ceil((MAX_RESUME_BYTES * 4) / 3) + 20_000

async function readBody(request: Request): Promise<Body | Response> {
  // Só JSON: impede que outro site envie dados pelo navegador de alguém.
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return failure(415, 'Envie os dados em JSON.')
  }
  const length = Number(request.headers.get('content-length'))
  if (!length) return failure(411, 'Tamanho do envio não informado.')
  if (length > MAX_BODY) return json(413, { errors: { resume: 'O PDF precisa ter até 2 MB.' } })
  const body: unknown = await request.json().catch(() => null)
  if (typeof body !== 'object' || body === null || Array.isArray(body)) return failure(400, 'Dados inválidos.')
  return body as Body
}

const publicForms: Record<string, (values: Values, query: Query) => Promise<Response>> = {
  curriculos: saveApplication,
  parceiros: savePartner,
  'pedidos-de-evento': saveEventRequest,
}

async function handlePublic(request: Request, path: string[], query: Query) {
  const [name, id] = path
  if (request.method === 'GET') {
    if (path.length === 1 && name === 'conteudo') return readContent(query)
    if (path.length === 2 && name === 'fotos') return readPhoto(id, query)
  }
  if (path.length !== 1 || !Object.hasOwn(publicForms, name)) return notFound()
  if (request.method !== 'POST') return failure(405, 'Método não aceito.')

  const body = await readBody(request)
  if (body instanceof Response) return body
  if (!Object.values(body).every((value) => typeof value === 'string')) return failure(400, 'Dados inválidos.')
  // Campo invisível: pessoas não preenchem, robôs sim. Responde como se tivesse dado certo.
  if (body.website) return json(201, { ok: true })
  return publicForms[name](body as Values, query)
}

async function handleAdmin(request: Request, path: string[], params: URLSearchParams, options: ApiOptions) {
  const { query, allowSetup = false } = options
  const { method } = request
  const [name, id, detail] = path
  const route = `${method} ${name}`
  const single = path.length === 1

  let body: Body = {}
  if (method !== 'GET') {
    const result = await readBody(request)
    if (result instanceof Response) return result
    body = result
  }

  if (single && route === 'POST entrar') return signIn(request, body, query)
  if (single && route === 'POST primeiro-acesso' && allowSetup) return createFirstAdmin(request, body, query)

  const admin = await findAdmin(request, query)
  if (single && route === 'GET sessao') {
    const user = admin && { name: admin.name, email: admin.email }
    return json(200, { user, setup: !admin && allowSetup && !(await hasAdmin(query)) })
  }
  if (!admin) return failure(401, 'Entre de novo para continuar.')

  if (single && route === 'POST sair') return signOut(request, query)
  if (single && route === 'PUT senha') return changePassword(request, admin, body, query)
  if (single && route === 'PUT site') return saveSite(body, query)
  if (single && route === 'POST fotos') return savePhoto(body, query)

  if (name && isContentKind(name)) {
    if (single && method === 'POST') return saveItem(name, undefined, body, query)
    if (path.length === 2 && method === 'PUT') return saveItem(name, id, body, query)
    if (path.length === 2 && method === 'DELETE') return deleteItem(name, id, query)
  }
  if (name && isSubmissionKind(name)) {
    if (single && method === 'GET') return listSubmissions(name, params, query)
    if (path.length === 2 && method === 'DELETE') return deleteSubmission(name, id, query)
    if (path.length === 3 && route === 'GET curriculos' && detail === 'arquivo') return readResume(id, query)
  }
  return notFound()
}

export async function handleApi(request: Request, options: ApiOptions): Promise<Response> {
  const url = new URL(request.url)
  const path = url.pathname.split('/').slice(2)
  try {
    if (path[0] === 'admin') return await handleAdmin(request, path.slice(1), url.searchParams, options)
    return await handlePublic(request, path, options.query)
  } catch (error) {
    console.error('Falha na API:', error instanceof Error ? error.message : 'erro desconhecido')
    return failure(500, 'Não foi possível concluir. Tente de novo.')
  }
}
