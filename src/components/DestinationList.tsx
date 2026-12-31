import { destinations } from '../data/destinations.ts'
import { hotels } from '../data/hotels.ts'
import { HotelGrid } from './HotelGrid.tsx'
import { ParallaxPhoto } from './ParallaxPhoto.tsx'

export function DestinationList({ withPhoto = false }: { withPhoto?: boolean }) {
  return destinations.map((destination) => (
    <section key={destination.slug} id={destination.slug} className="destination wrap">
      <header className={withPhoto ? 'destination-header with-photo' : 'destination-header'}>
        {withPhoto && (
          <ParallaxPhoto photo={destination.photo} sizes="(max-width: 48rem) 60vw, 25vw" className="capsule" />
        )}
        <div>
          <h2>
            {destination.name}, {destination.state}
          </h2>
          <p>
            {destination.description}
          </p>
        </div>
      </header>
      <HotelGrid hotels={hotels.filter((hotel) => hotel.destination === destination.slug)} />
    </section>
  ))
}
