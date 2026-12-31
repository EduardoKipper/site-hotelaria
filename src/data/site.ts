import type { SiteContent } from './types.ts'

// Conteúdo de exemplo. O futuro painel de admin vai editar estes campos.
export const site: SiteContent = {
  brand: 'Rede de Hotéis',
  theme: {
    background: '#f6f5f1',
    surface: '#e6e4da',
    text: '#22261d',
    primary: '#2f3a26',
    onPrimary: '#ffffff',
  },
  social: [
    { name: 'Instagram', url: 'https://www.instagram.com/' },
    { name: 'Facebook', url: 'https://www.facebook.com/' },
    { name: 'YouTube', url: 'https://www.youtube.com/' },
  ],
  texts: {
    homeTitle: 'Escolha onde vai ser a próxima estadia',
    homeIntro: 'Hotéis na praia, na serra e na cidade, com atendimento direto por WhatsApp.',
    socialTitle: 'Acompanhe a rede nas redes sociais',
    eventsIntro: 'O que acontece nos nossos hotéis.',
    careersIntro: 'Quer trabalhar em um dos nossos hotéis? O envio de currículo ficará nesta página.',
    partnersIntro: 'Quer fazer negócio com a rede? O contato para parceiros ficará nesta página.',
  },
}
