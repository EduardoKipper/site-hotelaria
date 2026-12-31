import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { destinations, hotelsIn } from '../data/catalog.ts'
import { site } from '../data/site.ts'
import type { Destination } from '../../shared/content.ts'
import { regions } from '../../shared/states.ts'
import { cityCount, hotelCount } from '../../shared/text.ts'
import { Icon, RoundButton } from './Icon.tsx'
import { Picture } from './Picture.tsx'

const MAX_HOTELS = 4

const bands = regions
  .map(({ name, states }) => {
    const cities = destinations.filter((destination) => states.includes(destination.state))
    return { name, cities, hotels: cities.reduce((sum, city) => sum + hotelsIn(city.slug).length, 0) }
  })
  .filter(({ cities }) => cities.length > 0)

/** As cidades de cada região. Uma região fica aberta por vez. */
export function RegionBands() {
  const [open, setOpen] = useState(() => (bands.find(({ name }) => name === 'Nordeste') ?? bands[0])?.name)

  return (
    <section className="regions">
      <div className="wrap">
        <h2>{site.texts.homeHotelsTitle}</h2>
      </div>
      <div className="bands">
        {bands.map(({ name, cities, hotels }) => (
          <div key={name} className={open === name ? 'band open' : 'band'}>
            <button type="button" className="band-title" aria-expanded={open === name} onClick={() => setOpen(open === name ? '' : name)}>
              <strong>{name}</strong>
              <span className="band-count">
                {cityCount(cities.length)}, {hotelCount(hotels)}
              </span>
              <span className="band-sign" aria-hidden="true" />
            </button>
            {open === name && <CityReel region={name} cities={cities} />}
          </div>
        ))}
      </div>
    </section>
  )
}

/** As cidades passam sozinhas, uma por vez e sem fim. Se todas cabem na tela, ficam paradas. */
function CityReel({ region, cities }: { region: string; cities: Destination[] }) {
  const reel = useRef<HTMLDivElement>(null)
  const held = useRef(false)
  const [moves, setMoves] = useState(false)
  const [paused, setPaused] = useState(false)
  const [turns, setTurns] = useState(0)

  useEffect(() => {
    const element = reel.current!
    const measure = () => {
      const items = [...element.children] as HTMLElement[]
      const last = items[cities.length - 1]
      const { paddingLeft, paddingRight } = getComputedStyle(element)
      const room = element.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight)
      setMoves(last.offsetLeft + last.offsetWidth - items[0].offsetLeft > room + 1)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [cities])

  // As cidades aparecem duas vezes. Na segunda, a faixa volta ao mesmo ponto da primeira, sem dar para notar.
  function roll(step: 1 | -1) {
    const element = reel.current
    if (!element || element.children.length <= cities.length) return
    const places = ([...element.children] as HTMLElement[]).map((item) => item.offsetLeft)
    const loop = places[cities.length] - places[0]
    if (step > 0 && element.scrollLeft >= loop - 2) element.scrollTo({ left: element.scrollLeft - loop, behavior: 'instant' })
    if (step < 0 && element.scrollLeft < 2) element.scrollTo({ left: element.scrollLeft + loop, behavior: 'instant' })
    const now = element.scrollLeft
    const stops = places.map((place) => place - places[0])
    const next = step > 0 ? stops.find((stop) => stop > now + 8) : stops.findLast((stop) => stop < now - 8)
    if (next === undefined) return
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    element.scrollTo({ left: next, behavior: calm ? 'instant' : 'smooth' })
  }

  useEffect(() => {
    if (!moves || paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(() => {
      if (!held.current && !document.hidden) roll(1)
    }, 3200)
    return () => clearInterval(timer)
    // turns recomeça a contagem depois de um clique nas setas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moves, paused, turns])

  const hold = () => void (held.current = true)
  const free = () => void (held.current = false)
  const turn = (step: 1 | -1) => {
    roll(step)
    setTurns(turns + 1)
  }

  return (
    <>
      <div
        ref={reel}
        className="reel"
        role="region"
        aria-label={`Cidades da região ${region}`}
        tabIndex={0}
        onMouseEnter={hold}
        onMouseLeave={free}
        onFocus={hold}
        onBlur={free}
        onTouchStart={hold}
        onTouchEnd={free}
        onTouchCancel={free}
      >
        {(moves ? [false, true] : [false]).flatMap((copy) =>
          cities.map((city) => <CityCard key={`${city.slug}-${copy}`} city={city} copy={copy} />),
        )}
      </div>
      {moves && (
        <div className="arrows reel-arrows">
          <RoundButton icon="previous" label="Cidades anteriores" onClick={() => turn(-1)} />
          <RoundButton
            icon={paused ? 'play' : 'pause'}
            label={paused ? 'Continuar o movimento' : 'Pausar o movimento'}
            onClick={() => setPaused(!paused)}
          />
          <RoundButton icon="next" label="Próximas cidades" onClick={() => turn(1)} />
        </div>
      )}
    </>
  )
}

function CityCard({ city, copy }: { city: Destination; copy: boolean }) {
  const hotels = hotelsIn(city.slug)
  const shown = hotels.length > MAX_HOTELS ? hotels.slice(0, MAX_HOTELS - 1) : hotels
  return (
    <div className="reel-city" inert={copy}>
      <div className="reel-photo">
        <Picture photo={city.photo} sizes="18rem" decorative />
        <h3>{city.name}</h3>
      </div>
      <ul>
        {shown.map((hotel) => (
          <li key={hotel.slug}>
            <Link to={`/hoteis/${hotel.slug}`}>{hotel.name}</Link>
          </li>
        ))}
        {shown.length < hotels.length && (
          <li>
            <Link className="reel-all" to={`/hoteis?destino=${city.slug}`}>
              <Icon name="bed" />
              Ver os {hotelCount(hotels.length)}
            </Link>
          </li>
        )}
      </ul>
    </div>
  )
}
