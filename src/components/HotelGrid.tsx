import type { Hotel } from '../../shared/content.ts'
import { HotelCard } from './HotelCard.tsx'

/** Em listas longas, os cartões ficam menores e iguais, mais fáceis de percorrer. */
export function HotelGrid({ hotels, compact = false }: { hotels: Hotel[]; compact?: boolean }) {
  return (
    <ul className={compact ? 'hotel-grid compact' : 'hotel-grid'}>
      {hotels.map((hotel) => (
        <HotelCard key={hotel.slug} hotel={hotel} />
      ))}
    </ul>
  )
}
