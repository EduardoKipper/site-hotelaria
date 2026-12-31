# Site Hotelaria

Template de site para rede hoteleira, em React, TypeScript e Vite.

## Como rodar

```sh
npm install
npm run dev
```

Outros comandos: `npm run build` (gera a versão final em `dist`), `npm run lint` e `npm run preview`.

## Onde mudar o conteúdo

- `src/data/site.ts`: nome, cores, textos e redes sociais
- `src/data/hotels.ts`: hotéis. Cada item ganha a própria página em `/hoteis/<slug>`
- `src/data/destinations.ts`: destinos
- `src/data/events.ts`: eventos

Os hotéis, telefones e e-mails atuais são exemplos.

## Ainda falta

- Visual definitivo, fotos e movimento
- Painel de admin com login, para editar cores e textos
- Envio de currículo e contato de parceiros
