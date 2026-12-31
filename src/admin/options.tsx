import type { Destination, Hotel } from '../../shared/content.ts'
import { stateName } from '../../shared/states.ts'
import { byName } from '../../shared/text.ts'

/** Destinos agrupados por estado, para escolher em uma lista longa. */
export function DestinationOptions({ destinations }: { destinations: Destination[] }) {
  const states = [...Map.groupBy(destinations, (item) => item.state)]
    .map(([code, items]) => ({ name: stateName(code), items: items.sort(byName) }))
    .sort(byName)
  return states.map((state) => (
    <optgroup key={state.name} label={state.name}>
      {state.items.map((item) => (
        <option key={item.slug} value={item.slug}>
          {item.name}
        </option>
      ))}
    </optgroup>
  ))
}

export function HotelOptions({ hotels }: { hotels: Hotel[] }) {
  return [...hotels].sort(byName).map((hotel) => (
    <option key={hotel.slug} value={hotel.slug}>
      {hotel.name}
    </option>
  ))
}
