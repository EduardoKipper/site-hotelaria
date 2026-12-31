import { HotelCard } from '../components/HotelCard.tsx'
import { hotels } from '../data/hotels.ts'

export function Hotels() {
  return (
    <>
      <h1>Hotéis</h1>
      <ul className="grid">
        {hotels.map((hotel) => (
          <HotelCard key={hotel.slug} hotel={hotel} />
        ))}
      </ul>
    </>
  )
}
