import type { Hotel } from '../data/types.ts'
import { HotelCard } from './HotelCard.tsx'

export function HotelGrid({ hotels }: { hotels: Hotel[] }) {
  return (
    <ul className="hotel-grid">
      {hotels.map((hotel) => (
        <HotelCard key={hotel.slug} hotel={hotel} />
      ))}
    </ul>
  )
}
