import type { Photo } from '../../shared/content.ts'

const widths = [480, 800, 1200, 1800]

type Props = { photo: Photo; sizes: string; priority?: boolean; decorative?: boolean }

/** Preenche o elemento pai. Fotos do Unsplash são pedidas no tamanho da tela. */
export function Picture({ photo, sizes, priority = false, decorative = false }: Props) {
  const resizable = photo.src.startsWith('https://images.unsplash.com/')
  const url = (width: number) => `${photo.src}?auto=format&fit=crop&q=70&w=${width}`

  return (
    <img
      className="picture"
      src={resizable ? url(1200) : photo.src}
      srcSet={resizable ? widths.map((width) => `${url(width)} ${width}w`).join(', ') : undefined}
      sizes={sizes}
      alt={decorative ? '' : photo.alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
    />
  )
}
