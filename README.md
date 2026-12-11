# SICRON — front-end

Plataforma de doações que conecta **doadores**, **ONGs** e **fornecedores**.
O doador escolhe uma ONG, vê os itens de que ela precisa (cada item vem da oferta de um fornecedor, com preço e estoque) e monta uma "caixinha" de doação.

Feito com React 19 + TypeScript + Vite. O backend fica em outro repositório: [SicronWeb-BackEnd](https://github.com/N4atan/SicronWeb-BackEnd).

## Como rodar

```bash
npm install
cp .env.example .env.local   # ajuste se precisar
npm run dev                  # http://localhost:5173
```

Outros comandos:

| Comando | O que faz |
| --- | --- |
| `npm run build` | Checa os tipos (`tsc -b`) e gera a build em `dist/` |
| `npm run lint` | ESLint |
| `npm run preview` | Serve a build localmente |

### Variáveis de ambiente (`.env.local`)

| Variável | Para quê |
| --- | --- |
| `VITE_API_PROXY_TARGET` | Backend usado pelo proxy `/api` no `npm run dev` (padrão `http://localhost:3000`) |
| `VITE_CONTACT_WEBHOOK_URL` | Webhook (n8n) que recebe o formulário de contato. Vazio = o formulário avisa que o envio não está configurado |

Em produção (Vercel), o `vercel.json` reescreve `/api/*` para o backend hospedado.
O webhook de contato precisa ser cadastrado também nas variáveis de ambiente da Vercel.

## Fluxos

- **Doador:** cria conta → explora ONGs (`/ongs`) → abre o perfil da ONG → aba *Doar* → finaliza (precisa estar logado) → acompanha em *Meu Perfil*.
- **ONG:** cadastra a ONG (`/cadastro/ong`, fica *pendente*) → admin aprova → no painel (`/dashboard/ong`) escolhe ofertas de fornecedores e cria necessidades, vê doações recebidas e edita os dados.
- **Fornecedor:** cadastra a empresa (`/cadastro/supplier`) → admin aprova → no painel (`/dashboard/supplier`) publica ofertas de produtos do catálogo e acompanha as campanhas que usam suas ofertas.
- **Admin:** `/dashboard/admin` — aprova ONGs e fornecedores, mantém o catálogo global de produtos e gerencia usuários.

## Estrutura

```
src/
  components/   componentes reutilizáveis (forms, cards, tabelas, seções da home)
  contexts/     AuthContext (sessão via cookie HTTP-only do backend)
  interfaces/   tipos que espelham as entidades do backend
  pages/        páginas e painéis (cada painel tem suas abas em Tabs/)
  routes/       rotas; páginas de usuário logado são carregadas sob demanda
  services/     chamadas à API (axios, base /api)
  utils/        schemas de validação (zod), formatação, status
```

## Rotas da API usadas

| Recurso | Rotas |
| --- | --- |
| Sessão | `POST /users/auth/login`, `/check`, `/refresh`, `/logout` |
| Usuários | `GET/POST /users`, `PATCH/DELETE /users/:uuid` |
| ONGs | `GET/POST /ngos`, `GET/PATCH/DELETE /ngos/:uuid` |
| Fornecedores | `GET/POST /suppliers`, `GET/PATCH/DELETE /suppliers/:uuid` |
| Produtos (catálogo) | `GET/POST /products`, `PATCH/DELETE /products/:uuid` |
| Necessidades da ONG | `POST /ngo-products/:ngoUuid/products`, `PATCH/DELETE /ngo-products/product/:id`, `GET /ngo-products/supplier/:supplierUuid` |
| Ofertas do fornecedor | `POST /supplier-products/:supplierUuid/products`, `PATCH/DELETE /supplier-products/product/:id` |
| Doações | `GET/POST /donations`, `GET /donations/:uuid` |

## Limitações conhecidas

- **Comprovante da doação:** o backend exige um `fileUrl`, mas ainda não existe upload de arquivo. As doações são registradas com o marcador `comprovante-pendente` e aparecem como "comprovante pendente".
- **Equipe (funcionários de ONG/fornecedor):** o backend ainda não tem rota para listar funcionários, então essa parte não está no painel.
- **Pagamento:** a doação registra os itens e soma o valor na carteira da ONG; não há integração com meio de pagamento.
