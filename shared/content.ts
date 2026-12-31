export type Theme = {
  background: string
  surface: string
  text: string
  dark: string
  /** Esfumado sobre as fotos. Separado de dark para as fotos seguirem visíveis com áreas claras. */
  shade: string
  primary: string
  onPrimary: string
  accent: string
}

export type Photo = { src: string; alt: string }

export type SocialLink = { name: string; handle: string; url: string; photo: Photo }

/** Ponto turístico do mapa da home. */
export type Spot = { name: string; place: string; state: string; lat: number; lng: number }

export type Texture = {
  kind: 'linho' | 'imagem' | 'lisa'
  /** Linhas de relevo, como as de um mapa. */
  relief: boolean
  /** Camada transparente feita a partir da imagem enviada. É ela que o site mostra. */
  image: string
  /** Imagem enviada, guardada para refazer a camada quando os ajustes mudam. */
  source: string
  /** Mantém as cores da imagem. Sem isso, só o claro e o escuro dela aparecem, sobre as cores do site. */
  keepColors: boolean
  /** De 10 a 100. */
  strength: number
  /** Largura de cada repetição, em pixels. */
  size: number
  mirror: boolean
}

export type SiteContent = {
  brand: string
  theme: Theme
  texture: Texture
  spots: Spot[]
  social: SocialLink[]
  interludePhoto: Photo
  eventsPhoto: Photo
  careersPhoto: Photo
  partnersPhoto: Photo
  texts: {
    homeTitle: string
    homeIntro: string
    homeHotelsTitle: string
    homeDestinationsTitle: string
    interludeTitle: string
    interludeText: string
    socialTitle: string
    socialText: string
    hotelsIntro: string
    destinationsIntro: string
    eventsIntro: string
    careersIntro: string
    partnersIntro: string
    footerNote: string
  }
}

export type Destination = {
  slug: string
  name: string
  state: string
  description: string
  photo: Photo
  /** Lugar no mapa. Sem isso, a cidade aparece no meio do estado. */
  lat?: number
  lng?: number
  /** Aparece primeiro nas janelas da home. */
  featured?: boolean
}

export type Hotel = {
  slug: string
  name: string
  destination: string
  summary: string
  description: string
  amenities: string[]
  photo: Photo
  gallery: Photo[]
  /** Somente dígitos, com código do país e DDD. */
  whatsapp: string
  email: string
  /** Link do HBook. Sem ele, a reserva vai para o WhatsApp do hotel. */
  bookingUrl?: string
}

export type Content = { site: SiteContent; destinations: Destination[]; hotels: Hotel[] }

export const defaultTheme: Theme = {
  background: '#f8e8ce',
  surface: '#fff8ec',
  text: '#012825',
  dark: '#012825',
  shade: '#012825',
  primary: '#01433f',
  onPrimary: '#f8e8ce',
  accent: '#bc9459',
}

export const defaultTexture: Texture = {
  kind: 'linho',
  relief: true,
  image: '',
  source: '',
  keepColors: false,
  strength: 40,
  size: 360,
  mirror: true,
}

export const textKeys = [
  'homeTitle',
  'homeIntro',
  'homeHotelsTitle',
  'homeDestinationsTitle',
  'interludeTitle',
  'interludeText',
  'socialTitle',
  'socialText',
  'hotelsIntro',
  'destinationsIntro',
  'eventsIntro',
  'careersIntro',
  'partnersIntro',
  'footerNote',
] as const satisfies (keyof SiteContent['texts'])[]
