import { Link } from 'react-router'
import { events } from '../data/events.ts'
import { hotels } from '../data/hotels.ts'
import { site } from '../data/site.ts'

export function Events() {
  return (
    <>
      <h1>Eventos</h1>
      <p>{site.texts.eventsIntro}</p>
      <ul className="grid">
        {events.map((event) => {
          const hotel = hotels.find((item) => item.slug === event.hotel)
          return (
            <li key={event.slug} className="card">
              <h2>{event.title}</h2>
              <p>{event.description}</p>
              {hotel && <Link to={`/hoteis/${hotel.slug}`}>{hotel.name}</Link>}
            </li>
          )
        })}
      </ul>
    </>
  )
}
