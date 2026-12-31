import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import type { PGlite } from '@electric-sql/pglite'
import { exampleContent } from '../db/example/index.ts'
import type { Content } from '../shared/content.ts'
import { handleApi } from './api.ts'
import type { Query } from './http.ts'
import { openLocalDatabase } from './local-database.ts'
import { prepareDatabase } from './setup.ts'

let database: PGlite
let query: Query
let session = ''

const account = { name: 'Admin Teste', email: 'admin@example.com', password: 'senha-de-teste-1' }

async function call(method: string, path: string, body?: unknown, { cookie = session, allowSetup = false } = {}) {
  const text = method === 'GET' ? undefined : JSON.stringify(body ?? {})
  const response = await handleApi(
    new Request(`http://localhost/api/${path}`, {
      method,
      headers: {
        cookie,
        ...(text && { 'content-type': 'application/json', 'content-length': String(Buffer.byteLength(text)) }),
      },
      body: text,
    }),
    { query, allowSetup },
  )
  return response
}
const content = async () => (await (await call('GET', 'conteudo')).json()) as Content
const cookieOf = (response: Response) => response.headers.get('set-cookie')!.split(';')[0]

before(async () => {
  ;({ database, query } = await openLocalDatabase(exampleContent))
})
after(() => database.close())

test('entrega o conteúdo na ordem do cadastro', async () => {
  const { site, destinations, hotels } = await content()
  assert.equal(site.brand, exampleContent.site.brand)
  assert.deepEqual(hotels.map((hotel) => hotel.slug), exampleContent.hotels.map((hotel) => hotel.slug))
  assert.equal(destinations.length, 5)
})

test('só cria o primeiro acesso quando permitido, e uma única vez', async () => {
  assert.equal((await call('POST', 'admin/primeiro-acesso', account)).status, 401)
  const weak = await call('POST', 'admin/primeiro-acesso', { ...account, password: 'curta' }, { allowSetup: true })
  assert.ok((await weak.json()).errors.password)
  const created = await call('POST', 'admin/primeiro-acesso', account, { allowSetup: true })
  assert.equal(created.status, 200)
  assert.match(created.headers.get('set-cookie')!, /HttpOnly; SameSite=Strict/)
  const again = await call('POST', 'admin/primeiro-acesso', { ...account, email: 'b@example.com' }, { allowSetup: true })
  assert.equal(again.status, 409)
})

test('não guarda a senha nem o código da sessão', async () => {
  const { rows } = await query('select password_hash, token_hash from admins, sessions', [])
  assert.match(String(rows[0].password_hash), /^\$2a\$11\$/)
  assert.match(String(rows[0].token_hash), /^[0-9a-f]{64}$/)
})

test('fecha todas as rotas do admin para quem não entrou', async () => {
  const routes = [
    'PUT site', 'PUT senha', 'POST fotos', 'POST sair', 'POST hoteis', 'PUT hoteis/hotel-da-serra',
    'DELETE hoteis/hotel-da-serra', 'POST destinos', 'GET pedidos-de-evento', 'DELETE pedidos-de-evento/x', 'GET curriculos',
    'GET curriculos/x/arquivo', 'DELETE curriculos/x', 'GET parceiros', 'DELETE parceiros/x',
  ]
  for (const route of routes) {
    const [method, path] = route.split(' ')
    for (const cookie of ['', 'sessao=errada']) {
      assert.equal((await call(method, `admin/${path}`, {}, { cookie })).status, 401, route)
    }
  }
})

test('entra com a senha certa e recusa a errada', async () => {
  assert.equal((await call('POST', 'admin/entrar', { ...account, password: 'outra-senha-1' })).status, 401)
  const response = await call('POST', 'admin/entrar', { ...account, email: ' Admin@Example.com ' })
  assert.equal(response.status, 200)
  session = cookieOf(response)
  const { user } = await (await call('GET', 'admin/sessao')).json()
  assert.deepEqual(user, { name: account.name, email: account.email })
})

test('bloqueia depois de muitas senhas erradas', async () => {
  const wrong = { email: 'alvo@example.com', password: 'errada' }
  const codes = []
  for (let index = 0; index < 11; index++) codes.push((await call('POST', 'admin/entrar', wrong)).status)
  assert.deepEqual([codes[9], codes[10]], [401, 429])
})

test('muda só a parte enviada do site', async () => {
  const theme = { ...exampleContent.site.theme, primary: '#112233' }
  assert.equal((await call('PUT', 'admin/site', { theme })).status, 200)
  const { site } = await content()
  assert.equal(site.theme.primary, '#112233')
  assert.deepEqual(site.texts, exampleContent.site.texts)
})

