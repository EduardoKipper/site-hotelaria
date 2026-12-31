// Regras do conteúdo editado no admin. O servidor grava só o que sai daqui.
import {
  textKeys,
  type Destination,
  type Hotel,
  type Photo,
  type SiteContent,
  type SocialLink,
  type Spot,
  type Texture,
  type Theme,
} from './content.ts'
import type { Errors } from './forms.ts'
import { coordinate, inBrazil } from './geo.ts'
import { stateNames } from './states.ts'

export const MAX_PHOTO_BYTES = 800 * 1024
export const MAX_GALLERY = 12
export const MAX_SOCIAL = 4
export const MIN_PASSWORD = 10
export const MAX_SPOTS = 12

type Source = Record<string, unknown>
export type Checked<T> = { value: T; errors: Errors }

const record = (value: unknown): Source =>
  typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Source) : {}
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : [])

function text(source: Source, key: string, errors: Errors, max: number, path = key, missing = 'Preencha este campo.') {
  const value = typeof source[key] === 'string' ? source[key].trim() : ''
  if (!value && missing) errors[path] = missing
  else if (value.length > max) errors[path] = `Use no máximo ${max} caracteres.`
  return value
}

function isWebAddress(value: string) {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

function photo(value: unknown, errors: Errors, path: string): Photo {
  const source = record(value)
  const src = typeof source.src === 'string' ? source.src.trim() : ''
  if (!src) errors[path] = 'Escolha uma foto.'
  else if (src.length > 1000 || !(/^\/api\/fotos\/[0-9a-f-]{36}$/.test(src) || isWebAddress(src))) {
    errors[path] = 'Envie uma foto ou use um endereço que comece com https://.'
  }
  return { src, alt: text(source, 'alt', errors, 200, `${path}.alt`, 'Descreva a foto em poucas palavras.') }
}

export function checkHotel(input: unknown): Checked<Omit<Hotel, 'slug'>> {
  const source = record(input)
  const errors: Errors = {}
  const amenities = list(source.amenities)
    .filter((item) => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean)
  if (amenities.length > 40 || amenities.some((item) => item.length > 80)) {
    errors.amenities = 'Use até 40 itens, com até 80 caracteres cada.'
  }
  const gallery = list(source.gallery)
  if (gallery.length > MAX_GALLERY) errors.gallery = `Use até ${MAX_GALLERY} fotos.`
  const whatsapp = text(source, 'whatsapp', errors, 30).replace(/\D/g, '')
  if (!errors.whatsapp && !/^\d{12,13}$/.test(whatsapp)) {
    errors.whatsapp = 'Use o código do país, o DDD e o número. Exemplo: 55 51 90000-0000'
  }
  const email = text(source, 'email', errors, 200)
  if (!errors.email && !/^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(email)) {
    errors.email = 'Confira o e-mail. Exemplo: reservas@hotel.com.br'
  }
  const bookingUrl = text(source, 'bookingUrl', errors, 1000, 'bookingUrl', '')
  if (bookingUrl && !isWebAddress(bookingUrl)) errors.bookingUrl = 'Use um endereço que comece com https://.'
  return {
    errors,
    value: {
      name: text(source, 'name', errors, 100),
      destination: text(source, 'destination', errors, 100, 'destination', 'Escolha um destino.'),
      summary: text(source, 'summary', errors, 160),
      description: text(source, 'description', errors, 2000),
      amenities: [...new Set(amenities)],
      photo: photo(source.photo, errors, 'photo'),
      gallery: gallery.slice(0, MAX_GALLERY + 1).map((item, index) => photo(item, errors, `gallery.${index}`)),
      whatsapp,
      email,
      bookingUrl,
    },
  }
}

function state(source: Source, errors: Errors, path = 'state') {
  const value = text(source, 'state', errors, 2, path, 'Escolha um estado.')
  if (!errors[path] && !Object.hasOwn(stateNames, value)) errors[path] = 'Escolha um estado da lista.'
  return value
}

/** Latitude e longitude, as duas ou nenhuma. */
function place(source: Source, errors: Errors, prefix = '') {
  const lat = coordinate(source.lat)
  const lng = coordinate(source.lng)
  if (lat === undefined && lng === undefined) return null
  const point = { lat: lat ?? NaN, lng: lng ?? NaN }
  if (!inBrazil(point)) {
    errors[`${prefix}${point.lat >= -34 && point.lat <= 5.5 ? 'lng' : 'lat'}`] = 'Use um lugar do Brasil. Exemplo: -29,3788 e -50,8739'
  }
  return point
}

export function checkDestination(input: unknown): Checked<Omit<Destination, 'slug'>> {
  const source = record(input)
  const errors: Errors = {}
  return {
    errors,
    value: {
      name: text(source, 'name', errors, 80),
      state: state(source, errors),
      description: text(source, 'description', errors, 160),
      photo: photo(source.photo, errors, 'photo'),
      ...place(source, errors),
      featured: source.featured === true,
    },
  }
}

const between = (value: unknown, from: number, to: number, normal: number) => {
  const number = Math.round(Number(value))
  return Number.isFinite(number) ? Math.min(to, Math.max(from, number)) : normal
}

function checkTexture(input: unknown, errors: Errors): Texture {
  const source = record(input)
  const kind = (['linho', 'imagem', 'lisa'] as const).find((item) => item === source.kind) ?? 'linho'
  const [image, original] = [source.image, source.source].map((value) =>
    typeof value === 'string' && /^\/api\/fotos\/[0-9a-f-]{36}$/.test(value) ? value : '',
  )
  if (kind === 'imagem' && !image) errors['texture.image'] = 'Envie uma imagem para a textura.'
  return {
    kind,
    relief: source.relief === true,
    image,
    source: original,
    keepColors: source.keepColors === true,
    strength: between(source.strength, 10, 100, 40),
    size: between(source.size, 80, 1200, 360),
    mirror: source.mirror === true,
  }
}

function checkSpots(input: unknown, errors: Errors): Spot[] {
  const spots = list(input).slice(0, 1000).map((item, index): Spot => {
    const source = record(item)
    const path = `spots.${index}`
    const point = place(source, errors, `${path}.`)
    if (!point) errors[`${path}.lat`] = 'Informe a latitude e a longitude.'
    return {
      name: text(source, 'name', errors, 60, `${path}.name`),
      place: text(source, 'place', errors, 80, `${path}.place`),
      state: state(source, errors, `${path}.state`),
      lat: point?.lat ?? 0,
      lng: point?.lng ?? 0,
    }
  })
  for (const [code, items] of Map.groupBy(spots, (spot) => spot.state)) {
    if (items.length > MAX_SPOTS) errors.spots = `Use até ${MAX_SPOTS} pontos por estado. Confira ${stateNames[code] ?? code}.`
  }
  return spots
}

const themeKeys: (keyof Theme)[] = ['background', 'surface', 'text', 'dark', 'shade', 'primary', 'onPrimary', 'accent']

/** Aceita só uma parte do site, como as cores, e confere as partes enviadas. */
export function checkSite(input: unknown): Checked<Partial<SiteContent>> {
  const source = record(input)
  const errors: Errors = {}
  const value: Partial<SiteContent> = {}

  if ('theme' in source) {
    const theme = record(source.theme)
    value.theme = Object.fromEntries(
      themeKeys.map((key) => {
        const color = String(theme[key] ?? '').toLowerCase()
        if (!/^#[0-9a-f]{6}$/.test(color)) errors[`theme.${key}`] = 'Use uma cor no formato #01433f.'
        return [key, color]
      }),
    ) as Theme
  }
  if ('texture' in source) value.texture = checkTexture(source.texture, errors)
  if ('spots' in source) value.spots = checkSpots(source.spots, errors)
  if ('brand' in source) value.brand = text(source, 'brand', errors, 60)
  if ('texts' in source) {
    const texts = record(source.texts)
    value.texts = Object.fromEntries(
      textKeys.map((key) => [key, text(texts, key, errors, key.endsWith('Title') ? 80 : 400, `texts.${key}`)]),
    ) as SiteContent['texts']
  }
  if ('social' in source) {
    const social = list(source.social)
    if (social.length > MAX_SOCIAL) errors.social = `Use até ${MAX_SOCIAL} redes.`
    value.social = social.slice(0, MAX_SOCIAL + 1).map((item, index): SocialLink => {
      const link = record(item)
      const path = `social.${index}`
      const url = text(link, 'url', errors, 500, `${path}.url`)
      if (url && !isWebAddress(url)) errors[`${path}.url`] = 'Use um endereço que comece com https://.'
      return {
        name: text(link, 'name', errors, 40, `${path}.name`),
        handle: text(link, 'handle', errors, 80, `${path}.handle`),
        url,
        photo: photo(link.photo, errors, `${path}.photo`),
      }
    })
  }
  for (const key of ['interludePhoto', 'eventsPhoto', 'careersPhoto', 'partnersPhoto'] as const) {
    if (key in source) value[key] = photo(source[key], errors, key)
  }
  return { value, errors }
}

export function checkPassword(password: unknown) {
  if (typeof password !== 'string' || password.length < MIN_PASSWORD) {
    return `Use pelo menos ${MIN_PASSWORD} caracteres.`
  }
  // O bcrypt ignora o que passa de 72 bytes.
  return new TextEncoder().encode(password).length > 72 ? 'Use uma senha mais curta.' : ''
}
