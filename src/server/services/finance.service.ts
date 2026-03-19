import type {
  AccountsView,
  BudgetsView,
  CardsView,
  DashboardView,
  DebtsView,
  GoalsView,
  PlannerView,
  ReportsView,
  SettingsView,
  SummaryMetric,
  TransactionsView,
} from "@/domain/types";
import { getFinanceRepository } from "@/server/repositories/finance.repository";

function buildOverviewSummaryMetrics() {
  const summary: SummaryMetric[] = [
    {
      id: "metric-net-worth",
      label: "Patrimonio util",
      value: 54300,
      delta: "+7,4% vs. fevereiro",
      helper: "Liquidez e carteira produtiva menos obrigacoes de curto prazo.",
      tone: "positive",
    },
    {
      id: "metric-income",
      label: "Receita do ciclo",
      value: 13200,
      delta: "+4,8%",
      helper: "Entradas realizadas e previstas ate o fechamento atual.",
      tone: "positive",
    },
    {
      id: "metric-expense",
      label: "Saidas do ciclo",
      value: 8120,
      delta: "-3,1%",
      helper: "Despesas fixas, variaveis e aportes planejados.",
      tone: "neutral",
    },
    {
      id: "metric-free-cash",
      label: "Folga projetada",
      value: 5080,
      delta: "+R$ 860 livre",
      helper: "Margem depois de vencimentos, budgets e compromissos.",
      tone: "positive",
    },
  ];

  return summary;
}

export function getDashboardView(): DashboardView {
  const data = getFinanceRepository();

  return {
    workspace: data.workspace,
    summary: buildOverviewSummaryMetrics(),
    accounts: data.accounts,
    cashFlow: data.cashFlow,
    budgets: data.budgets,
    goals: data.goals,
    transactions: data.transactions.slice(0, 6),
    upcomingItems: data.scheduledItems.slice(0, 4),
    cards: data.cards,
    debts: data.debts,
    recommendations: data.recommendations,
    liquidityRatio: 41,
  };
}

export function getTransactionsView(): TransactionsView {
  const data = getFinanceRepository();

  return {
    workspace: data.workspace,
    summary: [
      {
        id: "transactions-cleared",
        label: "Lancamentos realizados",
        value: 8,
        displayValue: "8",
        delta: "79% do total",
        helper: "Itens ja efetivados no ciclo.",
        tone: "positive",
      },
      {
        id: "transactions-planned",
        label: "Itens planejados",
        value: 2,
        displayValue: "2",
        delta: "R$ 2,7 mil",
        helper: "Compromissos ainda em aberto.",
        tone: "warning",
      },
      {
        id: "transactions-income",
        label: "Receitas capturadas",
        value: 12250,
        delta: "+1 entrada prevista",
        helper: "Entradas confirmadas e pipeline proximo.",
        tone: "positive",
      },
      {
        id: "transactions-expense",
        label: "Saidas capturadas",
        value: 5747,
        delta: "2 cartoes ativos",
        helper: "Saidas liquidas antes do fechamento do cartao.",
        tone: "neutral",
      },
    ],
    accounts: data.accounts,
    categories: data.categoryOptions,
    transactions: data.transactions,
    scheduledItems: data.scheduledItems,
  };
}

export function getAccountsView(): AccountsView {
  const data = getFinanceRepository();

  return {
    workspace: data.workspace,
    summary: [
      {
        id: "accounts-liquid",
        label: "Liquidez imediata",
        value: 22230,
        delta: "+R$ 1,2 mil",
        helper: "Disponivel entre conta principal, reserva e caixa.",
        tone: "positive",
      },
      {
        id: "accounts-invested",
        label: "Capital investido",
        value: 31800,
        delta: "+5,2%",
        helper: "Patrimonio alocado fora da operacao.",
        tone: "positive",
      },
      {
        id: "accounts-coverage",
        label: "Cobertura de despesas",
        value: 2.7,
        displayValue: "2,7 meses",
        delta: "meses",
        helper: "Capacidade imediata sem resgate de longo prazo.",
        tone: "neutral",
      },
    ],
    accounts: data.accounts,
    allocation: data.allocation,
    allocationNote:
      "A composicao atual privilegia caixa e reserva, com parcela consistente em carteira de medio prazo.",
  };
}

