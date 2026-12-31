import { Link, useOutletContext, useParams } from 'react-router'
import type { LayoutContext } from '../components/Layout.tsx'
import { HotelGrid } from '../components/HotelGrid.tsx'
import { ParallaxPhoto } from '../components/ParallaxPhoto.tsx'
import { Picture } from '../components/Picture.tsx'
import { findDestination, findHotel, hotelsIn } from '../data/catalog.ts'
import { site } from '../data/site.ts'
import { hotelCount } from '../../shared/text.ts'
import { NotFound } from './NotFound.tsx'

const MAX_NEIGHBORS = 4

export function HotelDetails() {
  const { slug } = useParams()
  const { openBooking } = useOutletContext<LayoutContext>()
  const hotel = findHotel(slug)
  if (!hotel) return <NotFound />

  const destination = findDestination(hotel.destination)
  const neighbors = hotelsIn(hotel.destination).filter((item) => item !== hotel)
  const message = encodeURIComponent(`Olá! Gostaria de saber mais sobre o ${hotel.name}.`)
  const whatsapp = `https://wa.me/${hotel.whatsapp}?text=${message}`
  const subject = encodeURIComponent(`Contato pelo site: ${hotel.name}`)

  return (
    <article key={hotel.slug}>
      <title>{`${hotel.name} | ${site.brand}`}</title>
      <div className="hotel-hero">
        <div className="fill" style={{ viewTransitionName: `hotel-${hotel.slug}` }}>
          <Picture photo={hotel.photo} sizes="100vw" priority />
        </div>
        <div className="fill shade" />
        <div className="wrap hotel-hero-text">
          <h1>{hotel.name}</h1>
          {destination && (
            <p>
              {destination.name}, {destination.state}
            </p>
          )}
          <div className="hotel-hero-actions">
            <button type="button" className="button gold" onClick={openBooking}>
              Reservar
            </button>
            <a className="button light" href={whatsapp} target="_blank" rel="noreferrer">
              Falar no WhatsApp
            </a>
          </div>
        </div>
      </div>

      <div className="wrap section hotel-body">
        <div>
          <p className="lead">{hotel.description}</p>
          <h2>O que o hotel oferece</h2>
          <ul className="amenities">
            {hotel.amenities.map((amenity) => (
              <li key={amenity}>{amenity}</li>
            ))}
          </ul>
        </div>
        <aside className="contact" aria-label="Contato">
          <h2>Fale com o hotel</h2>
          <p>Tire dúvidas e combine sua estadia com a equipe.</p>
          <div className="contact-actions">
            <a className="button gold" href={whatsapp} target="_blank" rel="noreferrer">
              Falar no WhatsApp
            </a>
            <a className="button light" href={`mailto:${hotel.email}?subject=${subject}`}>
              Enviar e-mail
            </a>
          </div>
        </aside>
      </div>

      <div className="wrap gallery">
        {hotel.gallery.map((photo) => (
          <ParallaxPhoto key={photo.src} photo={photo} sizes="(max-width: 48rem) 100vw, 50vw" />
        ))}
      </div>

      {destination && neighbors.length > 0 && (
        <section className="wrap section">
          <h2>Também em {destination.name}</h2>
          <HotelGrid hotels={neighbors.slice(0, MAX_NEIGHBORS)} />
          {neighbors.length > MAX_NEIGHBORS && (
            <p className="explorer-more">
              <Link className="button" to={`/hoteis?destino=${destination.slug}`}>
                Ver os {hotelCount(neighbors.length + 1)} em {destination.name}
              </Link>
            </p>
          )}
        </section>
      )}
    </article>
  )
}
