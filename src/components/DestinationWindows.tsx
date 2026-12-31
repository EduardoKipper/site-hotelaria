import { useState } from 'react'
import { Link } from 'react-router'
import { destinations, hotelsIn } from '../data/catalog.ts'
import { hotelCount } from '../../shared/text.ts'
import { Icon, RoundButton } from './Icon.tsx'
import { Windows } from './Windows.tsx'

/** Mais que isso, as janelas ficam estreitas demais. As setas mostram os outros destinos. */
const PER_PAGE = 6

// Primeiro os marcados como destaque no admin, depois os outros.
const ordered = [...destinations].sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false))
const pages = Math.ceil(ordered.length / PER_PAGE)

/** Uma janela por destino. O botão da janela aberta leva à cidade no mapa. */
export function DestinationWindows({ onChoose }: { onChoose: (slug: string) => void }) {
  const [page, setPage] = useState(0)
  const first = page * PER_PAGE
  const visible = ordered.slice(first, first + PER_PAGE)
  const turn = (step: number) => setPage((page + step + pages) % pages)

  return (
    <>
      <Windows
        key={page}
        items={visible.map((destination) => ({
          key: destination.slug,
          photo: destination.photo,
          name: destination.name,
          content: (
            <>
              <p>{destination.description}</p>
              <button type="button" className="button light" onClick={() => onChoose(destination.slug)}>
                <Icon name="bed" />
                Ver {hotelCount(hotelsIn(destination.slug).length)}
              </button>
            </>
          ),
        }))}
      />
      <div className="hero-turn">
        {pages > 1 && (
          <div className="arrows">
            <RoundButton icon="previous" label="Destinos anteriores" onClick={() => turn(-1)} />
            <RoundButton icon="next" label="Próximos destinos" onClick={() => turn(1)} />
            <span role="status">
              {first + 1} a {first + visible.length} de {ordered.length} destinos
            </span>
          </div>
        )}
        <Link className="text-link" to="/destinos">
          Ver todos os destinos
        </Link>
      </div>
    </>
  )
}