export function getBudgetsView(): BudgetsView {
  const data = getFinanceRepository();

  return {
    workspace: data.workspace,
    summary: [
      {
        id: "budget-planned",
        label: "Budget planejado",
        value: 5780,
        delta: "100% do ciclo",
        helper: "Limites definidos para categorias prioritarias.",
        tone: "neutral",
      },
      {
        id: "budget-spent",
        label: "Budget consumido",
        value: 5330,
        delta: "92% utilizado",
        helper: "Ja comprometido no momento atual.",
        tone: "warning",
      },
      {
        id: "budget-remaining",
        label: "Margem restante",
        value: 450,
        delta: "2 categorias com risco",
        helper: "Espaco real para absorver o restante do ciclo.",
        tone: "warning",
      },
    ],
    budgets: data.budgets,
    recommendations: data.recommendations,
  };
}

export function getCardsView(): CardsView {
  const data = getFinanceRepository();

  return {
    workspace: data.workspace,
    summary: [
      {
        id: "cards-used",
        label: "Limite utilizado",
        value: 6050,
        delta: "33,6% consolidado",
        helper: "Somatorio de utilizacao dos cartoes ativos.",
        tone: "warning",
      },
      {
        id: "cards-available",
        label: "Limite disponivel",
        value: 11950,
        delta: "espaco confortavel",
        helper: "Capacidade remanescente para gastos planejados.",
        tone: "positive",
      },
      {
        id: "cards-minimum",
        label: "Pagamento minimo",
        value: 870,
        delta: "nao recomendado",
        helper: "Referencia para risco de caixa, nao estrategia.",
        tone: "critical",
      },
    ],
    cards: data.cards,
    recentTransactions: data.transactions.filter((transaction) => Boolean(transaction.cardId)),
    scheduledItems: data.scheduledItems.filter((item) => item.source === "Cartao"),
  };
}

export function getGoalsView(): GoalsView {
  const data = getFinanceRepository();

  return {
    workspace: data.workspace,
    summary: [
      {
        id: "goals-target",
        label: "Capital alvo",
        value: 47500,
        delta: "3 metas ativas",
        helper: "Montante total em foco no horizonte atual.",
        tone: "neutral",
      },
      {
        id: "goals-current",
        label: "Ja acumulado",
        value: 26700,
        delta: "56% do total",
        helper: "Progresso consolidado das metas prioritarias.",
        tone: "positive",
      },
      {
        id: "goals-monthly",
        label: "Aporte mensal",
        value: 3430,
        delta: "ritmo atual",
        helper: "Contribuicoes planejadas para manter os prazos.",
        tone: "positive",
      },
    ],
    goals: data.goals,
    milestones: data.milestones,
    recommendations: data.recommendations,
  };
}

export function getDebtsView(): DebtsView {
  const data = getFinanceRepository();

  return {
    workspace: data.workspace,
    summary: [
      {
        id: "debts-balance",
        label: "Saldo de dividas",
        value: 26790,
        delta: "-R$ 1,1 mil no ciclo",
        helper: "Compromissos financiados ainda ativos.",
        tone: "warning",
      },
      {
        id: "debts-payment",
        label: "Parcela mensal",
        value: 2440,
        delta: "18% da receita",
        helper: "Pressao mensal estimada sobre o caixa.",
        tone: "warning",
      },
      {
        id: "debts-interest",
        label: "Custo medio",
        value: 0.63,
        displayValue: "0,63% a.m.",
        delta: "% a.m.",
        helper: "Media ponderada simples das operacoes ativas.",
        tone: "neutral",
      },
    ],
    debts: data.debts,
    milestones: data.milestones,
    recommendations: data.recommendations,
  };
}

export function getReportsView(): ReportsView {
  const data = getFinanceRepository();

  return {
    workspace: data.workspace,
    summary: buildOverviewSummaryMetrics(),
    cashFlow: data.cashFlow,
    spendByCategory: data.spendByCategory,
    allocation: data.allocation,
    recurringShare: data.recurringShare,
    merchantHighlights: data.merchantHighlights,
  };
}

export function getPlannerView(): PlannerView {
  const data = getFinanceRepository();

  return {
    workspace: data.workspace,
    summary: [
      {
        id: "planner-upcoming",
        label: "Itens nos proximos 14 dias",
        value: 5,
        displayValue: "5",
        delta: "3 saidas e 2 entradas",
        helper: "Janela critica do fluxo de caixa.",
        tone: "warning",
      },
      {
        id: "planner-scheduled",
        label: "Fluxo previsto",
        value: 1422,
        delta: "saldo positivo",
        helper: "Entradas menos compromissos do periodo.",
        tone: "positive",
      },
    ],
    scheduledItems: data.scheduledItems,
    recommendations: data.recommendations,
  };
}

export function getSettingsView(): SettingsView {
  const data = getFinanceRepository();

  return {
    workspace: data.workspace,
    groups: data.settings,
  };
}
