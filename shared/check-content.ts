// Regras do conteúdo editado no admin. O servidor grava só o que sai daqui.
import {
  textKeys,
  type Destination,
  type Hotel,
  type HotelEvent,
  type Photo,
  type SiteContent,
  type SocialLink,
  type Theme,
} from './content.ts'
import type { Errors } from './forms.ts'
import { stateNames } from './states.ts'

export const MAX_PHOTO_BYTES = 800 * 1024
export const MAX_GALLERY = 12
export const MAX_SOCIAL = 4
export const MIN_PASSWORD = 10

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

export function checkDestination(input: unknown): Checked<Omit<Destination, 'slug'>> {
  const source = record(input)
  const errors: Errors = {}
  const state = text(source, 'state', errors, 2, 'state', 'Escolha um estado.')
  if (!errors.state && !Object.hasOwn(stateNames, state)) errors.state = 'Escolha um estado da lista.'
  return {
    errors,
    value: {
      name: text(source, 'name', errors, 80),
      state,
      description: text(source, 'description', errors, 160),
      photo: photo(source.photo, errors, 'photo'),
      featured: source.featured === true,
    },
  }
}

export function checkEvent(input: unknown): Checked<Omit<HotelEvent, 'slug'>> {
  const source = record(input)
  const errors: Errors = {}
  return {
    errors,
    value: {
      title: text(source, 'title', errors, 100),
      hotel: text(source, 'hotel', errors, 100, 'hotel', ''),
      when: text(source, 'when', errors, 100),
      description: text(source, 'description', errors, 600),
      photo: photo(source.photo, errors, 'photo'),
    },
  }
}

const themeKeys: (keyof Theme)[] = ['background', 'surface', 'text', 'dark', 'primary', 'onPrimary', 'accent']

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
  for (const key of ['interludePhoto', 'careersPhoto', 'partnersPhoto'] as const) {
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
