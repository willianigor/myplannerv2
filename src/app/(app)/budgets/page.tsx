import { BudgetEnvelopeCard } from "@/components/budgets/budget-envelope-card";
import { MetricCard } from "@/components/finance/metric-card";
import { RecommendationStack } from "@/components/finance/recommendation-stack";
import { SectionHeading } from "@/components/finance/section-heading";
import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { getBudgetsView } from "@/server/services/finance.service";

export default function BudgetsPage() {
  const data = getBudgetsView();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Budgets"
        title="Orcamentos por envelope."
        description="Acompanhamento do consumo por categoria com leitura clara de risco, margem restante e pontos de replanejamento."
      />

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {data.summary.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Panel tone="soft" className="space-y-5">
          <SectionHeading
            eyebrow="Envelopes"
            title="Categorias prioritarias."
            description="Budgets vivos, com status e remanescente real para o restante do ciclo."
          />
          <div className="grid gap-4 lg:grid-cols-2">
            {data.budgets.map((budget) => (
              <BudgetEnvelopeCard key={budget.id} budget={budget} />
            ))}
          </div>
        </Panel>

        <Panel tone="inset" className="space-y-5">
          <SectionHeading
            eyebrow="Acompanhamento"
            title="Ajustes sugeridos."
            description="Sinais de replanejamento para proteger caixa e evitar estouro de categoria."
          />
          <RecommendationStack items={data.recommendations} />
        </Panel>
      </section>
    </div>
  );
}
