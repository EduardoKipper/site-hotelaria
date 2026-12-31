# Site Hotelaria

Template de site para rede hoteleira, em React, TypeScript e Vite.

## Como rodar

```sh
npm install
npm run dev
```

Outros comandos: `npm run build` (gera a versão final em `dist`), `npm run lint`, `npm test` e `npm run preview`.

Para ver o site cheio, com 500 hotéis em 300 destinos inventados, use `npm run dev:grande`. Ele usa um banco de teste separado, então nada do que for feito ali muda o outro.

## Admin

O painel fica em `/admin`. Nele se mudam cores, textos, redes sociais, hotéis, destinos e eventos, e se leem os currículos e as propostas de parceiros.

No computador, a primeira visita a `/admin` pede para criar o acesso. Essa tela só funciona no próprio computador, e só enquanto não existe nenhum acesso.

Tudo fica em um PostgreSQL local, na pasta `.data`, que não vai para o GitHub. Para recomeçar com o conteúdo de exemplo, pare o site e apague essa pasta.

## Onde fica cada coisa

- `src/pages` e `src/components`: o site
- `src/admin`: o painel
- `server`: a API. `server/api.ts` lista as rotas
- `shared`: tipos e regras dos campos, iguais no site e no servidor
- `db/schema.sql`: tabelas
- `db/example`: marca, hotéis e textos fictícios, gravados só quando o banco está vazio

As fotos de exemplo vêm do Unsplash. As fotos enviadas no admin são reduzidas no navegador e guardadas no banco.

As senhas são cifradas pelo próprio banco, com a extensão `pgcrypto`. Depois de 10 senhas erradas, o e-mail espera 15 minutos.

O movimento é desligado para quem pede menos animação no sistema (`prefers-reduced-motion`).

## Ainda falta

- Ligar o site ao banco do Neon e publicar
