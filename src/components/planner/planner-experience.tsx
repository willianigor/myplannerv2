"use client";

import Link from "next/link";

import { useFinanceWorkspace } from "@/components/finance/finance-workspace-provider";
import { MetricCard } from "@/components/finance/metric-card";
import { RecommendationStack } from "@/components/finance/recommendation-stack";
import { ScheduleList } from "@/components/finance/schedule-list";
import { SectionHeading } from "@/components/finance/section-heading";
import { RecurringRemindersPanel } from "@/components/recurrences/recurring-reminders-panel";
import { buttonStyles } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";

export function PlannerExperience() {
  const {
    plannerSummary,
    scheduledItems,
    snapshot,
    recurringReminders,
    markOccurrencePaid,
    ignoreOccurrence,
  } = useFinanceWorkspace();

  return (
    <div className="space-y-8">
      <section className="grid gap-5 md:grid-cols-2">
        {plannerSummary.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Panel tone="soft" className="space-y-5">
          <SectionHeading
            eyebrow="Linha do tempo"
            title="Proximos eventos."
            description="Agenda consolidada com compromissos recorrentes, vencimentos e entradas previstas."
          />
          <ScheduleList items={scheduledItems} />
        </Panel>

        <div className="space-y-6">
          <Panel tone="inset" className="space-y-5">
            <SectionHeading
              eyebrow="Acoes rapidas"
              title="Pendencias recorrentes."
              description="Atalhos para liquidar o que ainda exige decisao no ciclo atual."
              action={
                <Link href="/recurrences" className={buttonStyles({ variant: "ghost", size: "sm" })}>
                  Abrir compromissos
                </Link>
              }
            />
            <RecurringRemindersPanel
              reminders={recurringReminders}
              onMarkPaid={markOccurrencePaid}
              onIgnore={ignoreOccurrence}
              limit={3}
            />
          </Panel>

          <Panel className="space-y-5">
            <SectionHeading
              eyebrow="Sinais"
              title="Leituras de curto prazo."
              description="Alertas e oportunidades antes do fechamento do periodo."
            />
            <RecommendationStack items={snapshot.recommendations} />
          </Panel>
        </div>
      </section>
    </div>
  );
}
