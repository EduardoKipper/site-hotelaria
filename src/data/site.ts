import { unsplash } from './photo.ts'
import type { SiteContent } from './types.ts'

// Marca e conteúdo fictícios. O futuro painel de admin vai editar estes campos.
export const site: SiteContent = {
  brand: 'Veredas Hotéis',
  theme: {
    background: '#f8e8ce',
    surface: '#fff8ec',
    text: '#012825',
    dark: '#012825',
    primary: '#01433f',
    onPrimary: '#f8e8ce',
    accent: '#bc9459',
  },
  social: [
    {
      name: 'Instagram',
      handle: 'Fotos dos hotéis e dos hóspedes',
      url: 'https://www.instagram.com/',
      photo: unsplash('1604348825621-22800b6ed16d', 'Cadeiras de descanso à beira da piscina, entre folhagens'),
    },
    {
      name: 'YouTube',
      handle: 'Passeios pelos destinos',
      url: 'https://www.youtube.com/',
      photo: unsplash('1589137846286-b70355bb0d07', 'Pão de Açúcar em silhueta no fim do dia'),
    },
    {
      name: 'Facebook',
      handle: 'Agenda e novidades',
      url: 'https://www.facebook.com/',
      photo: unsplash('1614999098814-23c48ffa512d', 'Músico tocando violão ao ar livre'),
    },
  ],
  interludePhoto: unsplash('1662735090003-2f0215886b8b', 'Caminho de terra no meio da mata'),
  texts: {
    homeTitle: 'Escolha o caminho',
    homeIntro: 'Hotéis na serra, na praia e na cidade. Abra as janelas para conhecer cada destino.',
    interludeTitle: 'Fale direto com o hotel',
    interludeText: 'Cada hotel tem o próprio WhatsApp e e-mail. Quem responde é a equipe que vai receber você.',
    socialTitle: 'Continue a viagem nas redes',
    socialText: 'Quartos, passeios e a agenda dos hotéis, durante o ano todo.',
    hotelsIntro: 'Escolha um hotel para ver fotos, conhecer a estrutura e falar com a equipe.',
    destinationsIntro: 'Os lugares onde estamos e os hotéis de cada um.',
    eventsIntro: 'Música, vinho e cozinha regional nos nossos hotéis.',
    careersIntro: 'Quer trabalhar em um dos nossos hotéis? O envio de currículo ficará nesta página.',
    partnersIntro:
      'Para fornecedores, agências de turismo e outras empresas. O contato para parceiros ficará nesta página.',
    footerNote: 'Site de demonstração. Hotéis, contatos e textos são fictícios. Fotos: Unsplash.',
  },
}
