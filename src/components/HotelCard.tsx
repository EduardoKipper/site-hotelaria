import { Link } from 'react-router'
import type { Hotel } from '../data/types.ts'

export function HotelCard({ hotel }: { hotel: Hotel }) {
  return (
    <li className="card">
      <h3>
        <Link to={`/hoteis/${hotel.slug}`}>{hotel.name}</Link>
      </h3>
      <p>{hotel.summary}</p>
    </li>
  )
}
