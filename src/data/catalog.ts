import { fillCatalog } from './demo.ts'
import { destinations as allDestinations } from './destinations.ts'
import { hotels as allHotels } from './hotels.ts'
import { stateName } from './states.ts'
import { byName, plain } from './text.ts'
import type { Destination, Hotel } from './types.ts'

const source =
  import.meta.env.MODE === 'grande'
    ? fillCatalog(300, 500)
    : { destinations: allDestinations, hotels: allHotels }

export const hotels = source.hotels

const bySlug = new Map(hotels.map((hotel) => [hotel.slug, hotel]))
const byDestination = Map.groupBy(hotels, (hotel) => hotel.destination)

/** Só os destinos que têm algum hotel, na ordem do cadastro. */
export const destinations = source.destinations.filter((destination) => byDestination.has(destination.slug))

/** Estados em ordem alfabética, cada um com seus destinos também em ordem. */
export const states = [...Map.groupBy(destinations, (destination) => destination.state)]
  .map(([code, items]) => ({ code, name: stateName(code), destinations: items.sort(byName) }))
  .sort(byName)

const destinationBySlug = new Map(destinations.map((destination) => [destination.slug, destination]))

export const findHotel = (slug = ''): Hotel | undefined => bySlug.get(slug)
export const findDestination = (slug: string): Destination | undefined => destinationBySlug.get(slug)
export const hotelsIn = (destination: string): Hotel[] => byDestination.get(destination) ?? []

const placeText = (place: Destination | undefined) =>
  place ? `${place.name} ${place.state} ${stateName(place.state)}` : ''

const hotelText = new Map(
  hotels.map((hotel) => [
    hotel,
    plain([hotel.name, placeText(findDestination(hotel.destination)), hotel.summary, ...hotel.amenities].join(' ')),
  ]),
)
const destinationText = new Map(
  destinations.map((destination) => [destination, plain(`${placeText(destination)} ${destination.description}`)]),
)

/** Fica com os itens que têm todas as palavras, sem ligar para acentos. */
function matching<T>(items: T[], texts: Map<T, string>, search: string): T[] {
  const words = plain(search).split(/\s+/).filter(Boolean)
  return items.filter((item) => words.every((word) => texts.get(item)?.includes(word)))
}

export const searchHotels = (search: string, destination: string) =>
  matching(destination ? hotelsIn(destination) : hotels, hotelText, search)

export const searchDestinations = (search: string, state: string) =>
  matching(
    state ? destinations.filter((destination) => destination.state === state) : destinations,
    destinationText,
    search,
  )
