# Mini Kanban

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)]()
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)]()
[![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs&logoColor=white)]()
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql&logoColor=white)]()
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)]()

Aplicação full stack para gerenciamento pessoal de tarefas em um quadro Kanban. Cada usuário possui conta própria, tarefas isoladas, comentários e preferências de visualização, com autenticação JWT e persistência em PostgreSQL.

## Demonstração

- **Aplicação:** https://mini-kanban-three.vercel.app
- **Documentação da API (Swagger):** https://mini-kanban-rrdz.onrender.com/api/docs

> A API está hospedada no plano gratuito do Render; caso esteja hibernando por inatividade, a primeira requisição pode levar cerca de 30 a 50 segundos para responder.

## Funcionalidades

- Cadastro, login e logout de usuários com JWT
- Recuperação e redefinição de senha por e-mail
- Quadro Kanban com colunas (`A Fazer`, `Em Andamento` e `Concluído`) e movimentação drag-and-drop
- Criação, edição, exclusão, prioridade, etiquetas e imagem por URL nas tarefas
- Três estilos visuais de cartão e tema claro/escuro
- Comentários por tarefa e edição de perfil
- Documentação interativa da API com Swagger (`/api/docs`)
- Execução completa com Docker Compose

## Stack tecnológica

### Frontend (`web/`)
- React 18, TypeScript e Vite
- Tailwind CSS
- React Router e Axios
- `@hello-pangea/dnd`
- Vitest e Playwright

### Backend (`api/`)
- NestJS 11 e TypeScript
- Prisma ORM e PostgreSQL 17
- Passport + JWT e bcryptjs
- Swagger (`@nestjs/swagger`)
- Jest

### Infraestrutura
- Docker e Docker Compose

## Estrutura do projeto

```text
Mini-kanban/
├── api/
│   ├── prisma/
│   └── src/
│       ├── autenticacao/
│       ├── comentarios/
│       ├── email/
│       ├── prisma/
│       ├── tarefas/
│       └── usuarios/
├── web/
│   ├── e2e/
│   └── src/
│       ├── app/
│       ├── components/
│       ├── contexts/
│       ├── hooks/
│       ├── services/
│       ├── styles/
│       └── types/
├── .env.example
├── docker-compose.yml
└── package.json
```

## Como executar com Docker Compose

1. Clone o repositório e crie o `.env` a partir do exemplo:

```bash
git clone https://github.com/mgbmoura/Mini-kanban.git
cd Mini-kanban
cp .env.example .env
```

2. Ajuste as variáveis no `.env` (principalmente `JWT_SECRET` e as credenciais locais do PostgreSQL) e suba os containers:

```bash
docker compose up --build
```

- Frontend: `http://localhost:8080`
- API: `http://localhost:3000`
- Swagger: `http://localhost:3000/api/docs`

## Como executar localmente (sem Docker)

Com o PostgreSQL rodando e o `.env` configurado:

```bash
npm install
npm run dev:api
npm run dev:web
```

## Scripts disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev:api` | Inicia a API NestJS em modo de desenvolvimento |
| `npm run dev:web` | Inicia o frontend Vite em modo de desenvolvimento |
| `npm run build` | Compila frontend e backend |
| `npm test` | Executa os testes unitários da API (Jest) e do frontend (Vitest) |

## Autor

Marcelo Giulian - [GitHub](https://github.com/mgbmoura) | [LinkedIn](https://www.linkedin.com/in/marcelo-giulian)
