import { Link, useOutletContext, useParams } from 'react-router'
import type { LayoutContext } from '../components/Layout.tsx'
import { HotelGrid } from '../components/HotelGrid.tsx'
import { ParallaxPhoto } from '../components/ParallaxPhoto.tsx'
import { Icon } from '../components/Icon.tsx'
import { amenityIcon } from '../components/amenity-icon.ts'
import { BookingForm } from '../components/BookingForm.tsx'
import { Windows, type WindowItem } from '../components/Windows.tsx'
import { findDestination, findHotel, hotelsIn } from '../data/catalog.ts'
import { site } from '../data/site.ts'
import { hotelCount } from '../../shared/text.ts'
import { NotFound } from './NotFound.tsx'

const MAX_NEIGHBORS = 3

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

  const windows: WindowItem[] = [
    { key: 'hotel', photo: hotel.photo, transitionName: `hotel-${hotel.slug}` },
    ...hotel.gallery.map((photo) => ({ key: photo.src, photo })),
  ]
  if (destination) windows.push({ key: 'cidade', photo: destination.photo, name: destination.name })
  const lastPhoto = hotel.gallery.at(-1)

  return (
    <article key={hotel.slug}>
      <title>{`${hotel.name} | ${site.brand}`}</title>
      <div className="hotel-top">
        <Link className="text-link" to="/destinos">
          Voltar aos destinos
        </Link>
        <div className="hotel-heading">
          <div>
            <h1>{hotel.name}</h1>
            {destination && (
              <p>
                {destination.name}, {destination.state}
              </p>
            )}
          </div>
          <div className="hotel-actions">
            <button type="button" className="button gold" onClick={openBooking}>
              <Icon name="calendar" />
              Reservar
            </button>
            <a className="button line" href={whatsapp} target="_blank" rel="noreferrer">
              <Icon name="whatsapp" />
              Falar no WhatsApp
            </a>
          </div>
        </div>
        <Windows items={windows} />
      </div>

      <div className="wrap section hotel-body">
        <div>
          <p className="lead">{hotel.description}</p>
          <h2>O que o hotel oferece</h2>
          <ul className="amenities">
            {hotel.amenities.map((amenity) => (
              <li key={amenity}>
                <Icon name={amenityIcon(amenity)} />
                {amenity}
              </li>
            ))}
          </ul>
        </div>
        <aside className="booking-side" aria-label="Reserva e contato">
          <BookingForm className="booking" title="Reserve sua estadia" initialHotel={hotel} onlyThisHotel />
          <a className="button light" href={whatsapp} target="_blank" rel="noreferrer">
            <Icon name="whatsapp" />
            Falar no WhatsApp
          </a>
          <a className="text-link" href={`mailto:${hotel.email}?subject=${subject}`}>
            Enviar e-mail
          </a>
        </aside>
      </div>

      {lastPhoto && <ParallaxPhoto className="hotel-photo" photo={lastPhoto} sizes="100vw" />}

      {destination && neighbors.length > 0 && (
        <section className="wrap section">
          <h2>Também em {destination.name}</h2>
          <HotelGrid hotels={neighbors.slice(0, MAX_NEIGHBORS)} compact />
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
