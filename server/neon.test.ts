// Confere o caminho usado na Cloudflare, com o banco local respondendo no formato HTTP do Neon.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { neonConfig } from '@neondatabase/serverless'
import { PGlite } from '@electric-sql/pglite'
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto'
import { exampleContent } from '../db/example/index.ts'
import worker from '../worker/index.ts'
import { saveAdmin } from './auth.ts'
import { openNeonDatabase } from './neon-database.ts'
import { prepareDatabase } from './setup.ts'

const env = { DATABASE_URL: 'postgresql://teste:teste@localhost.example/teste' }
const account = { name: 'Admin Teste', email: 'admin@example.com', password: 'senha-de-teste-1' }
const database = new PGlite({ extensions: { pgcrypto } })
const asText = new Proxy({}, { get: () => (value: string) => value, has: () => true })

before(async () => {
  neonConfig.fetchFunction = async (_url: string, init: { body: string }) => {
    const { query, params } = JSON.parse(init.body)
    try {
      const { rows, fields } = await database.query(query, params, {
        rowMode: 'array',
        parsers: asText,
        serializers: asText,
      })
      return Response.json({ command: '', rowCount: rows.length, rows, fields, rowAsArray: true })
    } catch (error) {
      const { message, code } = error as { message: string; code: string }
      return Response.json({ message, code }, { status: 400 })
    }
  }
  const query = openNeonDatabase(env.DATABASE_URL)
  await prepareDatabase(exampleContent, query)
  await prepareDatabase(exampleContent, query)
  await saveAdmin(account, query)
})
after(() => database.close())

function call(method: string, path: string, body?: unknown, cookie = '') {
  const text = body === undefined ? undefined : JSON.stringify(body)
  return worker.fetch(
    new Request(`https://site.example/api/${path}`, {
      method,
      headers: {
        cookie,
        ...(text && { 'content-type': 'application/json', 'content-length': String(Buffer.byteLength(text)) }),
      },
      body: text,
    }),
    env,
  )
}

test('entrega o conteúdo e não deixa criar acesso pela internet', async () => {
  const content = await (await call('GET', 'conteudo')).json()
  assert.equal(content.hotels.length, 10)
  assert.equal((await call('POST', 'admin/primeiro-acesso', account)).status, 401)
  assert.deepEqual(await (await call('GET', 'admin/sessao')).json(), { user: null, setup: false })
})

test('entra, edita, envia foto e lê currículo', async () => {
  const signIn = await call('POST', 'admin/entrar', account)
  assert.equal(signIn.status, 200)
  assert.match(signIn.headers.get('set-cookie')!, /; Secure$/)
  const cookie = signIn.headers.get('set-cookie')!.split(';')[0]
  assert.equal((await call('POST', 'admin/entrar', { ...account, password: 'errada' })).status, 401)

  assert.equal((await call('DELETE', 'admin/destinos/gramado', {}, cookie)).status, 409)
  const hotel = { ...exampleContent.hotels[0], destination: 'nao-existe' }
  assert.ok((await (await call('POST', 'admin/hoteis', hotel, cookie)).json()).errors.destination)

  const photo = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from('foto')])
  const { src } = await (await call('POST', 'admin/fotos', { content: photo.toString('base64') }, cookie)).json()
  assert.deepEqual(Buffer.from(await (await call('GET', src.slice(5))).arrayBuffer()), photo)

  const pdf = Buffer.from('%PDF-1.7 teste')
  const person = { name: 'João', email: 'j@example.com', phone: '51900000000', consent: 'yes', area: 'Recepção' }
  await call('POST', 'curriculos', { ...person, resumeName: 'cv.pdf', resume: pdf.toString('base64') })
  const list = await (await call('GET', 'admin/curriculos?busca=joao+recepcao', undefined, cookie)).json()
  assert.equal(list.total, 1)
  assert.ok(Date.parse(list.items[0].createdAt) > 0)
  const file = await call('GET', `admin/curriculos/${list.items[0].id}/arquivo`, undefined, cookie)
  assert.deepEqual(Buffer.from(await file.arrayBuffer()), pdf)
})
