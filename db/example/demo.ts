import { destinations } from './destinations.ts'
import { hotels } from './hotels.ts'
import { spots } from './places.ts'
import { slugify } from '../../shared/text.ts'
import type { Destination, Hotel } from '../../shared/content.ts'

const beginnings = [
  'Águas', 'Barra', 'Campos', 'Enseada', 'Lagoa', 'Monte', 'Morro', 'Pedra', 'Ponta', 'Porto',
  'Praia', 'Ribeirão', 'Santana', 'São Bento', 'São João', 'Serra', 'Vale', 'Várzea', 'Vila', 'Vista',
]
const endings = [
  'Alegre', 'da Aurora', 'da Mata', 'das Flores', 'das Palmeiras', 'do Cedro', 'do Leste', 'do Norte',
  'do Poente', 'do Sul', 'dos Ipês', 'dos Ventos', 'Formosa', 'Grande', 'Serena',
]
const states = [
  'RS', 'SC', 'PR', 'SP', 'RJ', 'MG', 'ES', 'GO', 'MS', 'MT', 'BA', 'SE', 'AL', 'PE', 'PB', 'RN', 'CE', 'PI',
  'MA', 'PA', 'AM', 'TO',
]
const kinds = ['Hotel', 'Pousada', 'Casa']

/** Catálogo grande com lugares e hotéis inventados, para testar o site cheio (npm run dev:grande). */
export function fillCatalog(destinationTotal: number, hotelTotal: number) {
  const names = beginnings.flatMap((beginning) => endings.map((ending) => `${beginning} ${ending}`))
  const extraDestinations = names.slice(0, destinationTotal - destinations.length).map((name, index): Destination => {
    const model = destinations[index % destinations.length]
    const state = states[(index * 7) % states.length]
    const known = spots.filter((spot) => spot.state === state)
    const near = known[index % known.length]
    // Espalha as cidades em volta dos pontos conhecidos. O mapa puxa para dentro quem sair do estado.
    const lat = near.lat + ((index * 37) % 21) / 10 - 1
    const lng = near.lng + ((index * 53) % 21) / 10 - 1
    return { ...model, slug: slugify(name), name, state, lat, lng }
  })
  const extraHotels = Array.from({ length: hotelTotal - hotels.length }, (_, index): Hotel => {
    const destination = extraDestinations[index % extraDestinations.length]
    const name = `${kinds[Math.floor(index / extraDestinations.length) % kinds.length]} ${destination.name}`
    return { ...hotels[index % hotels.length], slug: slugify(name), name, destination: destination.slug }
  })
  return { destinations: [...destinations, ...extraDestinations], hotels: [...hotels, ...extraHotels] }
}
