import { unsplash } from './photo.ts'
import type { Hotel } from './types.ts'

// Hotéis fictícios. Para incluir outro, acrescente um item: a página dele é criada sozinha.
// O WhatsApp e os e-mails são marcadores e precisam ser trocados pelos reais.
const contact = { whatsapp: '5500000000000', email: 'reservas@example.com' }

export const hotels: Hotel[] = [
  {
    slug: 'hotel-da-serra',
    name: 'Hotel da Serra',
    destination: 'gramado',
    summary: 'Lareira acesa, perto do centro.',
    description:
      'Uma base confortável para conhecer Gramado a pé. No fim da tarde, a lareira do salão já está acesa, e de manhã o café colonial ocupa a mesa inteira.',
    amenities: ['Lareira', 'Café colonial', 'Estacionamento'],
    photo: unsplash('1603039531759-1a1bbe4f9f94', 'Lareira de pedra acesa no salão'),
    gallery: [
      unsplash('1797675185756-7564ce8ea030', 'Quarto com teto de madeira'),
      unsplash('1797675304734-b88200e99e5e', 'Sala de madeira com lareira e banco embutido'),
    ],
    ...contact,
  },
  {
    slug: 'pousada-das-hortensias',
    name: 'Pousada das Hortênsias',
    destination: 'gramado',
    summary: 'Jardim, silêncio e poucos quartos.',
    description:
      'Uma pousada pequena, cercada de jardim, para quem quer descansar longe do movimento. Os quartos têm sacada de madeira e vista para as flores.',
    amenities: ['Jardim', 'Café da manhã', 'Aceita pets'],
    photo: unsplash('1791362205455-63164014619f', 'Fachada de pedra com sacadas de madeira e jardim'),
    gallery: [
      unsplash('1797679327466-f6070f225fd7', 'Cama com cabeceira floral'),
      unsplash('1783628301708-c71042ce5622', 'Sala com fogão a lenha'),
    ],
    ...contact,
  },
  {
    slug: 'hotel-da-lagoa',
    name: 'Hotel da Lagoa',
    destination: 'florianopolis',
    summary: 'Um deque de madeira sobre a água.',
    description:
      'Quartos voltados para a lagoa e um deque para ver o dia terminar. Os passeios de barco saem dali mesmo.',
    amenities: ['Deque', 'Piscina', 'Passeios de barco'],
    photo: unsplash('1582719508461-905c673771fd', 'Espreguiçadeiras em um deque de madeira diante da água'),
    gallery: [
      unsplash('1797680408429-1cb815a0a8a7', 'Quarto claro com ventilador de teto'),
      unsplash('1604348825621-22800b6ed16d', 'Cadeiras de descanso à beira da piscina'),
    ],
    ...contact,
  },
  {
    slug: 'hotel-praia-norte',
    name: 'Hotel Praia Norte',
    destination: 'florianopolis',
    summary: 'Para famílias, a uma quadra do mar.',
    description:
      'Quartos amplos, recreação para as crianças e serviço de praia para os adultos descansarem também.',
    amenities: ['Recreação infantil', 'Piscina', 'Serviço de praia'],
    photo: unsplash('1606046604972-77cc76aee944', 'Piscina cercada de guarda-sóis e palmeiras'),
    gallery: [
      unsplash('1797955393421-5d97bd283e59', 'Quarto com duas poltronas azuis'),
      unsplash('1623718649591-311775a30c43', 'Piscina perto de palmeiras'),
    ],
    ...contact,
  },
  {
    slug: 'hotel-atlantico',
    name: 'Hotel Atlântico',
    destination: 'rio-de-janeiro',
    summary: 'Piscina e mar na mesma vista.',
    description:
      'Um hotel de praia com terraço, bar e quartos de frente para o mar. À noite, o terraço vira palco.',
    amenities: ['Terraço', 'Bar', 'Academia'],
    photo: unsplash('1611151394056-319824d98c09', 'Prédio branco diante de uma piscina azul'),
    gallery: [
      unsplash('1662385930165-49ebaa03b152', 'Quarto com cama grande e luz baixa'),
      unsplash('1600011689032-8b628b8a8747', 'Piscina e palmeiras ao pôr do sol'),
    ],
    ...contact,
  },
  {
    slug: 'casa-do-morro',
    name: 'Casa do Morro',
    destination: 'rio-de-janeiro',
    summary: 'Um casarão entre ateliês e ladeiras.',
    description:
      'Um casarão restaurado, com teto em arcos, quartos diferentes entre si e janelas abertas para o pátio.',
    amenities: ['Pátio', 'Café da manhã', 'Biblioteca'],
    photo: unsplash('1667125095636-dce94dcbdd96', 'Quarto com teto em arcos e tapete estampado'),
    gallery: [
      unsplash('1603122747359-ec6e6bd89c7c', 'Mesa de madeira sob a luz baixa de um abajur'),
      unsplash('1791608768612-cd95c4be89ce', 'Fachada antiga com sacadas e palmeiras'),
    ],
    ...contact,
  },
  {
    slug: 'hotel-avenida',
    name: 'Hotel Avenida',
    destination: 'sao-paulo',
    summary: 'Salas de reunião e metrô ao lado.',
    description:
      'Pensado para viagens de trabalho, com salas de reunião, check-in rápido e jantar servido até tarde.',
    amenities: ['Salas de reunião', 'Academia', 'Restaurante'],
    photo: unsplash('1785071098509-df1d94747fba', 'Fachada modernista com varandas em curva'),
    gallery: [
      unsplash('1790774885419-20dfe3a7a01c', 'Quarto com escrivaninha e arte na parede'),
      unsplash('1776763018821-8feeaeeee0a5', 'Sala de estar com poltronas e mesa'),
    ],
    ...contact,
  },
  {
    slug: 'hotel-jardim-paulista',
    name: 'Hotel Jardim Paulista',
    destination: 'sao-paulo',
    summary: 'Uma parede de folhas em rua calma.',
    description:
      'Um hotel tranquilo, atrás de uma fachada coberta de hera, perto de restaurantes, parques e museus.',
    amenities: ['Restaurante', 'Bicicletas', 'Lavanderia'],
    photo: unsplash('1785393297611-068c1281ebc0', 'Fachada inteira coberta de hera'),
    gallery: [
      unsplash('1798438008511-9fd6f727bc85', 'Sala com mesa de mármore, vinho e frutas'),
      unsplash('1776763255122-3d35e32aee64', 'Cama arrumada com travesseiros brancos'),
    ],
    ...contact,
  },
  {
    slug: 'hotel-costa-do-sol',
    name: 'Hotel Costa do Sol',
    destination: 'porto-seguro',
    summary: 'Coqueiros por todos os lados.',
    description:
      'Acesso direto à praia, uma piscina que atravessa o jardim e um restaurante de cozinha baiana.',
    amenities: ['Acesso à praia', 'Piscina', 'Restaurante'],
    photo: unsplash('1549294413-26f195200c16', 'Piscina longa entre espreguiçadeiras e coqueiros'),
    gallery: [
      unsplash('1696735648220-498fc4ee1655', 'Piscina rodeada de palmeiras'),
      unsplash('1594433575301-cf59b8ada6b1', 'Casa e jardim perto da piscina'),
    ],
    ...contact,
  },
  {
    slug: 'pousada-do-arraial',
    name: 'Pousada do Arraial',
    destination: 'porto-seguro',
    summary: 'Chalés de palha à beira da piscina.',
    description:
      'Chalés independentes em um terreno com coqueiros, redes e piscina. Dá para passar o dia sem calçar sapato.',
    amenities: ['Chalés', 'Piscina', 'Redário'],
    photo: unsplash('1563911302283-d2bc129e7570', 'Chalés de palha em volta da piscina'),
    gallery: [
      unsplash('1797680408429-1cb815a0a8a7', 'Quarto claro com ventilador de teto'),
      unsplash('1604348825621-22800b6ed16d', 'Cadeiras de descanso entre folhagens'),
    ],
    ...contact,
  },
]
