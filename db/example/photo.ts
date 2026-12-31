import type { Photo } from '../../shared/content.ts'

/** Foto de exemplo servida pelo Unsplash (licença gratuita). */
export const unsplash = (id: string, alt: string): Photo => ({
  src: `https://images.unsplash.com/photo-${id}`,
  alt,
})
