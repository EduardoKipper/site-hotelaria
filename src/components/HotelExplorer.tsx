import { searchHotels, states } from '../data/catalog.ts'
import { hotelCount } from '../../shared/text.ts'
import { Explorer } from './Explorer.tsx'
import { HotelGrid } from './HotelGrid.tsx'

const PAGE_SIZE = 12

export function HotelExplorer() {
  return (
    <Explorer
      filterKey="destino"
      filterLabel="Destino"
      allLabel="Todos os destinos"
      searchLabel="Buscar hotel"
      placeholder="Nome, cidade ou piscina"
      pageSize={PAGE_SIZE}
      search={searchHotels}
      count={hotelCount}
      render={(visible, total) => <HotelGrid hotels={visible} compact={total > PAGE_SIZE} />}
    >
      {states.map((state) => (
        <optgroup key={state.code} label={state.name}>
          {state.destinations.map((destination) => (
            <option key={destination.slug} value={destination.slug}>
              {destination.name}, {state.code}
            </option>
          ))}
        </optgroup>
      ))}
    </Explorer>
  )
}
