import { useState } from 'react'
import { Link } from 'react-router'
import { findHotel } from '../data/catalog.ts'
import { content } from '../data/source.ts'
import { ParallaxPhoto } from './ParallaxPhoto.tsx'

const PAGE_SIZE = 10

export function EventList() {
  const [visible, setVisible] = useState(PAGE_SIZE)
  const { events } = content

  return (
    <>
      <ul className="event-list">
        {events.slice(0, visible).map((event) => {
          const hotel = findHotel(event.hotel)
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
      {events.length === 0 && <p>Nenhum evento marcado no momento.</p>}
      {events.length > visible && (
        <p className="explorer-more">
          <button className="button" type="button" onClick={() => setVisible(visible + PAGE_SIZE)}>
            Mostrar mais eventos
          </button>
        </p>
      )}
    </>
  )
}
