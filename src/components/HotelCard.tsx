import { useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'
import { Link, useViewTransitionState } from 'react-router'
import { findDestination } from '../data/catalog.ts'
import type { Hotel } from '../../shared/content.ts'
import { Picture } from './Picture.tsx'

// Cada foto se abre só na primeira vez, para não repetir ao voltar de uma página de hotel.
const opened = new Set<string>()

const photoVariants = {
  closed: { clipPath: 'inset(12% 32% 12% 32% round 400px)' },
  open: { clipPath: 'inset(0% 0% 0% 0% round 0px)' },
}

export function HotelCard({ hotel }: { hotel: Hotel }) {
  const destination = findDestination(hotel.destination)
  const to = `/hoteis/${hotel.slug}`
  const isTransitioning = useViewTransitionState(to)
  const reduced = useReducedMotion()
  const skip = reduced || opened.has(hotel.slug)

  return (
    <m.li
      className="hotel-card"
      initial={skip ? false : 'closed'}
      whileInView="open"
      viewport={{ once: true, amount: 0.3 }}
      onViewportEnter={() => opened.add(hotel.slug)}
    >
      <Link to={to} viewTransition>
        <div
          className="hotel-card-photo"
          style={{ viewTransitionName: isTransitioning ? `hotel-${hotel.slug}` : undefined }}
        >
          <m.div
            className="fill"
            variants={photoVariants}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            <Picture photo={hotel.photo} sizes="(max-width: 48rem) 100vw, 55vw" />
          </m.div>
        </div>
        <h3>{hotel.name}</h3>
        {destination && (
          <p className="hotel-card-place">
            {destination.name}, {destination.state}
          </p>
        )}
        <p>{hotel.summary}</p>
      </Link>
    </m.li>
  )
}
