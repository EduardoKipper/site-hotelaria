import { Link } from 'react-router'
import { states } from '../data/catalog.ts'
import { destinationCount } from '../../shared/text.ts'

/** Todos os destinos da rede, por estado. Cada estado se abre para mostrar as cidades. */
export function DestinationIndex() {
  return (
    <div className="destination-index">
      {states.map((state) => (
        <details key={state.code}>
          <summary>
            <span>{state.name}</span>
            <span className="index-count">{destinationCount(state.destinations.length)}</span>
          </summary>
          <ul>
            {state.destinations.map((destination) => (
              <li key={destination.slug}>
                <Link to={`/hoteis?destino=${destination.slug}`}>{destination.name}</Link>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  )
}
