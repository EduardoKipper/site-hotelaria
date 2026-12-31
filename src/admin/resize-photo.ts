import { MAX_PHOTO_BYTES } from '../../shared/check-content.ts'

const attempts = [
  { side: 1800, quality: 0.8 },
  { side: 1600, quality: 0.65 },
  { side: 1200, quality: 0.55 },
]

export const toBlob = (canvas: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality))

export async function toBase64(blob: Blob) {
  const url = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
  return url.split(',')[1]
}

/** Reduz a foto no navegador, para caber no banco e abrir rápido. Devolve o conteúdo em base64. */
export async function resizePhoto(file: File): Promise<string> {
  const image = await createImageBitmap(file).catch(() => {
    throw new Error('Este arquivo não abriu como foto. Use JPG, PNG ou WebP.')
  })
  const canvas = document.createElement('canvas')
  for (const { side, quality } of attempts) {
    const scale = Math.min(1, side / Math.max(image.width, image.height))
    canvas.width = Math.round(image.width * scale)
    canvas.height = Math.round(image.height * scale)
    const context = canvas.getContext('2d')!
    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    // Navegadores que não gravam WebP devolvem PNG. Nesse caso, usa JPG.
    let blob = await toBlob(canvas, 'image/webp', quality)
    if (blob?.type !== 'image/webp') blob = await toBlob(canvas, 'image/jpeg', quality)
    if (blob && blob.size <= MAX_PHOTO_BYTES) {
      return toBase64(blob)
    }
  }
  throw new Error('A foto ficou grande demais. Tente outra.')
}
