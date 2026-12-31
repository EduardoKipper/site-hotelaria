# Site Hotelaria

Template de site para rede hoteleira, em React, TypeScript e Vite.

## Como rodar

```sh
npm install
npm run dev
```

Outros comandos: `npm run build` (gera a versão final em `dist`), `npm run lint`, `npm test` e `npm run preview`.

Para ver o site cheio, com 500 hotéis em 300 destinos inventados, use `npm run dev:grande`.

## Onde mudar o conteúdo

- `src/data/site.ts`: marca, cores, textos e redes sociais
- `src/data/hotels.ts`: hotéis. Cada item ganha a própria página em `/hoteis/<slug>`
- `src/data/destinations.ts`: destinos
- `src/data/events.ts`: eventos

A marca, os hotéis, telefones e e-mails atuais são fictícios. As fotos vêm do Unsplash e são só ilustrativas.

O movimento é desligado para quem pede menos animação no sistema (`prefers-reduced-motion`).

## Formulários

"Trabalhe conosco" e "Seja nosso parceiro" enviam para `/api`. No computador, os dados ficam em um PostgreSQL local, na pasta `.data`, que não vai para o GitHub.

- `shared/forms.ts`: regras dos campos, iguais no site e no servidor
- `server/api.ts`: recebe e grava os envios
- `db/schema.sql`: tabelas

## Ainda falta

- Painel de admin com login, para editar cores e textos
- Ligar os formulários ao banco do Neon e publicar
