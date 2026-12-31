import { lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router'
import { BookingForm } from '../components/BookingForm.tsx'
import { DestinationWindows } from '../components/DestinationWindows.tsx'
import { Interlude } from '../components/Interlude.tsx'
import { Picture } from '../components/Picture.tsx'
import { RegionBands } from '../components/RegionBands.tsx'
import { sceneNames, Scenes, SCENES_QUERY } from '../components/scenes.ts'
import { SocialStrip } from '../components/SocialStrip.tsx'
import { destinations } from '../data/catalog.ts'
import { site } from '../data/site.ts'
import type { MapView } from '../map/view.ts'
import '../styles/home.css'
import '../styles/map.css'
import '../styles/scenes.css'

const BrazilMap = lazy(() => import('../map/BrazilMap.tsx').then((module) => ({ default: module.BrazilMap })))

const more = [
  { to: '/eventos', title: 'Eventos', text: site.texts.eventsIntro, photo: site.eventsPhoto },
  { to: '/trabalhe-conosco', title: 'Trabalhe conosco', text: site.texts.careersIntro, photo: site.careersPhoto },
  { to: '/seja-nosso-parceiro', title: 'Seja nosso parceiro', text: site.texts.partnersIntro, photo: site.partnersPhoto },
]

const watchScenes = (changed: () => void) => {
  const query = matchMedia(SCENES_QUERY)
  query.addEventListener('change', changed)
  return () => query.removeEventListener('change', changed)
}

const firstCity = (destinations.find(({ featured }) => featured) ?? destinations[0])?.slug ?? ''

export function Home() {
  const page = useRef<HTMLDivElement>(null)
  const scenes = useRef<Scenes>(null)
  const byScene = useSyncExternalStore(watchScenes, () => matchMedia(SCENES_QUERY).matches)
  const [scene, setScene] = useState(0)
  const [view, setView] = useState<MapView>({ region: '', state: '', city: firstCity, spot: '' })

  useEffect(() => {
    if (!byScene) return
    // O rodapé faz parte da última cena, então a busca começa na página inteira.
    const running = new Scenes(page.current!.closest<HTMLElement>('.site')!, setScene)
    scenes.current = running
    return () => {
      running.stop()
      scenes.current = null
    }
  }, [byScene])

  function openCity(city: string) {
    setView({ region: '', state: '', city, spot: '' })
    if (scenes.current) scenes.current.goToMap()
    else document.getElementById('destinos')?.scrollIntoView()
  }

  return (
    <div ref={page} className={byScene ? 'home by-scene' : 'home'}>
      <title>{site.brand}</title>
      <div className="hero">
        <div className="hero-text">
          <h1>{site.texts.homeTitle}</h1>
          <p>{site.texts.homeIntro}</p>
        </div>
        <DestinationWindows onChoose={openCity} />
      </div>
      <section className="home-booking">
        <div className="wrap">
          <BookingForm className="booking bar" title="Reserve sua estadia" />
        </div>
      </section>
      {destinations.length > 0 && (
        <>
          <Suspense fallback={<section className="map-section wrap" id="destinos" />}>
            <BrazilMap view={view} onView={setView} />
          </Suspense>
          <RegionBands />
        </>
      )}
      <Interlude />
      {site.social.length > 0 && <SocialStrip />}
      <section className="wrap more-section" aria-label="Eventos, vagas e parcerias">
        <ul className="more">
          {more.map(({ to, title, text, photo }) => (
            <li key={to}>
              <Link to={to}>
                <Picture photo={photo} sizes="(max-width: 48rem) 100vw, 33vw" decorative />
                <h3>{title}</h3>
                <p>{text}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      {byScene && (
        <nav className="scene-dots" aria-label="Cenas da página">
          {sceneNames.map((name, index) => (
            <button
              key={name}
              type="button"
              aria-label={name}
              aria-current={index === scene ? 'true' : undefined}
              onClick={() => scenes.current?.go(index)}
            >
              <span aria-hidden="true">{name}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  )
}
