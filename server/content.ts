import {
  checkDestination,
  checkHotel,
  checkSite,
  MAX_PHOTO_BYTES,
  type Checked,
} from '../shared/check-content.ts'
import type { Content } from '../shared/content.ts'
import { slugify } from '../shared/text.ts'
import { base64Size, errorCode, failure, FOREIGN_KEY, invalid, json, type Body, type Query } from './http.ts'

const items = (table: string) =>
  `coalesce((select json_agg(data || jsonb_build_object('slug', slug) order by position) from ${table}), '[]')`

/** O banco já entrega o texto pronto, então nada é convertido aqui, mesmo com centenas de hotéis. */
export async function readContent(query: Query) {
  const { rows } = await query(
    `select json_build_object('site', (select data from settings), 'destinations', ${items('destinations')},
       'hotels', ${items('hotels')})::text as body
     where exists (select 1 from settings)`,
    [],
  )
  if (rows.length === 0) return failure(503, 'O site ainda não tem conteúdo.')
  return new Response(String(rows[0].body), {
    headers: { 'content-type': 'application/json', 'cache-control': 'no-cache' },
  })
}

/** Lugar de uma cidade no mapa. */
export type Place = { name: string; state: string; lat: number; lng: number }

type Kind = {
  table: string
  check: (input: unknown) => Checked<object>
  title: (value: object) => string
  /** Campo e mensagem para quando o item aponta para algo que não existe mais. */
  link: [field: string, message: string] | null
  inUse: string
}

const kinds: Record<string, Kind> = {
  hoteis: {
    table: 'hotels',
    check: checkHotel,
    title: (value) => (value as { name: string }).name,
    link: ['destination', 'Escolha um destino da lista.'],
    inUse: '',
  },
  destinos: {
    table: 'destinations',
    check: checkDestination,
    title: (value) => (value as { name: string }).name,
    link: null,
    inUse: 'Este destino tem hotéis. Apague os hotéis ou troque o destino deles antes.',
  },
}
export const isContentKind = (kind: string) => Object.hasOwn(kinds, kind)

/** Cria o item quando não há slug. O endereço criado não muda mais, para não quebrar links. */
export async function saveItem(kindName: string, slug: string | undefined, body: Body, query: Query) {
  const kind = kinds[kindName]
  const { value, errors } = kind.check(body)
  if (Object.keys(errors).length > 0) return invalid(errors)
  const data = JSON.stringify(value)

  try {
    if (slug) {
      const { rows } = await query(`update ${kind.table} set data = $2::jsonb where slug = $1 returning slug`, [
        slug,
        data,
      ])
      return rows.length > 0 ? json(200, { slug }) : failure(404, 'Este item não existe mais.')
    }
    const base = slugify(kind.title(value)) || 'item'
    const { rows } = await query(
      `insert into ${kind.table} (slug, data)
       select candidate, $2::jsonb from (
         select case when number = 1 then $1 else $1 || '-' || number end as candidate, number
         from generate_series(1, 1000) as number
       ) as candidates
       where not exists (select 1 from ${kind.table} where slug = candidate)
       order by number limit 1 returning slug`,
      [base, data],
    )
    return json(201, { slug: rows[0].slug })
  } catch (error) {
    if (errorCode(error) === FOREIGN_KEY && kind.link) return invalid({ [kind.link[0]]: kind.link[1] })
    throw error
  }
}

export async function deleteItem(kindName: string, slug: string, query: Query) {
  const kind = kinds[kindName]
  try {
    await query(`delete from ${kind.table} where slug = $1`, [slug])
    return json(200, { ok: true })
  } catch (error) {
    if (errorCode(error) === FOREIGN_KEY) return failure(409, kind.inUse)
    throw error
  }
}

export async function saveSite(body: Body, query: Query) {
  const { value, errors } = checkSite(body)
  if (Object.keys(errors).length > 0) return invalid(errors)
  await query('update settings set data = data || $1::jsonb', [JSON.stringify(value)])
  return json(200, { ok: true })
}

const photoTypes = [
  { type: 'image/jpeg', start: '/9j/' },
  { type: 'image/webp', start: 'UklGR' },
  // Só o Safari envia PNG, na textura, porque não grava WebP.
  { type: 'image/png', start: 'iVBORw' },
]

export async function savePhoto(body: Body, query: Query) {
  const content = typeof body.content === 'string' ? body.content : ''
  const format = photoTypes.find(({ start }) => content.startsWith(start))
  if (!format) return failure(400, 'A foto precisa ser JPG, PNG ou WebP.')
  if (base64Size(content) > MAX_PHOTO_BYTES) return failure(400, 'A foto ficou grande demais.')

  // Aproveita para apagar as fotos enviadas há mais de um dia que nenhum item usa.
  await query(
    `delete from photos where created_at < now() - interval '1 day' and id::text not in (
       select (regexp_matches(data::text, '/api/fotos/([0-9a-f-]{36})', 'g'))[1] from (
         select data from settings union all select data from destinations
         union all select data from hotels union all select data from events
       ) as used
     )`,
    [],
  )
  const { rows } = await query(
    `insert into photos (type, bytes) values ($1, decode($2, 'base64')) returning id`,
    [format.type, content],
  )
  return json(201, { src: `/api/fotos/${rows[0].id}` })
}

export async function readPhoto(id: string, query: Query) {
  const { rows } = await query('select type, bytes from photos where id::text = $1', [id])
  if (rows.length === 0) return failure(404, 'Foto não encontrada.')
  return new Response(rows[0].bytes as Uint8Array<ArrayBuffer>, {
    headers: {
      'content-type': String(rows[0].type),
      'cache-control': 'public, max-age=31536000, immutable',
      'x-content-type-options': 'nosniff',
    },
  })
}

/** Títulos que mudaram de sentido quando a home ganhou o mapa. Só trocam na primeira vez, e se ninguém os editou. */
const oldTitles = { homeDestinationsTitle: 'Todos os destinos', homeHotelsTitle: 'Todos os hotéis' }

/** Grava o conteúdo inicial se o banco estiver vazio. Se não, só completa os campos que o site ganhou depois. */
export async function seedContent(content: Content, query: Query, places: Place[] = []) {
  for (const [key, old] of Object.entries(oldTitles)) {
    await query(
      `update settings set data = jsonb_set(data, array['texts', $1::text], $3::jsonb)
       where not data ? 'texture' and data -> 'texts' ->> $1::text = $2::text`,
      [key, old, JSON.stringify(content.site.texts[key as keyof typeof oldTitles])],
    )
  }
  const { rows } = await query(
    `update settings set data = $1::jsonb || data
       || jsonb_build_object('theme', ($1::jsonb -> 'theme') || coalesce(data -> 'theme', '{}'))
     returning id`,
    [JSON.stringify(content.site)],
  )
  if (rows.length === 0) {
    for (const table of ['destinations', 'hotels'] as const) {
      await query(
        `insert into ${table} (slug, data)
         select value ->> 'slug', value - 'slug' from jsonb_array_elements($1::jsonb) with ordinality
         order by ordinality on conflict do nothing`,
        [JSON.stringify(content[table])],
      )
    }
    await query('insert into settings (data) values ($1::jsonb)', [JSON.stringify(content.site)])
  }
  // As cidades conhecidas que ainda não têm lugar no mapa ganham o delas.
  await query(
    `update destinations set data = data || (place - 'name' - 'state')
     from jsonb_array_elements($1::jsonb) as place
     where data ->> 'name' = place ->> 'name' and data ->> 'state' = place ->> 'state' and not data ? 'lat'`,
    [JSON.stringify(places)],
  )
}
