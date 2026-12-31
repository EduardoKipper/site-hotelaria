import { destinations } from '../data/destinations.ts'
import { hotels } from '../data/hotels.ts'
import { HotelCard } from './HotelCard.tsx'

export function DestinationList() {
  return destinations.map((destination) => (
    <section key={destination.slug} id={destination.slug}>
      <h2>
        {destination.name}, {destination.state}
      </h2>
      <p>{destination.description}</p>
      <ul className="grid">
        {hotels
          .filter((hotel) => hotel.destination === destination.slug)
          .map((hotel) => (
            <HotelCard key={hotel.slug} hotel={hotel} />
          ))}
      </ul>
    </section>
  ))
}
