import { plain } from '../../shared/text.ts'
import type { IconName } from './Icon.tsx'

// As comodidades são texto livre, então o desenho vem das palavras. A primeira linha que combina vale.
const words: [RegExp, IconName][] = [
  [/piscina|spa|banheira|agua de coco/, 'pool'],
  [/cafe|cha da tarde/, 'cup'],
  [/restaurante|jantar|almoco|cozinh|bar\b|adega|degusta|tapioca|refeic|pensao|churrasq/, 'meal'],
  [/barco|canoa|caiaque|pier|vela|kite|snorkel|surfe|rio\b/, 'boat'],
  [/lareira|fogao|fogueira|forno|calefacao|aquecido/, 'fire'],
  [/estacionamento|transfer|traslado|buggy/, 'car'],
  [/jardim|trilha|horta|pomar|passaro|aves|patio|vinhedo|uva/, 'leaf'],
  [/praia|varanda|deque|terraco|mirante|vista|sacada|redario|rede\b/, 'sun'],
  [/chale|cabana|suite|bangalo/, 'bed'],
]

export const amenityIcon = (amenity: string): IconName =>
  words.find(([pattern]) => pattern.test(plain(amenity)))?.[1] ?? 'check'
