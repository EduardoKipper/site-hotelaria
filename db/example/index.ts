import type { Content } from '../../shared/content.ts'
import { fillCatalog } from './demo.ts'
import { destinations } from './destinations.ts'
import { events } from './events.ts'
import { hotels } from './hotels.ts'
import { site } from './site.ts'

export const exampleContent: Content = { site, destinations, hotels, events }

/** 500 hotéis em 300 destinos, para testar o site cheio. */
export const largeContent = (): Content => ({ ...exampleContent, ...fillCatalog(300, 500) })
