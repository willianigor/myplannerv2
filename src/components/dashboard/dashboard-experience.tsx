"use client";

import Link from "next/link";

import { useFinanceWorkspace } from "@/components/finance/finance-workspace-provider";
import { MetricCard } from "@/components/finance/metric-card";
import { ScheduleList } from "@/components/finance/schedule-list";
import { SectionHeading } from "@/components/finance/section-heading";
import { TransactionList } from "@/components/finance/transaction-list";
import { TrendBars } from "@/components/finance/trend-bars";
import { BudgetEnvelopeCard } from "@/components/budgets/budget-envelope-card";
import { CardSummaryCard } from "@/components/cards/card-summary-card";
import { GoalTargetCard } from "@/components/goals/goal-target-card";
import { RecurringRemindersPanel } from "@/components/recurrences/recurring-reminders-panel";
import { buttonStyles } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { formatCurrency } from "@/lib/formatters";

export function DashboardExperience() {
  const {
    snapshot,
    dashboardSummary,
    recurringProjection,
    recurringReminders,
    markOccurrencePaid,
    ignoreOccurrence,
    transactions,
    scheduledItems,
  } = useFinanceWorkspace();

  return (
    <div className="space-y-8">
      <section className="grid gap-5 md:grid-cols-2 2xl:grid-cols-4">
        {dashboardSummary.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.12fr_0.88fr]">
        <Panel tone="strong" className="space-y-5">
          <SectionHeading
            eyebrow="Compromissos do ciclo"
            title="Acoes que pedem decisao neste mes."
            description="Aqui entram apenas ocorrencias abertas, vencidas ou com falha. Quando uma quitacao e confirmada, o lembrete sai desta lista e o saldo projetado sobe automaticamente."
            action={
              <Link href="/recurrences" className={buttonStyles({ variant: "soft", size: "sm" })}>
                Abrir compromissos
              </Link>
            }
          />
          <div className="grid gap-3 md:grid-cols-2">
            <div className="surface-soft rounded-[24px] px-4 py-4">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">
                Saldo real
              </p>
              <p className="mt-2 text-sm leading-6 text-[var(--text-primary)]">
                Considera somente o que ja foi liquidado e refletido nas contas.
              </p>
            </div>
            <div className="surface-soft rounded-[24px] px-4 py-4">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">
                Saldo projetado
              </p>
              <p className="mt-2 text-sm leading-6 text-[var(--text-primary)]">
                Ja desconta {formatCurrency(recurringProjection.openCommitmentsAmount)} em compromissos ainda abertos neste ciclo.
              </p>
            </div>
          </div>
          <RecurringRemindersPanel
            reminders={recurringReminders}
            onMarkPaid={markOccurrencePaid}
            onIgnore={ignoreOccurrence}
            limit={4}
          />
        </Panel>

        <Panel tone="inset" className="space-y-5">
          <SectionHeading
            eyebrow="Fluxo de caixa"
            title="Tendencia de caixa."
            description="Receitas, saidas e saldo mensal em uma leitura compacta para orientar ritmo e folga operacional."
          />
          <TrendBars points={snapshot.cashFlow} />
        </Panel>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Panel tone="soft" className="space-y-5">
          <SectionHeading
            eyebrow="Ajustes rapidos"
            title="Onde agir agora."
            description="Atalhos objetivos para editar caixa, entradas previstas, cartoes e dividas sem precisar procurar."
          />
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                href: "/accounts",
                title: "Ajustar caixa",
                description: "Editar saldo atual, caixa e contas.",
              },
              {
                href: "/transactions",
                title: "Nova entrada do mes",
                description: "Registrar receita prevista ou realizada.",
              },
              {
                href: "/cards",
                title: "Editar cartoes",
                description: "Alterar limite, uso e vencimento.",
              },
              {
                href: "/debts",
                title: "Atualizar dividas",
                description: "Revisar saldo, parcela e juros.",
              },
            ].map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="surface-panel rounded-[22px] px-4 py-4 transition hover:border-[var(--accent)]"
              >
                <p className="text-sm font-medium text-[var(--text-primary)]">{action.title}</p>
                <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">{action.description}</p>
              </Link>
            ))}
          </div>
        </Panel>

        <Panel tone="soft" className="space-y-5">
          <SectionHeading
            eyebrow="Orcamentos criticos"
            title="Envelopes mais sensiveis."
            description="As categorias que mais influenciam o fechamento do ciclo e a folga projetada."
            action={
              <Link href="/budgets" className={buttonStyles({ variant: "ghost", size: "sm" })}>
                Abrir orcamentos
              </Link>
            }
          />
          <div className="space-y-3">
            {snapshot.budgets.slice(0, 3).map((budget) => (
              <BudgetEnvelopeCard key={budget.id} budget={budget} />
            ))}
          </div>
        </Panel>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Panel className="space-y-5">
          <SectionHeading
            eyebrow="Cartoes e vencimentos"
            title="Capacidade de pagamento."
            description="Limite disponivel, fechamento e concentracao de gastos nas linhas de credito."
            action={
              <Link href="/cards" className={buttonStyles({ variant: "ghost", size: "sm" })}>
                Abrir cartoes
              </Link>
            }
          />
          <div className="grid gap-4">
            {snapshot.cards.slice(0, 2).map((card) => (
              <CardSummaryCard key={card.id} card={card} />
            ))}
          </div>
        </Panel>

        <Panel className="space-y-5">
          <SectionHeading
            eyebrow="Atividade"
            title="Lancamentos recentes."
            description="Entradas, saidas e conciliacoes recentes, incluindo pagamentos recorrentes consolidados."
            action={
              <Link href="/transactions" className={buttonStyles({ variant: "ghost", size: "sm" })}>
                Ver todos
              </Link>
            }
          />
          <TransactionList items={transactions.slice(0, 6)} />
        </Panel>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Panel tone="inset" className="space-y-5">
          <SectionHeading
            eyebrow="Agenda"
            title="Proximos eventos."
            action={
              <Link href="/planner" className={buttonStyles({ variant: "ghost", size: "sm" })}>
                Abrir agenda
              </Link>
            }
          />
          <ScheduleList items={scheduledItems.slice(0, 4)} />
        </Panel>

        <Panel className="space-y-5">
          <SectionHeading
            eyebrow="Meta principal"
            title="Proxima prioridade."
            action={
              <Link href="/goals" className={buttonStyles({ variant: "ghost", size: "sm" })}>
                Abrir metas
              </Link>
            }
          />
          <div className="space-y-3">
            {snapshot.goals.slice(0, 1).map((goal) => (
              <GoalTargetCard key={goal.id} goal={goal} />
            ))}
          </div>
        </Panel>
      </section>
    </div>
  );
}
