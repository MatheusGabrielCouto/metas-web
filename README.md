# metas-web

Front do app de metas: Next.js e Tailwind, instalável como PWA. A API fica em `metas-api`.

```bash
npm install
cp .env.example .env.local
npm run dev               # http://localhost:3000, com a API ligada
```

- O nome provisório do app fica em `src/lib/config.ts`.
- Cores e fonte ficam em `src/app/globals.css`.
- `node scripts/icons.mjs` gera os ícones de novo.
- `/api/*` é repassado para `API_URL`, lida no build.

## Publicar na Vercel

Variáveis do projeto:

- `API_URL`: endereço público da API. Obrigatória; o build falha sem ela.
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID`: ID do cliente do Google, o mesmo `GOOGLE_CLIENT_ID` da API. Sem ele ninguém entra.
- `WEB_URL`: endereço público deste site, usado no evento de calendário.
