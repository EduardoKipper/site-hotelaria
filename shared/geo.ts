/** Latitude e longitude em graus. */
export type Point = { lat: number; lng: number }

/** Distância em quilômetros, em linha reta. */
export function distance(a: Point, b: Point) {
  const radians = Math.PI / 180
  const half =
    Math.sin(((b.lat - a.lat) * radians) / 2) ** 2 +
    Math.cos(a.lat * radians) * Math.cos(b.lat * radians) * Math.sin(((b.lng - a.lng) * radians) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(half))
}

/** Aceita vírgula ou ponto. Devolve undefined para um campo vazio e NaN para um texto que não é número. */
export function coordinate(value: unknown) {
  const text = String(value ?? '').trim().replace(',', '.')
  return text ? Number(text) : undefined
}

/** O retângulo em volta do Brasil, com as ilhas. */
export const inBrazil = ({ lat, lng }: Point) => lat >= -34 && lat <= 5.5 && lng >= -74.1 && lng <= -28.6
