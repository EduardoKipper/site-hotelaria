import type { Photo } from './types.ts'

/** Foto de exemplo servida pelo Unsplash (licença gratuita). */
export const unsplash = (id: string, alt: string): Photo => ({
  src: `https://images.unsplash.com/photo-${id}`,
  alt,
})
