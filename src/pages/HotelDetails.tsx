import { useParams } from 'react-router'
import { destinations } from '../data/destinations.ts'
import { hotels } from '../data/hotels.ts'
import { NotFound } from './NotFound.tsx'

export function HotelDetails() {
  const { slug } = useParams()
  const hotel = hotels.find((item) => item.slug === slug)
  if (!hotel) return <NotFound />

  const destination = destinations.find((item) => item.slug === hotel.destination)
  const message = encodeURIComponent(`Olá! Gostaria de saber mais sobre o ${hotel.name}.`)
  const subject = encodeURIComponent(`Contato pelo site: ${hotel.name}`)

  return (
    <>
      <h1>{hotel.name}</h1>
      {destination && (
        <p>
          {destination.name}, {destination.state}
        </p>
      )}
      <p>{hotel.description}</p>
      <h2>O que o hotel oferece</h2>
      <ul>
        {hotel.amenities.map((amenity) => (
          <li key={amenity}>{amenity}</li>
        ))}
      </ul>
      <p className="actions">
        <a className="button" href={`https://wa.me/${hotel.whatsapp}?text=${message}`} target="_blank" rel="noreferrer">
          Falar no WhatsApp
        </a>
        <a className="button" href={`mailto:${hotel.email}?subject=${subject}`}>
          Enviar e-mail
        </a>
      </p>
    </>
  )
}
