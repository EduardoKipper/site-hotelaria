import { MAX_PHOTO_BYTES } from '../../shared/check-content.ts'
import type { Texture } from '../../shared/content.ts'
import { toBlob } from './resize-photo.ts'

/** Mesmo na intensidade máxima a camada cobre pouco, para o texto continuar legível. */
const MAX_COVER = 0.35

type Options = Pick<Texture, 'keepColors' | 'strength' | 'mirror'>

/**
 * Transforma a imagem em uma camada transparente, então a cor de cada área do site aparece por baixo.
 * Sem as cores da imagem, o que é mais claro que a média clareia o fundo, e o que é mais escuro escurece.
 */
function paint(image: ImageBitmap, { keepColors, strength, mirror }: Options, side: number) {
  const scale = Math.min(1, side / Math.max(image.width, image.height))
  const width = Math.max(1, Math.round(image.width * scale))
  const height = Math.max(1, Math.round(image.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d', { willReadFrequently: true })!
  context.drawImage(image, 0, 0, width, height)
  const pixels = context.getImageData(0, 0, width, height)
  const { data } = pixels
  const cover = (MAX_COVER * strength) / 100

  if (keepColors) {
    for (let index = 3; index < data.length; index += 4) data[index] *= cover
  } else {
    const light = Float32Array.from({ length: width * height }, (_, index) => {
      const [red, green, blue] = data.subarray(index * 4, index * 4 + 3)
      return 0.2126 * red + 0.7152 * green + 0.0722 * blue
    })
    const mean = light.reduce((sum, value) => sum + value, 0) / light.length
    const spread = Math.sqrt(light.reduce((sum, value) => sum + (value - mean) ** 2, 0) / light.length)
    if (spread < 1.5) throw new Error('Esta imagem é quase lisa. Escolha outra ou mantenha as cores da imagem.')
    light.forEach((value, index) => {
      const distance = (value - mean) / spread
      data.fill(distance > 0 ? 255 : 0, index * 4, index * 4 + 3)
      data[index * 4 + 3] = Math.min(1, Math.abs(distance) / 2.5) * cover * 255
    })
  }
  context.putImageData(pixels, 0, 0)
  if (!mirror) return canvas

  const mirrored = document.createElement('canvas')
  mirrored.width = width * 2
  mirrored.height = height * 2
  const target = mirrored.getContext('2d')!
  for (const [x, y] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    target.setTransform(x, 0, 0, y, x < 0 ? width * 2 : 0, y < 0 ? height * 2 : 0)
    target.drawImage(canvas, 0, 0)
  }
  return mirrored
}

/** Faz a camada no maior tamanho que cabe no banco. O Safari não grava WebP e devolve PNG. */
export async function paintTexture(source: Blob, options: Options) {
  const image = await createImageBitmap(source)
  for (const side of [640, 480, 320, 200]) {
    const blob = await toBlob(paint(image, options, side), 'image/webp', 0.6)
    if (blob && blob.size <= MAX_PHOTO_BYTES) return blob
  }
  throw new Error('A imagem ficou grande demais. Tente outra.')
}
