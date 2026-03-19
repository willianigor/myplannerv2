import { RecommendationStack } from "@/components/finance/recommendation-stack";
import { MetricCard } from "@/components/finance/metric-card";
import { MilestoneList } from "@/components/finance/milestone-list";
import { SectionHeading } from "@/components/finance/section-heading";
import { GoalTargetCard } from "@/components/goals/goal-target-card";
import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { getGoalsView } from "@/server/services/finance.service";

export default function GoalsPage() {
  const data = getGoalsView();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Metas"
        title="Metas e acumulacao."
        description="Objetivos com progresso, aporte mensal e marcos intermediarios para sustentar consistencia ao longo do ciclo."
      />

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {data.summary.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Panel tone="soft" className="space-y-5">
          <SectionHeading
            eyebrow="Mapa de metas"
            title="Objetivos ativos."
            description="Metas financeiras priorizadas pela estrategia atual."
          />
          <div className="grid gap-4">
            {data.goals.map((goal) => (
              <GoalTargetCard key={goal.id} goal={goal} />
            ))}
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel tone="inset" className="space-y-5">
            <SectionHeading
              eyebrow="Marcos"
              title="Marcos da estrategia."
              description="Pontos de controle para validar ritmo e disciplina de aporte."
            />
            <MilestoneList items={data.milestones} />
          </Panel>

          <Panel className="space-y-5">
            <SectionHeading
              eyebrow="Recomendacoes"
              title="Refinos sugeridos."
              description="Ajustes de priorizacao para acelerar resultados sem pressionar caixa."
            />
            <RecommendationStack items={data.recommendations} />
          </Panel>
        </div>
      </section>
    </div>
  );
}
