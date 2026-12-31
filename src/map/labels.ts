// Onde cada nome aparece no mapa, sem cobrir outros pontos nem outros nomes. Tudo aqui é em pixels.
export type Side = 'right' | 'left' | 'above' | 'below' | 'island'
export type Pin = {
  key: string
  name: string
  kind: 'city' | 'spot'
  x: number
  y: number
  /** Metade do tamanho do ponto. */
  half: number
  chosen: boolean
  island?: boolean
}
export type PlacedPin = Pin & { side?: Side; drop: number }

type Box = [left: number, top: number, right: number, bottom: number]
const touches = (a: Box, b: Box) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]

/** Metade do ponto escolhido, que cresce para mostrar a foto. */
const chosenHalf = (width: number) => (width > 500 ? 32 : 26)

/** reserved são áreas ocupadas por botões sobre o mapa. */
export function placeLabels(pins: Pin[], width: number, reserved: Box[] = []): PlacedPin[] {
  const wide = width > 500
  const placed = pins.map((pin): PlacedPin => ({ ...pin, drop: 0 }))
  const boxes = [...reserved]
  const dots = placed.map((pin): Box => {
    const half = pin.chosen && pin.kind === 'city' ? chosenHalf(width) : pin.half
    return [pin.x - half, pin.y - half, pin.x + half, pin.y + half]
  })
  const fits = (box: Box, own: number) =>
    box[0] >= (wide ? -30 : 0) &&
    box[2] <= width + (wide ? 40 : 0) &&
    !boxes.some((other) => touches(box, other)) &&
    !dots.some((dot, index) => index !== own && touches(box, dot))

  const order = placed
    .map((_, index) => index)
    .sort((a, b) => rank(placed[b]) - rank(placed[a]))

  for (const index of order) {
    const pin = placed[index]
    const length = pin.name.length * 8 + (pin.chosen ? 30 : 20)
    const reach = pin.chosen && pin.kind === 'city' ? chosenHalf(width) + 4 : pin.half + 5
    const half = pin.chosen ? 18 : 14
    const sides: Side[] = pin.chosen
      ? ['right', 'left', 'above', 'below']
      : pin.island
        ? ['right', 'left', 'above', 'island']
        : ['right', 'left']
    for (const side of sides) {
      const vertical = side === 'above' || side === 'island' ? -reach - half : side === 'below' ? reach + half : 0
      const left =
        side === 'island'
          ? pin.x + 14 - length
          : vertical
            ? pin.x - length / 2
            : side === 'right'
              ? pin.x + reach
              : pin.x - reach - length
      const box: Box = [left, pin.y + vertical - half, left + length, pin.y + vertical + half]
      if (!fits(box, index)) continue
      boxes.push(box)
      pin.side = side
      break
    }
    // Sem lado livre, o nome do ponto escolhido desce até o primeiro espaço vago.
    for (let drop = 6; pin.chosen && !pin.side && drop <= 72; drop += 6) {
      const top = pin.y + reach + drop
      const box: Box = [pin.x - length / 2, top, pin.x + length / 2, top + 2 * half]
      if (box[3] > width || !fits(box, index)) continue
      boxes.push(box)
      pin.side = 'below'
      pin.drop = drop
    }
  }
  return placed
}

const rank = (pin: Pin) => (pin.chosen ? 2 : pin.island ? 1 : 0)
