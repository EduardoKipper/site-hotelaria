import { Link } from 'react-router'
import { hotelsIn, searchDestinations, states } from '../data/catalog.ts'
import { destinationCount, hotelCount } from '../../shared/text.ts'
import { Explorer } from './Explorer.tsx'
import { Picture } from './Picture.tsx'

export function DestinationExplorer() {
  return (
    <Explorer
      filterKey="estado"
      filterLabel="Estado"
      allLabel="Todos os estados"
      searchLabel="Buscar destino"
      placeholder="Cidade, estado ou praia"
      pageSize={20}
      search={searchDestinations}
      count={destinationCount}
      render={(visible) => (
        <ul className="destination-grid">
          {visible.map((destination) => (
            <li key={destination.slug}>
              <Link to={`/hoteis?destino=${destination.slug}`}>
                <div className="destination-photo">
                  <Picture photo={destination.photo} sizes="(max-width: 48rem) 45vw, 20vw" decorative />
                </div>
                <h2>
                  {destination.name}, {destination.state}
                </h2>
                <p>{destination.description}</p>
                <p className="destination-count">{hotelCount(hotelsIn(destination.slug).length)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    >
      {states.map((state) => (
        <option key={state.code} value={state.code}>
          {state.name}
        </option>
      ))}
    </Explorer>
  )
}
