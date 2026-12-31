import { useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { destinations } from '../data/catalog.ts'
import { Picture } from './Picture.tsx'

/** Mais que isso, as janelas ficam estreitas demais. Os outros destinos ficam no índice da home e em /destinos. */
export const MAX_WINDOWS = 6

// Primeiro os marcados como destaque no admin, depois os outros.
const featured = [...destinations]
  .sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false))
  .slice(0, MAX_WINDOWS)

/** Uma janela por destino. A escolhida se abre e mostra o caminho para os hotéis. */
export function DestinationWindows() {
  const [active, setActive] = useState(featured[0]?.slug)

  return (
    <ul className="windows">
      {featured.map((destination, index) => {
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
              <Link className="button light" to={`/hoteis?destino=${destination.slug}`}>
                Ver hotéis em {destination.name}
              </Link>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
