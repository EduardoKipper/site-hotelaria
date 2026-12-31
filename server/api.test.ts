import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import type { PGlite } from '@electric-sql/pglite'
import { MAX_RESUME_BYTES } from '../shared/forms.ts'
import { exampleContent } from '../db/example/index.ts'
import { handleApi } from './api.ts'
import type { Query } from './http.ts'
import { openLocalDatabase } from './local-database.ts'

let database: PGlite
let query: Query

before(async () => {
  ;({ database, query } = await openLocalDatabase(exampleContent))
})
after(() => database.close())

const pdf = (size = 50) => {
  const bytes = Buffer.alloc(size, 1)
  bytes.write('%PDF-1.7')
  return bytes
}

const person = {
  name: 'Ana Teste',
  email: 'ana@example.com',
  phone: '(51) 90000-0000',
  consent: 'yes',
}
const application = { ...person, area: 'Recepção', resumeName: 'cv.pdf', resume: pdf().toString('base64') }
const partner = { ...person, company: 'Empresa Teste', type: 'Fornecedor', message: "Roupa de cama'; drop table partners" }

function post(path: string, body: unknown, headers: Record<string, string> = {}) {
  const text = JSON.stringify(body)
  return handleApi(
    new Request(`http://localhost${path}`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'content-length': String(Buffer.byteLength(text)),
        ...headers,
      },
      body: text,
    }),
    { query },
  )
}

const count = async (table: 'applications' | 'partners') =>
  (await database.query<{ total: number }>(`select count(*)::int as total from ${table}`)).rows[0].total

test('grava o currículo sem alterar o arquivo', async () => {
  assert.equal((await post('/api/curriculos', application)).status, 201)
  const { rows } = await database.query<{ resume: Uint8Array; hotel: string | null }>(
    'select resume, hotel from applications',
  )
  assert.deepEqual(Buffer.from(rows[0].resume), pdf())
  assert.equal(rows[0].hotel, null)
})

test('aceita PDF no limite e recusa acima dele', async () => {
  const at = { ...application, resume: pdf(MAX_RESUME_BYTES).toString('base64') }
  const above = { ...application, resume: pdf(MAX_RESUME_BYTES + 1).toString('base64') }
  assert.equal((await post('/api/curriculos', at)).status, 201)
  const response = await post('/api/curriculos', above)
  assert.equal(response.status, 400)
  assert.ok((await response.json()).errors.resume)
})

test('recusa arquivo que não é PDF', async () => {
  const fake = { ...application, resume: Buffer.from('MZ programa').toString('base64') }
  assert.equal((await post('/api/curriculos', fake)).status, 400)
})

test('aponta cada campo que falta', async () => {
  const response = await post('/api/curriculos', { email: 'errado' })
  const { errors } = await response.json()
  assert.deepEqual(Object.keys(errors).sort(), ['area', 'consent', 'email', 'name', 'phone', 'resume'])
})

test('grava parceiro como texto comum', async () => {
  assert.equal((await post('/api/parceiros', partner)).status, 201)
  const { rows } = await database.query<{ message: string }>('select message from partners')
  assert.equal(rows[0].message, partner.message)
})

test('pedido de evento exige só o contato e confere o resto', async () => {
  assert.equal((await post('/api/pedidos-de-evento', person)).status, 201)
  const bad = { ...person, startDate: '2027-02-30', endDate: 'x', type: 'Rave', guests: '-3' }
  const { errors } = await (await post('/api/pedidos-de-evento', bad)).json()
  assert.deepEqual(Object.keys(errors).sort(), ['endDate', 'guests', 'startDate', 'type'])
  const reversed = await post('/api/pedidos-de-evento', { ...person, startDate: '2027-03-02', endDate: '2027-03-01' })
  assert.deepEqual(Object.keys((await reversed.json()).errors), ['endDate'])
})

test('finge aceitar robôs, sem gravar', async () => {
  const total = await count('partners')
  assert.equal((await post('/api/parceiros', { ...partner, website: 'http://spam' })).status, 201)
  assert.equal(await count('partners'), total)
})

test('recusa envios fora do formato', async () => {
  assert.equal((await post('/api/outro', partner)).status, 404)
  assert.equal((await post('/api/parceiros', partner, { 'content-type': 'text/plain' })).status, 415)
  assert.equal((await post('/api/parceiros', [1])).status, 400)
  assert.equal((await post('/api/parceiros', { ...partner, name: 5 })).status, 400)
  assert.equal((await post('/api/parceiros', partner, { 'content-length': '99999999' })).status, 413)
})

test('não mostra detalhes quando o banco falha', async () => {
  const text = JSON.stringify(partner)
  const response = await handleApi(
    new Request('http://localhost/api/parceiros', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'content-length': String(text.length) },
      body: text,
    }),
    { query: () => Promise.reject(new Error('detalhe interno')) },
  )
  assert.equal(response.status, 500)
  assert.doesNotMatch(await response.text(), /detalhe interno/)
})
