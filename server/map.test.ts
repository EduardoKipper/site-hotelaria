import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cityPlaces, spots } from '../db/example/places.ts'
import { coordinate, inBrazil } from '../shared/geo.ts'
import { regions, stateNames } from '../shared/states.ts'
import { brazilDots, isFarIsland, project, shapes, spread, toBorder } from '../src/map/geometry.ts'
import { placeLabels, type Pin } from '../src/map/labels.ts'

const codes = Object.keys(stateNames)

test('tem o contorno e a região dos 27 estados', () => {
  assert.equal(codes.length, 27)
  assert.deepEqual(Object.keys(shapes).sort(), [...codes].sort())
  assert.deepEqual(regions.flatMap(({ states }) => states).sort(), [...codes].sort())
})

test('os lugares conhecidos ficam no estado certo', () => {
  for (const { name, state, ...at } of [...cityPlaces, ...spots]) {
    assert.ok(inBrazil(at), name)
    if (isFarIsland(at)) continue
    const { gap } = toBorder(project(at), state)
    assert.ok(gap > -6, `${name} está fora de ${state}: ${gap}`)
  }
})

test('todos os pontos ficam dentro do estado, com qualquer quantidade de cidades', () => {
  const many = Array.from({ length: 300 }, (_, index) => {
    const spot = spots[(index * 7) % spots.length]
    return { state: spot.state, at: { lat: spot.lat + (index % 5) - 2, lng: spot.lng + (index % 7) - 3 } }
  })
  for (const cities of [cityPlaces.map(({ state, ...at }) => ({ state, at })), many]) {

    const { spots: places } = brazilDots(cities)

    places.forEach((place, index) => {
      if (isFarIsland(cities[index].at)) return
      const { gap } = toBorder(place, cities[index].state)
      assert.ok(gap >= -0.01, `ponto ${index} fora de ${cities[index].state}: ${gap}`)
    })
  }
})

test('uma cidade sem coordenadas e uma muito perto da divisa também ficam dentro', () => {
  for (const state of codes) {
    const [empty, border] = spread(
      [
        { state, at: null, radius: 6.5, margin: 7.5 },
        { state, at: { lat: -34, lng: -53 }, radius: 6.5, margin: 7.5 },
      ],
      1.46,
    )
    assert.ok(toBorder(empty, state).gap > 0, state)
    assert.ok(toBorder(border, state).gap >= 0, state)
  }
})

test('as cidades de Florianópolis a Curitiba não ficam uma em cima da outra', () => {
  const { spots: places } = brazilDots(cityPlaces.map(({ state, ...at }) => ({ state, at })))
  for (let a = 0; a < places.length; a++) {
    for (let b = 0; b < a; b++) {
      const apart = Math.hypot(places[a][0] - places[b][0], places[a][1] - places[b][1]) * 0.684
      assert.ok(apart > 7, `${cityPlaces[a].name} e ${cityPlaces[b].name}: ${apart}`)
    }
  }
})

test('os nomes não cobrem outros nomes, e o escolhido sempre aparece', () => {
  const pins = Array.from({ length: 40 }, (_, index): Pin => ({
    key: String(index),
    name: `Cidade ${index}`,
    kind: 'city',
    x: 200 + (index % 8) * 30,
    y: 200 + Math.floor(index / 8) * 25,
    half: 8,
    chosen: index === 20,
  }))
  const placed = placeLabels(pins, 740)
  assert.ok(placed[20].side)
  assert.ok(placed.some(({ side }) => side) && placed.some(({ side }) => !side))
})

test('aceita coordenadas com vírgula e recusa texto', () => {
  assert.equal(coordinate('-29,3788'), -29.3788)
  assert.equal(coordinate(' '), undefined)
  assert.ok(Number.isNaN(coordinate('sul')))
  assert.equal(inBrazil({ lat: NaN, lng: -50 }), false)
  assert.equal(inBrazil({ lat: 38.7, lng: -9.1 }), false)
})
