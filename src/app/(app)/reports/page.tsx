import { MetricCard } from "@/components/finance/metric-card";
import { SectionHeading } from "@/components/finance/section-heading";
import { SplitBars } from "@/components/finance/split-bars";
import { TrendBars } from "@/components/finance/trend-bars";
import { MerchantHighlights } from "@/components/reports/merchant-highlights";
import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { getReportsView } from "@/server/services/finance.service";

export default function ReportsPage() {
  const data = getReportsView();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Relatorios"
        title="Relatorios e leitura analitica."
        description="Camada analitica do planner para acompanhar tendencia, mix de gastos, concentracao de merchants e distribuicao do patrimonio."
      />

      <section className="grid gap-5 md:grid-cols-2 2xl:grid-cols-4">
        {data.summary.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Panel tone="soft" className="space-y-5">
          <SectionHeading
            eyebrow="Tendencia"
            title="Historico recente de caixa."
            description="Visao curta do comportamento mensal de entradas e saidas."
          />
          <TrendBars points={data.cashFlow} />
        </Panel>

        <Panel tone="inset" className="space-y-5">
          <SectionHeading
            eyebrow="Estabelecimentos"
            title="Maiores concentracoes."
            description="Fornecedores e pontos de gasto com maior peso no ciclo."
          />
          <MerchantHighlights items={data.merchantHighlights} />
        </Panel>
      </section>

      <section className="grid gap-6 xl:grid-cols-3">
        <Panel tone="soft" className="space-y-5">
          <SectionHeading eyebrow="Mix por categoria" title="Despesas por categoria." />
          <SplitBars items={data.spendByCategory} />
        </Panel>

        <Panel tone="inset" className="space-y-5">
          <SectionHeading eyebrow="Mix patrimonial" title="Distribuicao patrimonial." />
          <SplitBars items={data.allocation} />
        </Panel>

        <Panel className="space-y-5">
          <SectionHeading eyebrow="Mix recorrente" title="Compromissos recorrentes." />
          <SplitBars items={data.recurringShare} />
        </Panel>
      </section>
    </div>
  );
}
