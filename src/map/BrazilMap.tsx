import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { HotelPicker } from '../components/HotelPicker.tsx'
import { Icon, RoundButton } from '../components/Icon.tsx'
import { Picture } from '../components/Picture.tsx'
import { destinations, findDestination, hotelsIn, states } from '../data/catalog.ts'
import { site } from '../data/site.ts'
import type { Destination, Hotel, Spot } from '../../shared/content.ts'
import relief from '../textures/relevo-claro.webp'
import { distance, type Point } from '../../shared/geo.ts'
import { regions, stateName } from '../../shared/states.ts'
import { cityCount, hotelCount } from '../../shared/text.ts'
import { brazilDots, isFarIsland, project, shapes, spread, type XY } from './geometry.ts'
import { placeLabels, type Pin, type PlacedPin } from './labels.ts'
import type { MapView } from './view.ts'

const MAX_HOTELS = 4
/** Com mais cidades que isso em um estado, as fotos não cabem e viram pontos. */
const MAX_PHOTOS = 14

const placeOf = ({ lat, lng }: Destination): Point | null => (lat !== undefined && lng !== undefined ? { lat, lng } : null)

const registered = new Set(destinations.map(({ state }) => state))
const allStates = Object.keys(shapes)
const emptyLand = allStates.filter((state) => !registered.has(state)).map((state) => shapes[state].path).join('')
const paintedStates = allStates.filter((state) => registered.has(state))
const paintedLand = paintedStates.map((state) => shapes[state].path).join('')

const brazil = brazilDots(destinations.map((city) => ({ state: city.state, at: placeOf(city) })))
const onBrazil = new Map(destinations.map((city, index) => [city, brazil.spots[index]]))
const islands = [
  ...new Set(
    destinations.filter((city) => placeOf(city) && isFarIsland(placeOf(city)!)).map((city) => onBrazil.get(city)!.join(' ')),
  ),
].map((spot) => spot.split(' ').map(Number) as XY)

const regionTabs = regions.filter(({ states: codes }) => codes.some((code) => registered.has(code)))
const regionOf = (state: string) => regions.find(({ states: codes }) => codes.includes(state))?.name ?? ''
const citiesIn = (state: string) => destinations.filter((city) => city.state === state)
const spotsIn = (state: string) => (site.spots ?? []).filter((spot) => spot.state === state)

type Window = { scale: number; x: number; y: number }

/** O pedaço do mapa que aparece: o Brasil, uma região ou um estado. */
function framing(view: MapView, points: XY[], small: boolean): Window {
  if (!view.state && !view.region) return { scale: 1, x: 0, y: 0 }
  const all = [...points]
  if (view.state) {
    const [left, top, right, bottom] = shapes[view.state].box
    all.push([left, top], [right, bottom])
  }
  const xs = all.map(([x]) => x)
  const ys = all.map(([, y]) => y)
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const room = view.state ? (small ? 1.55 : 1.36) : 1.45
  const size = Math.max((right - left) * room, (bottom - top) * room, view.state ? 40 : 230)
  const scale = 1000 / size
  return {
    scale,
    x: 500 - ((left + right) / 2) * scale,
    // No celular, o botão de voltar fica em cima do mapa.
    y: (view.state && small ? 545 : 500) - ((top + bottom) / 2) * scale,
  }
}

/** Lugar das cidades e dos pontos turísticos de um estado, já com o zoom. */
function stateDots(state: string, pixels: number) {
  const small = pixels <= 500
  const cities = citiesIn(state)
  const spots = spotsIn(state)
  const [left, top, right, bottom] = shapes[state].box
  const far = cities.map(placeOf).filter((at): at is Point => at !== null && isFarIsland(at)).map(project)
  const width = Math.max(right, ...far.map(([x]) => x)) - left
  const height = bottom - Math.min(top, ...far.map(([, y]) => y))
  const unit = (Math.max(width, height, 20) * (small ? 1.55 : 1.36)) / pixels
  const photos = cities.length <= MAX_PHOTOS
  const city = photos ? (small ? [21, 11] : [28, 15]) : [Math.max(4, 9 * Math.min(1, Math.sqrt(40 / cities.length))), 6]
  const spot = small ? [15, 6] : [16, 9]
  const places = spread(
    [
      ...cities.map((item) => ({ state, at: placeOf(item), radius: city[0], margin: city[1] })),
      ...spots.map((item) => ({ state, at: item, radius: spot[0], margin: spot[1] })),
    ],
    unit,
  )
  return { cities, spots, photos, places }
}

type Props = { view: MapView; onView: (view: MapView) => void }

