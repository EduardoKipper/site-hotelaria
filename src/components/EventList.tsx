import { Link } from 'react-router'
import { events } from '../data/events.ts'
import { hotels } from '../data/hotels.ts'
import { ParallaxPhoto } from './ParallaxPhoto.tsx'

export function EventList() {
  return (
    <ul className="event-list">
      {events.map((event) => {
        const hotel = hotels.find((item) => item.slug === event.hotel)
        return (
          <li key={event.slug} className="event">
            <ParallaxPhoto photo={event.photo} sizes="(max-width: 48rem) 100vw, 45vw" />
            <div>
              <h2>{event.title}</h2>
              <p className="event-when">{event.when}</p>
              <p>{event.description}</p>
              {hotel && (
                <Link className="text-link" to={`/hoteis/${hotel.slug}`} viewTransition>
                  {hotel.name}
                </Link>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
