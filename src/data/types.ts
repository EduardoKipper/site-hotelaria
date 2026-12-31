export type Theme = {
  background: string
  surface: string
  text: string
  dark: string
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
}

export type HotelEvent = {
  slug: string
  title: string
  hotel: string
  when: string
  description: string
  photo: Photo
}
