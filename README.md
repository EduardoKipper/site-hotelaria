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

O painel fica em `/admin`. Nele se mudam cores, textos, redes sociais, hotéis e destinos, e se leem os pedidos de evento, os currículos e as propostas de parceiros.

No computador, a primeira visita a `/admin` pede para criar o acesso. Essa tela só funciona no próprio computador, e só enquanto não existe nenhum acesso.

Tudo fica em um PostgreSQL local, na pasta `.data`, que não vai para o GitHub. Para recomeçar com o conteúdo de exemplo, pare o site e apague essa pasta.

## Onde fica cada coisa

- `src/pages` e `src/components`: o site
- `src/admin`: o painel
- `server`: a API. `server/api.ts` lista as rotas
- `worker` e `wrangler.jsonc`: a entrada da API na Cloudflare
- `shared`: tipos e regras dos campos, iguais no site e no servidor
- `db/schema.sql`: tabelas
- `db/example`: marca, hotéis e textos fictícios, gravados só quando o banco está vazio

As fotos de exemplo vêm do Unsplash. As fotos enviadas no admin são reduzidas no navegador e guardadas no banco.

As senhas são cifradas pelo próprio banco, com a extensão `pgcrypto`. Depois de 10 senhas erradas, o e-mail espera 15 minutos.

O movimento é desligado para quem pede menos animação no sistema (`prefers-reduced-motion`).

Esqueceu a senha do admin no computador? Feche o `npm run dev` e rode `npm run senha-local`. Ele só mexe no banco local e mantém o resto dos dados.

## Reservas

O botão "Reservar" pede hotel, datas e hóspedes. No admin, cada hotel tem um campo opcional para o link do HBook. Com ele, os dados seguem no endereço, como `checkin`, `checkout`, `adults` e `children`. Sem ele, abre o WhatsApp do hotel com a mensagem pronta. A regra fica em `shared/booking.ts`.

## Publicação

O site vai para um endereço grátis `workers.dev` da Cloudflare, e o banco fica no Neon. Nenhum domínio é usado.

1. Copie `.env.example` com o nome `.env` e cole a conexão do Neon na linha `DATABASE_URL`.
2. Rode `npm run preparar-banco`. Ele cria as tabelas, grava o conteúdo de exemplo se o banco estiver vazio e cria o acesso ao admin. Rode de novo para trocar uma senha esquecida.
3. No GitHub, em Settings, Secrets and variables, Actions, cadastre `CLOUDFLARE_API_TOKEN` (só com a permissão Workers Scripts: Edit), `CLOUDFLARE_ACCOUNT_ID` e `DATABASE_URL`.

Depois disso, cada envio para `main` confere e publica o site, por `.github/workflows/publicar.yml`. Sem os segredos, ele só confere.

Para testar no computador a versão da Cloudflare com o banco do Neon, use `npm run preview:cloudflare`. Ela mexe nos dados de verdade.
