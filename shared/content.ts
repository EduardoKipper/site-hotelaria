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

export type SiteContent = {
  brand: string
  theme: Theme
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
