import assert from 'node:assert/strict'
import { test } from 'node:test'
import { exampleContent } from '../db/example/index.ts'
import { bookingLink, dateAfter, nextDay } from '../shared/booking.ts'
import { checkHotel } from '../shared/check-content.ts'

const hotel = exampleContent.hotels[0]
const trip = { checkin: '2026-12-31', checkout: '2027-01-02', adults: 2, children: 1 }

test('leva os dados no link do HBook e mantém o que já estava nele', () => {
  const bookingUrl = 'https://reservas.example.com/BookingChain?chainId=abc&cities=balne%C3%A1rio+pi%C3%A7arras'
  const url = new URL(bookingLink({ ...hotel, bookingUrl }, trip))
  assert.deepEqual(Object.fromEntries(url.searchParams), {
    chainId: 'abc',
    cities: 'balneário piçarras',
    checkin: '2026-12-31',
    checkout: '2027-01-02',
    adults: '2',
    children: '1',
  })
  assert.ok(!bookingLink({ ...hotel, bookingUrl }, { ...trip, children: 0 }).includes('children'))
})

test('sem o link, prepara a mensagem do WhatsApp', () => {
  const url = new URL(bookingLink(hotel, trip))
  assert.equal(url.origin + url.pathname, `https://wa.me/${hotel.whatsapp}`)
  assert.equal(
    url.searchParams.get('text'),
    `Olá! Quero fazer uma reserva: ${hotel.name}.\nChegada: 31/12/2026\nSaída: 02/01/2027\nHóspedes: 2 adultos e 1 criança`,
  )
})

test('calcula os dias na virada do mês e do ano', () => {
  assert.equal(nextDay('2026-12-31'), '2027-01-01')
  assert.equal(nextDay('2028-02-28'), '2028-02-29')
  assert.equal(dateAfter(0, new Date(2026, 11, 31, 23, 59)), '2026-12-31')
})

test('o link de reservas é opcional, mas precisa ser https', () => {
  assert.equal(checkHotel(hotel).errors.bookingUrl, undefined)
  assert.equal(checkHotel({ ...hotel, bookingUrl: 'https://reservas.example.com/x' }).errors.bookingUrl, undefined)
  assert.ok(checkHotel({ ...hotel, bookingUrl: 'javascript:alert(1)' }).errors.bookingUrl)
})