test('recusa cor, endereço e foto perigosos', async () => {
  const bad = await call('PUT', 'admin/site', {
    theme: { ...exampleContent.site.theme, text: 'red;background:url(x)' },
    social: [{ ...exampleContent.site.social[0], url: 'javascript:alert(1)' }],
    careersPhoto: { src: 'data:text/html,x', alt: 'x' },
  })
  const { errors } = await bad.json()
  assert.deepEqual(Object.keys(errors).sort(), ['careersPhoto', 'social.0.url', 'theme.text'])
})

test('cria, muda e apaga um hotel, sem repetir o endereço', async () => {
  const { slug: _, ...hotel } = exampleContent.hotels[0]
  const response = await call('POST', 'admin/hoteis', { ...hotel, whatsapp: '+55 (51) 90000-0000', extra: 1 })
  assert.equal(response.status, 201)
  const { slug } = await response.json()
  assert.equal(slug, 'hotel-da-serra-2')
  assert.equal((await call('PUT', `admin/hoteis/${slug}`, { ...hotel, name: 'Novo nome' })).status, 200)
  const saved = (await content()).hotels.at(-1)!
  assert.equal(saved.name, 'Novo nome')
  assert.equal('extra' in saved, false)
  assert.equal((await call('DELETE', `admin/hoteis/${slug}`)).status, 200)
  assert.equal((await content()).hotels.length, 10)
  assert.equal((await call('PUT', `admin/hoteis/${slug}`, hotel)).status, 404)
})

test('não deixa hotel sem destino', async () => {
  const hotel = { ...exampleContent.hotels[0], destination: 'nao-existe' }
  assert.ok((await (await call('POST', 'admin/hoteis', hotel)).json()).errors.destination)
  assert.equal((await call('DELETE', 'admin/destinos/gramado')).status, 409)
})

test('guarda a foto, entrega igual e apaga as esquecidas', async () => {
  const bytes = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(100, 7)])
  const upload = async () => (await (await call('POST', 'admin/fotos', { content: bytes.toString('base64') })).json()).src
  const used = await upload()
  const forgotten = await upload()
  const served = await call('GET', used.slice(5), undefined, { cookie: '' })
  assert.equal(served.headers.get('content-type'), 'image/jpeg')
  assert.deepEqual(Buffer.from(await served.arrayBuffer()), bytes)

  await call('PUT', 'admin/site', { careersPhoto: { src: used, alt: 'Foto' } })
  await query(`update photos set created_at = now() - interval '2 days'`, [])
  await upload()
  assert.equal((await call('GET', used.slice(5))).status, 200)
  assert.equal((await call('GET', forgotten.slice(5))).status, 404)
  const html = Buffer.from('<script>').toString('base64')
  assert.equal((await call('POST', 'admin/fotos', { content: html })).status, 400)
})

test('lista, busca, baixa e apaga currículos', async () => {
  const pdf = Buffer.from('%PDF-1.7 teste')
  const person = { name: 'João', email: 'j@example.com', phone: '51900000000', consent: 'yes', area: 'Recepção' }
  for (let index = 0; index < 32; index++) {
    const body = { ...person, name: `João ${index}`, resumeName: 'currículo.pdf', resume: pdf.toString('base64') }
    assert.equal((await call('POST', 'curriculos', body, { cookie: '' })).status, 201)
  }
  const list = async (search: string) => (await call('GET', `admin/curriculos?${search}`)).json()
  assert.equal((await list('')).items.length, 30)
  assert.equal((await list('pagina=2')).items.length, 2)
  const found = await list('busca=joao+31+recepcao')
  assert.equal(found.total, 1)
  assert.equal((await list('busca=%25')).total, 0)

  const { id } = found.items[0]
  const file = await call('GET', `admin/curriculos/${id}/arquivo`)
  assert.deepEqual(Buffer.from(await file.arrayBuffer()), pdf)
  assert.match(file.headers.get('content-disposition')!, /^attachment/)
  await call('DELETE', `admin/curriculos/${id}`)
  assert.equal((await list('')).total, 31)
})

