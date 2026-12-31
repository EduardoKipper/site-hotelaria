import { unsplash } from './photo.ts'
import type { HotelEvent } from '../../shared/content.ts'

export const events: HotelEvent[] = [
  {
    slug: 'noite-de-vinhos',
    title: 'Noite de vinhos',
    hotel: 'hotel-da-serra',
    when: 'Sextas-feiras, às 19h',
    description: 'Degustação ao lado da lareira, com produtores da região.',
    photo: unsplash('1768497262022-2afdf6b1266f', 'Brinde com taças de vinho sobre a mesa posta'),
  },
  {
    slug: 'musica-no-terraco',
    title: 'Música no terraço',
    hotel: 'hotel-atlantico',
    when: 'Sábados, no pôr do sol',
    description: 'Apresentação ao vivo com vista para o mar, aberta a quem não está hospedado.',
    photo: unsplash('1664291332601-e45f41e23dea', 'Músicos tocando ao ar livre diante do mar'),
  },
  {
    slug: 'mesa-regional',
    title: 'Mesa regional',
    hotel: 'hotel-costa-do-sol',
    when: 'Último domingo do mês, no almoço',
    description: 'Pratos brasileiros preparados na frente dos hóspedes.',
    photo: unsplash('1709114107937-6dec855d9ab5', 'Mesa com tigelas de comida brasileira'),
  },
]
