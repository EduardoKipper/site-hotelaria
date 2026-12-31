import type { SiteContent } from './types.ts'

// Conteúdo de exemplo. O futuro painel de admin vai editar estes campos.
export const site: SiteContent = {
  brand: 'Rede de Hotéis',
  theme: {
    background: '#f8e8ce',
    surface: '#fff8ec',
    text: '#012825',
    primary: '#01433f',
    onPrimary: '#f8e8ce',
    accent: '#bc9459',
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
    partnersIntro: 'Para fornecedores, agências de turismo e outras empresas. O contato para parceiros ficará nesta página.',
  },
}
