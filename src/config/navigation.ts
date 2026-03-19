export type NavIconName =
  | "dashboard"
  | "transactions"
  | "recurrences"
  | "accounts"
  | "budgets"
  | "cards"
  | "goals"
  | "debts"
  | "planner"
  | "reports"
  | "settings";

export type NavigationItem = {
  href: string;
  label: string;
  description: string;
  icon: NavIconName;
};

export type NavigationGroup = {
  id: string;
  label: string;
  items: NavigationItem[];
};

export const appNavigation: NavigationGroup[] = [
  {
    id: "core",
    label: "Operacao",
    items: [
      {
        href: "/dashboard",
        label: "Dashboard",
        description: "Visao executiva do caixa, budget e prioridades.",
        icon: "dashboard",
      },
      {
        href: "/transactions",
        label: "Lancamentos",
        description: "Registro, filtro e conciliacao de movimentacoes.",
        icon: "transactions",
      },
      {
        href: "/recurrences",
        label: "Compromissos",
        description: "Contas fixas, assinaturas e ciclos recorrentes.",
        icon: "recurrences",
      },
      {
        href: "/budgets",
        label: "Orcamentos",
        description: "Envelopes, alertas e replanejamento por categoria.",
        icon: "budgets",
      },
      {
        href: "/cards",
        label: "Cartoes",
        description: "Utilizacao, fechamento e concentracao de gastos.",
        icon: "cards",
      },
      {
        href: "/goals",
        label: "Metas",
        description: "Objetivos, aportes e ritmo de acumulacao.",
        icon: "goals",
      },
      {
        href: "/debts",
        label: "Dividas",
        description: "Desalavancagem, parcelas e custo de capital.",
        icon: "debts",
      },
      {
        href: "/reports",
        label: "Relatorios",
        description: "Leituras analiticas, mix e desempenho do ciclo.",
        icon: "reports",
      },
    ],
  },
  {
    id: "foundation",
    label: "Base",
    items: [
      {
        href: "/accounts",
        label: "Contas",
        description: "Saldos, reservas e composicao patrimonial.",
        icon: "accounts",
      },
      {
        href: "/planner",
        label: "Agenda",
        description: "Compromissos futuros e agenda financeira.",
        icon: "planner",
      },
      {
        href: "/settings",
        label: "Configuracoes",
        description: "Preferencias, alertas e governanca do workspace.",
        icon: "settings",
      },
    ],
  },
];
