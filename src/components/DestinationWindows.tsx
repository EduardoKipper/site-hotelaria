import { useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { destinations } from '../data/destinations.ts'
import { Picture } from './Picture.tsx'

/** Uma janela por destino. A escolhida se abre e mostra o caminho para os hotéis. */
export function DestinationWindows() {
  const [active, setActive] = useState(destinations[0]?.slug)

  return (
    <ul className="windows">
      {destinations.map((destination, index) => {
        const open = destination.slug === active
        return (
          <li
            key={destination.slug}
            className={open ? 'window open' : 'window'}
            style={{ '--i': index } as CSSProperties}
            onPointerEnter={(event) => {
              if (event.pointerType === 'mouse') setActive(destination.slug)
            }}
          >
            <Picture
              photo={destination.photo}
              sizes="(max-width: 48rem) 100vw, 50vw"
              priority={index === 0}
              decorative
            />
            <button type="button" aria-expanded={open} onClick={() => setActive(destination.slug)}>
              <span>{destination.name}</span>
            </button>
            <div className="window-content" inert={!open}>
              <p>{destination.description}</p>
              <Link className="button light" to={{ hash: destination.slug }}>
                Ver hotéis em {destination.name}
              </Link>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
