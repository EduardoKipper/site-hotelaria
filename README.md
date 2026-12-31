# Site Hotelaria

Template de site para rede hoteleira, em React, TypeScript e Vite.

## Como rodar

```sh
npm install
npm run dev
```

Outros comandos: `npm run build` (gera a versão final em `dist`), `npm run lint` e `npm run preview`.

## Onde mudar o conteúdo

- `src/data/site.ts`: marca, cores, textos e redes sociais
- `src/data/hotels.ts`: hotéis. Cada item ganha a própria página em `/hoteis/<slug>`
- `src/data/destinations.ts`: destinos
- `src/data/events.ts`: eventos

A marca, os hotéis, telefones e e-mails atuais são fictícios. As fotos vêm do Unsplash e são só ilustrativas.

O movimento é desligado para quem pede menos animação no sistema (`prefers-reduced-motion`).

## Ainda falta

- Painel de admin com login, para editar cores e textos
- Envio de currículo e contato de parceiros
