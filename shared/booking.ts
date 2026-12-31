import type { Hotel } from './content.ts'

/** Datas no formato 2026-12-31. */
export type Trip = { checkin: string; checkout: string; adults: number; children: number }

export const MAX_ADULTS = 8
export const MAX_CHILDREN = 6

const amount = (total: number, one: string, many: string) => `${total} ${total === 1 ? one : many}`
const brazilian = (date: string) => date.split('-').reverse().join('/')

/** O dia no fuso de quem está usando o site. */
export function dateAfter(days: number, from = new Date()) {
  const date = new Date(from.getFullYear(), from.getMonth(), from.getDate() + days)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export const nextDay = (date: string) => dateAfter(1, new Date(`${date}T12:00`))

/**
 * Para onde o botão "Reservar" leva. Com o link do HBook cadastrado no hotel, os dados vão nele, com os mesmos
 * nomes que o site da Andrade Hotéis usa. Sem o link, viram uma mensagem pronta para o WhatsApp do hotel.
 */
export function bookingLink(hotel: Hotel, { checkin, checkout, adults, children }: Trip) {
  if (hotel.bookingUrl) {
    const url = new URL(hotel.bookingUrl)
    url.searchParams.set('checkin', checkin)
    url.searchParams.set('checkout', checkout)
    url.searchParams.set('adults', String(adults))
    if (children > 0) url.searchParams.set('children', String(children))
    else url.searchParams.delete('children')
    return url.href
  }
  const guests = [amount(adults, 'adulto', 'adultos')]
  if (children > 0) guests.push(amount(children, 'criança', 'crianças'))
  const message = [
    `Olá! Quero fazer uma reserva: ${hotel.name}.`,
    `Chegada: ${brazilian(checkin)}`,
    `Saída: ${brazilian(checkout)}`,
    `Hóspedes: ${guests.join(' e ')}`,
  ].join('\n')
  return `https://wa.me/${hotel.whatsapp}?text=${encodeURIComponent(message)}`
}
