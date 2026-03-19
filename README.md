# Planner Financeiro Premium

Base inicial de um planner financeiro pessoal premium construido com Next.js, TypeScript, Tailwind CSS e Prisma.

## Stack

- Next.js com App Router
- TypeScript
- Tailwind CSS
- Prisma ORM + PostgreSQL
- Zod para validacao de dominio

## Primeiros passos

```bash
npm install
cp .env.example .env
npm run db:generate
npm run dev
```

## Estrutura

- `docs/planner-foundation.md`: decisoes arquiteturais do produto
- `prisma/schema.prisma`: modelo inicial do dominio
- `src/app`: rotas e layouts
- `src/components`: componentes compartilhados
- `src/server`: camada server, repositorios e servicos
- `src/domain`: tipos e contratos de negocio
