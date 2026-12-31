// Lugar de cada ponto no mapa do Brasil. O desenho vai de 0 a 1000 nos dois lados.
import type { Point } from '../../shared/geo.ts'
import brazil from './brazil.json' with { type: 'json' }

export type XY = [x: number, y: number]
type Shape = { path: string; box: [left: number, top: number, right: number, bottom: number] }

export const shapes = brazil as unknown as Record<string, Shape>

const COS = Math.cos((15 * Math.PI) / 180)
const SCALE = 1000 / (41.9 * COS)
export const project = ({ lat, lng }: Point): XY => [(lng + 74.1) * COS * SCALE, (5.6 - lat) * SCALE]

/** Fernando de Noronha e as outras ilhas longe da costa não cabem dentro do contorno do estado. */
export const isFarIsland = ({ lng }: Point) => lng > -34

/** No mapa do Brasil, as ilhas são desenhadas um pouco mais perto da costa, para caber. */
const ISLAND: XY = [945, 190]

/** Só a maior parte de cada estado: um ponto em ilha pequena ficaria maior que ela. */
const outlines = new Map<string, Float64Array>()
function outline(state: string) {
  let found = outlines.get(state)
  if (!found) {
    const rings = shapes[state].path
      .split('Z')
      .filter(Boolean)
      .map((ring) => ring.slice(1).split('L').map((pair) => pair.split(' ').map(Number) as XY))
    found = Float64Array.from(rings.reduce((best, ring) => (area(ring) > area(best) ? ring : best)).flat())
    outlines.set(state, found)
  }
  return found
}

function area(ring: XY[]) {
  return Math.abs(ring.reduce((sum, [x, y], index) => {
    const [nextX, nextY] = ring[(index + 1) % ring.length]
    return sum + x * nextY - nextX * y
  }, 0))
}

/** O ponto da borda mais próximo, e a distância até ela: positiva dentro do estado, negativa fora. */
export function toBorder([x, y]: XY, state: string) {
  const ring = outline(state)
  let inside = false
  let best = Infinity
  const border: XY = [x, y]
  for (let index = 0, before = ring.length - 2; index < ring.length; before = index, index += 2) {
    const ax = ring[before]
    const ay = ring[before + 1]
    const bx = ring[index]
    const by = ring[index + 1]
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside
    const length = (bx - ax) ** 2 + (by - ay) ** 2
    const along = length ? Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / length)) : 0
    const px = ax + along * (bx - ax)
    const py = ay + along * (by - ay)
    const gap = (x - px) ** 2 + (y - py) ** 2
    if (gap < best) {
      best = gap
      border[0] = px
      border[1] = py
    }
  }
  return { border, gap: inside ? Math.sqrt(best) : -Math.sqrt(best) }
}

/** Leva o ponto para dentro do estado, com a folga pedida até a borda. Null se a folga não cabe ali. */
function pushInside(point: XY, state: string, margin: number, tries = 24): XY | null {
  let [x, y] = point
  for (let step = 0; step < tries; step++) {
    const { border, gap } = toBorder([x, y], state)
    if (gap >= margin * 0.98) return [x, y]
    let dx = gap > 0 ? x - border[0] : border[0] - x
    let dy = gap > 0 ? y - border[1] : border[1] - y
    let length = Math.hypot(dx, dy)
    if (length < 1e-6) {
      const [left, top, right, bottom] = shapes[state].box
      dx = (left + right) / 2 - x
      dy = (top + bottom) / 2 - y
      length = Math.hypot(dx, dy) || 1
    }
    x = border[0] + (dx / length) * margin
    y = border[1] + (dy / length) * margin
  }
  return null
}

/** Sem latitude e longitude, a cidade fica perto do meio do estado. */
export function middle(state: string): XY {
  const [left, top, right, bottom] = shapes[state].box
  let best: XY = [(left + right) / 2, (top + bottom) / 2]
  let widest = -Infinity
  for (let row = 1; row < 12; row++) {
    for (let column = 1; column < 12; column++) {
      const point: XY = [left + ((right - left) * column) / 12, top + ((bottom - top) * row) / 12]
      const { gap } = toBorder(point, state)
      if (gap > widest) {
        widest = gap
        best = point
      }
    }
  }
  return best
}

