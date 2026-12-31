import type { Texture } from '../../shared/content.ts'

/** Espelhada, a imagem repete a cada duas larguras. */
export const repeatSize = ({ size, mirror }: Texture) => size * (mirror ? 2 : 1)

export const textureVars = (texture: Texture) =>
  texture.kind === 'imagem'
    ? { '--texture': `url("${texture.image}")`, '--texture-size': `${repeatSize(texture)}px` }
    : { '--texture': 'var(--linen)', '--texture-size': '384px' }

export const textureClass = ({ kind, relief, image }: Texture) =>
  [(kind === 'linho' || (kind === 'imagem' && image)) && 'textured', relief && 'relief'].filter(Boolean).join(' ')
