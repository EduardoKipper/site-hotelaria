export type Theme = {
  background: string
  surface: string
  text: string
  primary: string
  onPrimary: string
  accent: string
}

export type SiteContent = {
  brand: string
  theme: Theme
  social: { name: string; url: string }[]
  texts: {
    homeTitle: string
    homeIntro: string
    socialTitle: string
    eventsIntro: string
    careersIntro: string
    partnersIntro: string
  }
}

export type Destination = { slug: string; name: string; state: string; description: string }

export type Hotel = {
  slug: string
  name: string
  destination: string
  summary: string
  description: string
  amenities: string[]
  /** Somente dígitos, com código do país e DDD. */
  whatsapp: string
  email: string
}

export type HotelEvent = { slug: string; title: string; hotel: string; description: string }