test('lista os pedidos de evento com as datas como foram escritas', async () => {
  const body = { name: 'Ana', email: 'a@example.com', phone: '51900000000', consent: 'yes', startDate: '2027-03-12', endDate: '2027-03-14', destination: 'Gramado, RS', guests: '80' }
  assert.equal((await call('POST', 'pedidos-de-evento', body, { cookie: '' })).status, 201)
  const { items, total } = await (await call('GET', 'admin/pedidos-de-evento?busca=gramado')).json()
  assert.equal(total, 1)
  assert.deepEqual([items[0].startDate, items[0].endDate, items[0].guests, items[0].company], ['2027-03-12', '2027-03-14', 80, null])
  await call('DELETE', `admin/pedidos-de-evento/${items[0].id}`)
  assert.equal((await (await call('GET', 'admin/pedidos-de-evento')).json()).total, 0)
})

test('preparar o banco de novo só completa o que falta', async () => {
  await query(
    `update settings set data = (data - 'eventsPhoto' #- '{theme,shade}') || '{"brand":"Marca editada"}'`,
    [],
  )
  await query(`update settings set data = jsonb_set(data, '{theme,dark}', '"#007d70"')`, [])
  await call('DELETE', 'admin/hoteis/hotel-da-lagoa')
  await prepareDatabase(exampleContent, query)
  const { site, hotels } = await content()
  assert.equal(site.brand, 'Marca editada')
  assert.deepEqual(site.eventsPhoto, exampleContent.site.eventsPhoto)
  assert.equal(site.theme.dark, '#007d70')
  assert.equal(site.theme.shade, exampleContent.site.theme.shade)
  assert.equal(hotels.length, 9)
})

test('completa o mapa e a textura de um site antigo, sem mexer no que já existe', async () => {
  await query(`update settings set data = (data - 'texture' - 'spots') || jsonb_build_object('texts',
    (data -> 'texts') || '{"homeHotelsTitle": "Todos os hotéis", "homeDestinationsTitle": "Meu título"}')`, [])
  await query(`update destinations set data = data - 'lat' - 'lng'`, [])
  const old = await content()
  await prepareDatabase(exampleContent, query)
  const now = await content()
  assert.equal(now.site.texture.kind, 'linho')
  assert.ok(now.site.spots.length > 90)
  assert.equal(now.site.texts.homeHotelsTitle, exampleContent.site.texts.homeHotelsTitle)
  assert.equal(now.site.texts.homeDestinationsTitle, 'Meu título')
  assert.ok(now.destinations.some((item) => item.lat !== undefined))
  assert.deepEqual(now.destinations.map(({ lat: _lat, lng: _lng, ...item }) => item), old.destinations)
  assert.deepEqual(now.hotels, old.hotels)

  // Depois disso, um título escolhido no admin fica como está, mesmo igual ao antigo.
  const texts = { ...now.site.texts, homeHotelsTitle: 'Todos os hotéis' }
  assert.equal((await call('PUT', 'admin/site', { texts })).status, 200)
  await prepareDatabase(exampleContent, query)
  assert.equal((await content()).site.texts.homeHotelsTitle, 'Todos os hotéis')
})

test('confere os pontos turísticos e a textura', async () => {
  const spot = { name: 'Mirante', place: 'Gramado', state: 'RS', lat: '-29,37', lng: '-50.87' }
  assert.equal((await call('PUT', 'admin/site', { spots: [spot] })).status, 200)
  assert.deepEqual((await content()).site.spots, [{ ...spot, lat: -29.37, lng: -50.87 }])
  const wrong = await call('PUT', 'admin/site', { spots: [spot, { ...spot, state: 'XX', lat: '', lng: '' }] })
  const { errors } = await wrong.json()
  assert.ok(errors['spots.1.state'] && errors['spots.1.lat'])
  assert.ok((await (await call('PUT', 'admin/site', { spots: Array(13).fill(spot) })).json()).errors.spots)

  const missing = await call('PUT', 'admin/site', { texture: { kind: 'imagem', image: 'https://example.com/a.png' } })
  assert.ok((await missing.json()).errors['texture.image'])
  assert.equal((await call('PUT', 'admin/site', { texture: { kind: 'lisa', strength: 900 } })).status, 200)
  assert.equal((await content()).site.texture.strength, 100)
})

test('troca a senha e encerra as outras sessões', async () => {
  const old = session
  const password = 'nova-senha-de-teste'
  assert.equal((await call('PUT', 'admin/senha', { current: 'errada', password })).status, 400)
  const response = await call('PUT', 'admin/senha', { current: account.password, password })
  assert.equal(response.status, 200)
  session = cookieOf(response)
  assert.equal((await call('GET', 'admin/curriculos', undefined, { cookie: old })).status, 401)
  assert.equal((await call('GET', 'admin/curriculos')).status, 200)
  await call('POST', 'admin/sair')
  assert.equal((await call('GET', 'admin/curriculos')).status, 401)
})
