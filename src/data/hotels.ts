import type { Hotel } from './types.ts'

// Hotéis fictícios. Para incluir outro, acrescente um item: a página dele é criada sozinha.
// O WhatsApp e os e-mails são marcadores e precisam ser trocados pelos reais.
const contact = { whatsapp: '5500000000000', email: 'reservas@example.com' }

export const hotels: Hotel[] = [
  { slug: 'hotel-da-serra', name: 'Hotel da Serra', destination: 'gramado', summary: 'Quartos com lareira perto do centro.', description: 'Uma base confortável para conhecer Gramado a pé, com lareira nos quartos e café da manhã colonial.', amenities: ['Lareira', 'Café da manhã', 'Estacionamento'], ...contact },
  { slug: 'pousada-das-hortensias', name: 'Pousada das Hortênsias', destination: 'gramado', summary: 'Jardim, silêncio e poucos quartos.', description: 'Uma pousada pequena, cercada de jardim, para quem quer descansar longe do movimento.', amenities: ['Jardim', 'Café da manhã', 'Aceita pets'], ...contact },
  { slug: 'hotel-da-lagoa', name: 'Hotel da Lagoa', destination: 'florianopolis', summary: 'De frente para a lagoa.', description: 'Quartos com varanda voltada para a lagoa e saída direta para passeios de barco.', amenities: ['Varanda', 'Piscina', 'Passeios de barco'], ...contact },
  { slug: 'hotel-praia-norte', name: 'Hotel Praia Norte', destination: 'florianopolis', summary: 'Para famílias, a uma quadra do mar.', description: 'Quartos amplos, recreação para crianças e serviço de praia.', amenities: ['Recreação infantil', 'Piscina', 'Serviço de praia'], ...contact },
  { slug: 'hotel-atlantico', name: 'Hotel Atlântico', destination: 'rio-de-janeiro', summary: 'Terraço com vista para o mar.', description: 'Um hotel de praia com terraço, bar e quartos de frente para o mar.', amenities: ['Terraço', 'Bar', 'Academia'], ...contact },
  { slug: 'casa-do-morro', name: 'Casa do Morro', destination: 'rio-de-janeiro', summary: 'Casarão entre ateliês e ladeiras.', description: 'Um casarão restaurado, com quartos diferentes entre si e pátio interno.', amenities: ['Pátio', 'Café da manhã', 'Biblioteca'], ...contact },
  { slug: 'hotel-avenida', name: 'Hotel Avenida', destination: 'sao-paulo', summary: 'Salas de reunião e metrô ao lado.', description: 'Pensado para viagens de trabalho, com salas de reunião e check-in rápido.', amenities: ['Salas de reunião', 'Academia', 'Restaurante'], ...contact },
  { slug: 'hotel-jardim-paulista', name: 'Hotel Jardim Paulista', destination: 'sao-paulo', summary: 'Rua calma perto de tudo.', description: 'Um hotel tranquilo, perto de restaurantes, parques e museus.', amenities: ['Restaurante', 'Bicicletas', 'Lavanderia'], ...contact },
  { slug: 'hotel-costa-do-sol', name: 'Hotel Costa do Sol', destination: 'porto-seguro', summary: 'Pé na areia, com piscina.', description: 'Acesso direto à praia, piscina e restaurante de cozinha baiana.', amenities: ['Acesso à praia', 'Piscina', 'Restaurante'], ...contact },
  { slug: 'pousada-do-arraial', name: 'Pousada do Arraial', destination: 'porto-seguro', summary: 'Chalés entre coqueiros.', description: 'Chalés independentes em um terreno com coqueiros, redes e piscina.', amenities: ['Chalés', 'Piscina', 'Redário'], ...contact },
]
