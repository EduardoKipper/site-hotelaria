import { Link } from 'react-router'
import { BookingForm } from '../components/BookingForm.tsx'
import { DestinationIndex } from '../components/DestinationIndex.tsx'
import { DestinationWindows, MAX_WINDOWS } from '../components/DestinationWindows.tsx'
import { HotelExplorer } from '../components/HotelExplorer.tsx'
import { Interlude } from '../components/Interlude.tsx'
import { SocialWindows } from '../components/SocialWindows.tsx'
import { destinations } from '../data/catalog.ts'
import { site } from '../data/site.ts'

const hasMoreDestinations = destinations.length > MAX_WINDOWS

export function Home() {
  return (
    <>
      <title>{site.brand}</title>
      <div className="hero">
        <div className="hero-text">
          <h1>{site.texts.homeTitle}</h1>
          <div>
            <p>{site.texts.homeIntro}</p>
            {hasMoreDestinations && (
              <Link className="text-link" to="/destinos">
                Ver os {destinations.length} destinos
              </Link>
            )}
          </div>
        </div>
        <DestinationWindows />
      </div>
      <section className="home-booking">
        <div className="wrap">
          <h2>Reserve sua estadia</h2>
          <BookingForm className="booking bar" />
        </div>
      </section>
      {hasMoreDestinations && (
        <section className="wrap section before-section">
          <h2>{site.texts.homeDestinationsTitle}</h2>
          <DestinationIndex />
        </section>
      )}
      <section className="wrap section">
        <h2>{site.texts.homeHotelsTitle}</h2>
        <HotelExplorer />
      </section>
      <Interlude />
      {site.social.length > 0 && <SocialWindows />}
    </>
  )
}
