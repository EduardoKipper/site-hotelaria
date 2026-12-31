import { unsplash } from './photo.ts'
import type { Destination } from '../../shared/content.ts'

export const destinations: Destination[] = [
  {
    slug: 'gramado',
    name: 'Gramado',
    state: 'RS',
    description: 'Neblina de manhã, lareira à noite e boa mesa o dia inteiro.',
    photo: unsplash('1788543632230-cdc8f988868c', 'Araucárias e mata sob a neblina'),
  },
  {
    slug: 'florianopolis',
    name: 'Florianópolis',
    state: 'SC',
    description: 'Praias, trilhas e lagoas na mesma ilha.',
    photo: unsplash('1681157865251-2155d60882c0', 'Praia vista do alto, entre o mar e a mata'),
  },
  {
    slug: 'rio-de-janeiro',
    name: 'Rio de Janeiro',
    state: 'RJ',
    description: 'O mar de um lado, o morro do outro e a cidade no meio.',
    photo: unsplash('1544989164-22f292ae11b7', 'Pão de Açúcar e a baía de Guanabara'),
  },
  {
    slug: 'sao-paulo',
    name: 'São Paulo',
    state: 'SP',
    description: 'Trabalho durante o dia, museus e restaurantes depois.',
    photo: unsplash('1572894234976-d961418c709d', 'Avenida cercada de prédios, vista do alto'),
  },
  {
    slug: 'porto-seguro',
    name: 'Porto Seguro',
    state: 'BA',
    description: 'Água morna, areia clara e coqueiros até onde a vista alcança.',
    photo: unsplash('1636873129833-f02760505743', 'Praia de areia clara com coqueiros'),
  },
]
