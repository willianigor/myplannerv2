# Foundation do Produto

## 1. Stack final

- Frontend e backend unificados em `Next.js` com `App Router`, para termos rotas, rendering hibrido e camada server no mesmo projeto.
- `TypeScript` como linguagem principal, priorizando contratos explicitos e refatoracoes seguras.
- `Tailwind CSS` com design tokens em CSS variables para manter velocidade de UI sem perder consistencia visual.
- `Prisma ORM` sobre `PostgreSQL`, porque o dominio financeiro exige modelagem relacional clara, integridade e precisao.
- `Zod` para validacao de inputs e contratos entre UI, actions e servicos.
- Autenticacao final prevista com `Auth.js`, mas a fase inicial do codigo foca shell, dominio e estrutura.

## 2. Arquitetura do projeto

- Arquitetura full-stack modular por dominio.
- `src/app` cuida de rotas, layouts e composicao de paginas.
- `src/server` concentra servicos, regras de aplicacao e acesso a dados.
- `src/domain` guarda tipos, enums, contratos e vocabulario do negocio.
- `src/components` reune UI reutilizavel e blocos de interface por contexto.
- `prisma` guarda o schema e, depois, migrations.

Principios:

- Server-first para dados sensiveis e agregacoes financeiras.
- Componentizacao enxuta no frontend, evitando logica de negocio espalhada em paginas.
- Regras de negocio em servicos, nao em componentes.
- Modelagem preparada para expansao futura para household, multiplos workspaces e automacoes.

## 3. Estrutura de pastas

```text
src/
  app/
    (marketing)/
    (app)/
  components/
    app/
    dashboard/
    icons/
    layout/
    ui/
  config/
  domain/
  lib/
    validation/
  server/
    repositories/
    services/
prisma/
docs/
```

## 4. Entidades principais

- `User`: preferencias, moeda padrao, timezone e identidade.
- `Workspace`: escopo principal do planner; permite expansao para uso individual ou familiar.
- `WorkspaceMember`: controle de acesso por workspace.
- `Account`: contas correntes, poupanca, cartao, investimento, caixa e passivos.
- `Category`: categorias hierarquicas para receitas e despesas.
- `Transaction`: lancamento financeiro principal, com suporte a gasto, receita, transferencia e ajuste.
- `TransactionSplit`: rateio de uma transacao em multiplas categorias.
- `Budget`: orcamento por periodo.
- `BudgetAllocation`: envelope/cota planejada por categoria.
- `Goal`: meta financeira com valor alvo e prazo.
- `RecurringRule`: recorrencias para receitas e despesas previsiveis.
- `Bill`: compromissos com vencimento, como cartao, aluguel e assinaturas.

## 5. Fluxo entre telas

1. Landing / onboarding leve
2. Dashboard executivo
3. Contas para visao de saldos e limites
4. Transacoes para captura, filtro e conciliacao
5. Orcamentos para acompanhamento por categoria
6. Goals para metas e reserva financeira
7. Planner para compromissos futuros e recorrencias
8. Insights para leitura analitica
9. Settings para perfil, workspace e preferencias

Fluxo principal esperado:

- O usuario entra no dashboard.
- Identifica alertas e proximos vencimentos.
- Navega para transacoes ou planner para agir.
- Volta ao dashboard e budgets para acompanhar impacto.

## 6. Componentes reutilizaveis

- App shell com sidebar e topbar
- Page header padronizado
- Paineis premium
- Botoes primario, secundario e ghost
- KPI cards
- Progress bar
- Lista de transacoes
- Cards de orcamento
- Cards de metas
- Empty state padronizado
- Table shell
- Filter bar
- Field wrappers para formularios

## 7. Paginas que serao implementadas

- `/`
- `/dashboard`
- `/transactions`
- `/accounts`
- `/budgets`
- `/goals`
- `/planner`
- `/insights`
- `/settings`

## 8. Padrao visual da interface

Direcao visual:

- Premium editorial financeiro, com sensacao de wealth management e clareza analitica.
- Base clara em marfim quente, superficies creme e contraste em verde profundo.
- Acentos em dourado discreto para destacar indicadores e calls to action.
- Tipografia combinando uma fonte de interface limpa com uma display serifada.
- Cards amplos, bordas suaves, grid respirado e forte hierarquia visual.
- Motion sutil com fades e stagger leve, sem excesso.

## 9. Plano de implementacao por fases

### Fase 1

- Fundacao do projeto
- Design tokens
- App shell
- Dashboard com dados mockados
- Modelagem inicial Prisma

### Fase 2

- Auth.js
- PostgreSQL conectado
- CRUD de contas, categorias e transacoes
- Validacao com Zod e formularios

### Fase 3

- Orcamentos com envelopes
- Goals e planner de compromissos
- Recorrencias e faturas

### Fase 4

- Insights analiticos
- Alertas inteligentes
- Importacao bancaria e automacoes
- Refinos de performance, testes e observabilidade