/** radius e margin em pixels: o tamanho do ponto e a folga até a borda do estado. */
export type Dot = { state: string; at: Point | null; radius: number; margin: number }

/**
 * Posição desenhada de cada ponto: dentro do estado e sem encostar no vizinho.
 * unit diz quantas unidades do mapa cabem em um pixel da tela.
 */
export function spread(dots: Dot[], unit: number): XY[] {
  const places = dots.map(({ at, state }) => (at ? project(at) : middle(state)))
  const fixed = dots.map(({ at }) => at !== null && isFarIsland(at))
  // Onde o estado é estreito, a folga diminui, para o ponto não ir parar longe do lugar.
  const margins = dots.map(({ state, margin }, index) => {
    if (fixed[index]) return 0
    const start = places[index]
    const outside = Math.max(0, -toBorder(start, state).gap)
    const far = Math.max(14 * unit, outside + margin * unit * 1.3)
    for (let size = margin * unit; size > 0.05; size *= 0.85) {
      const moved = pushInside(start, state, size)
      if (moved && Math.hypot(moved[0] - start[0], moved[1] - start[1]) <= far) return size
    }
    return 0.05
  })
  const now = places.map(([x, y]): XY => [x, y])
  // Quanto cada ponto ainda pode andar sem chegar perto da borda. Assim a conta com o contorno só é feita quando precisa.
  const slack = dots.map(() => -1)
  const rounds = dots.length > 120 ? 60 : 160
  for (let round = 0; round < rounds; round++) {
    const settling = round >= rounds * 0.9
    let farthest = 0
    for (let index = 0; index < dots.length; index++) {
      if (fixed[index]) continue
      const point = now[index]
      const [startX, startY] = point
      if (!settling) {
        point[0] += (places[index][0] - point[0]) * 0.08
        point[1] += (places[index][1] - point[1]) * 0.08
      }
      for (let other = 0; other < dots.length; other++) {
        if (other === index) continue
        const reach = (dots[index].radius + dots[other].radius) * unit
        let dx = point[0] - now[other][0]
        let dy = point[1] - now[other][1]
        if (Math.abs(dx) >= reach || Math.abs(dy) >= reach) continue
        let apart = Math.hypot(dx, dy)
        if (apart >= reach) continue
        if (apart < 1e-3) {
          dx = Math.cos(index)
          dy = Math.sin(index)
          apart = 1
        }
        const push = (reach - apart) / 2 / apart
        point[0] += dx * push
        point[1] += dy * push
      }
      slack[index] -= Math.hypot(point[0] - startX, point[1] - startY)
      if (slack[index] < 0) {
        const inside = pushInside(point, dots[index].state, margins[index], settling ? 24 : 4)
        const { border, gap } = toBorder(inside ?? point, dots[index].state)
        now[index] = inside ?? (gap < 0 ? border : point)
        slack[index] = Math.max(0, gap - margins[index])
      }
      farthest = Math.max(farthest, Math.abs(now[index][0] - startX), Math.abs(now[index][1] - startY))
    }
    if (farthest < unit * 0.01) {
      if (settling) break
      // Já está equilibrado: vai direto para o acerto final.
      round = Math.max(round, Math.ceil(rounds * 0.9) - 1)
    }
  }
  return now
}

/** Mapa do Brasil inteiro. Com muitas cidades, os pontos diminuem para caber. */
export function brazilDots(cities: { state: string; at: Point | null }[]) {
  const radius = Math.max(3.5, 6.5 * Math.min(1, Math.sqrt(60 / cities.length)))
  const spots = spread(cities.map((city) => ({ ...city, radius, margin: radius + 1 })), 1 / 0.684)
  return { radius, spots: spots.map((spot, index): XY => (cities[index].at && isFarIsland(cities[index].at) ? ISLAND : spot)) }
}