/** Todos os destinos no mapa. Só os estados com cidade cadastrada são pintados e abrem com um clique. */
export function BrazilMap({ view, onView }: Props) {
  const frame = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(740)
  const small = width <= 500

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width) || 740))
    observer.observe(frame.current!)
    return () => observer.disconnect()
  }, [])

  const [found, setFound] = useState<Hotel>()
  const city = findDestination(view.city) ?? destinations[0]
  const seen = view.state
    ? citiesIn(view.state)
    : destinations.filter((item) => !view.region || regionOf(item.state) === view.region)

  const pickCity = (slug: string, change: Partial<MapView> = {}) =>
    onView({ ...view, city: slug, from: slug === city.slug ? view.from : city.slug, spot: '', ...change })
  const openState = (state: string) =>
    onView({
      region: regionOf(state),
      state,
      city: city.state === state ? city.slug : citiesIn(state)[0].slug,
      spot: '',
    })
  const openRegion = (region: string) =>
    onView({
      region,
      state: '',
      spot: '',
      city: !region || regionOf(city.state) === region ? city.slug : destinations.find((item) => regionOf(item.state) === region)!.slug,
    })
  const pickSpot = (spot: Spot) => {
    const near = (item: Destination) => {
      const at = placeOf(item)
      return at ? distance(at, spot) : Infinity
    }
    onView({
      ...view,
      from: undefined,
      spot: view.spot === spot.name ? '' : spot.name,
      city: citiesIn(spot.state).reduce((best, item) => (near(item) < near(best) ? item : best)).slug,
    })
  }
  const step = (by: number) => pickCity(seen[(seen.indexOf(city) + by + seen.length) % seen.length].slug)

  // De 50 em 50 pixels, para não refazer a conta a cada mudança pequena da janela.
  const pixels = Math.max(250, Math.floor(width / 50) * 50)
  const zoomed = useMemo(() => (view.state ? stateDots(view.state, pixels) : null), [view.state, pixels])
  const { window: shown, pins } = useMemo(() => {
    const points = zoomed ? zoomed.places : seen.map((item) => onBrazil.get(item)!)
    const target = framing(view, points, small)
    const unit = width / 1000
    const at = ([x, y]: XY) => ({ x: (x * target.scale + target.x) * unit, y: (y * target.scale + target.y) * unit })
    const cities = (zoomed?.cities ?? seen).map((item, index): Pin => ({
      key: item.slug,
      name: item.name,
      kind: 'city',
      ...at(points[index]),
      half: zoomed ? (zoomed.photos ? (small ? 18 : 24) : 8) : Math.max(4, (brazil.radius + 1.5) * Math.min(1, Math.max(0.65, width / 684))),
      chosen: item.slug === city.slug,
      island: placeOf(item) !== null && isFarIsland(placeOf(item)!),
    }))
    const spots = (zoomed?.spots ?? []).map((item, index): Pin => ({
      key: item.name,
      name: item.name,
      kind: 'spot',
      ...at(points[cities.length + index]),
      half: 15,
      chosen: item.name === view.spot,
    }))
    return { window: target, pins: placeLabels([...cities, ...spots], width, view.state ? [[-20, 0, 165, 48]] : []) }
    // seen vem de view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, zoomed, width, city, small])

  const from = !view.state && view.from ? findDestination(view.from) : undefined
  const chosenSpot = view.state ? view.spot : ''
  const mapClass = ['map', (view.state || view.region) && 'near', view.state && 'zoomed'].filter(Boolean).join(' ')

  return (
    <section className="map-section wrap" id="destinos">
      <div className="map-top">
        <h2>{site.texts.homeDestinationsTitle}</h2>
        <HotelPicker
          label="Buscar cidade ou hotel"
          placeholder="Digite um nome"
          hotel={found}
          onChange={(hotel) => {
            setFound(hotel)
            if (hotel) pickCity(hotel.destination, { region: '', state: '' })
          }}
        />
      </div>
      <div className="map-filters">
        {['', ...regionTabs.map(({ name }) => name)].map((name) => (
          <button key={name} type="button" className="pill" aria-pressed={view.region === name} onClick={() => openRegion(name)}>
            {name || 'Todos'}
          </button>
        ))}
        <select
          className="pill"
          aria-label="Estado"
          value={view.state}
          onChange={(event) => (event.target.value ? openState(event.target.value) : openRegion(''))}
        >
          <option value="">Escolher estado</option>
          {states.map(({ code, name }) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </select>
      </div>

      <div className="map-body">
        <div ref={frame} className={mapClass}>
          <svg className="land" viewBox="0 0 1000 1000" aria-hidden="true">
            <defs>
              <pattern id="relevo-do-mapa" width="620" height="620" patternUnits="userSpaceOnUse">
                <image href={relief} width="620" height="620" />
              </pattern>
            </defs>
            <g style={{ transform: `translate(${shown.x}px, ${shown.y}px) scale(${shown.scale})` }}>
              <path className="land-empty" d={emptyLand} />
              {paintedStates.map((state) => (
                <path
                  key={state}
                  className={view.state && view.state !== state ? 'land-state far' : 'land-state'}
                  d={shapes[state].path}
                  onClick={() => {
                    if (state !== view.state) openState(state)
                  }}
                />
              ))}
              {islands.map(([x, y]) => (
                <path key={`${x} ${y}`} className="land-island" d={`M${x - 21} ${y + 5}q3 -17 17 -20t23 5q8 11 -1 22t-24 7q-11 -1 -15 -14z`} />
              ))}
              <path className="land-lines" d={paintedLand} />
              {from && <path className="route" d={route(onBrazil.get(from)!, onBrazil.get(city)!)} />}
            </g>
          </svg>
          {pins.map((pin) => (
            <PinButton
              key={`${pin.kind}-${pin.key}`}
              pin={pin}
              width={width}
              photo={zoomed?.photos ?? false}
              onPick={() => (pin.kind === 'city' ? pickCity(pin.key) : pickSpot(zoomed!.spots.find((spot) => spot.name === pin.key)!))}
            />
          ))}
          {view.state && (
            <button type="button" className="button map-back" onClick={() => openRegion('')}>
              <Icon name="back" />
              Ver o Brasil
            </button>
          )}
        </div>

        {view.state ? (
          <div key={view.state} className="map-panel state-panel">
            <h3>{stateName(view.state)}</h3>
            <p>
              {cityCount(seen.length)} e {hotelCount(seen.reduce((sum, item) => sum + hotelsIn(item.slug).length, 0))}
            </p>
            {zoomed!.spots.length > 0 && (
              <>
                <h4>Pontos turísticos</h4>
                <ul>
                  {zoomed!.spots.map((spot) => (
                    <li key={spot.name}>
                      <button type="button" className="spot-row" aria-pressed={spot.name === chosenSpot} onClick={() => pickSpot(spot)}>
                        <i>
                          <Icon name="star" />
                        </i>
                        <span>
                          <strong>{spot.name}</strong>
                          <small>{spot.place}</small>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <h4>Hotéis por cidade</h4>
            {seen.map((item) => (
              <div key={item.slug} className="city-row">
                <button type="button" aria-expanded={item === city} onClick={() => pickCity(item.slug)}>
                  <span className="city-thumb">
                    <Picture photo={item.photo} sizes="3rem" decorative />
                  </span>
                  <strong>{item.name}</strong>
                  <small>{hotelCount(hotelsIn(item.slug).length)}</small>
                </button>
                {item === city && <HotelLinks city={item} />}
              </div>
            ))}
          </div>
        ) : (
          <div className="map-panel">
            <div className="city-photo">
              <Picture key={city.slug} photo={city.photo} sizes="(max-width: 60rem) 100vw, 40vw" decorative />
            </div>
            <div className="city-name">
              <div aria-live="polite">
                <h3>
                  {city.name}, {city.state}
                </h3>
                <p>{city.description}</p>
              </div>
              {seen.length > 1 && (
                <div className="arrows">
                  <RoundButton icon="previous" label="Cidade anterior" onClick={() => step(-1)} />
                  <RoundButton icon="next" label="Próxima cidade" onClick={() => step(1)} />
                </div>
              )}
            </div>
            <HotelLinks city={city} />
            <button type="button" className="button" onClick={() => openState(city.state)}>
              <Icon name="pin" />
              Ver {stateName(city.state)} no mapa
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

/** Uma curva leve entre a cidade anterior e a escolhida. */
function route([ax, ay]: XY, [bx, by]: XY) {
  return `M${ax} ${ay}Q${(ax + bx) / 2 + (by - ay) * 0.22} ${(ay + by) / 2 - (bx - ax) * 0.22} ${bx} ${by}`
}

function HotelLinks({ city }: { city: Destination }) {
  const hotels = hotelsIn(city.slug)
  const shown = hotels.length > MAX_HOTELS ? hotels.slice(0, MAX_HOTELS - 1) : hotels
  return (
    <ul className="hotel-links">
      {shown.map((hotel) => (
        <li key={hotel.slug}>
          <Link to={`/hoteis/${hotel.slug}`}>
            {hotel.name}
            <Icon name="next" />
          </Link>
        </li>
      ))}
      {shown.length < hotels.length && (
        <li>
          <Link to={`/hoteis?destino=${city.slug}`}>
            Ver os {hotelCount(hotels.length)} de {city.name}
            <Icon name="next" />
          </Link>
        </li>
      )}
    </ul>
  )
}

type PinProps = { pin: PlacedPin; width: number; photo: boolean; onPick: () => void }

function PinButton({ pin, width, photo, onPick }: PinProps) {
  const city = pin.kind === 'city' ? findDestination(pin.key) : undefined
  const showsPhoto = city && (photo || pin.chosen)
  const classes = [
    'pin',
    pin.kind,
    photo && city && 'photo',
    pin.chosen && 'chosen',
    pin.side ? `label-${pin.side}` : 'label-hidden',
  ]
  return (
    <button
      type="button"
      className={classes.filter(Boolean).join(' ')}
      style={
        {
          left: `${(pin.x / width) * 100}%`,
          top: `${(pin.y / width) * 100}%`,
          '--drop': `${pin.drop}px`,
          '--half': `${pin.half}px`,
        } as CSSProperties
      }
      aria-label={city ? `${city.name}, ${city.state}, ${hotelCount(hotelsIn(city.slug).length)}` : pin.name}
      aria-pressed={pin.chosen}
      onClick={onPick}
    >
      <i>{showsPhoto ? <Picture photo={city.photo} sizes="4rem" decorative /> : !city && <Icon name="star" />}</i>
      <b>{pin.name}</b>
    </button>
  )
}
