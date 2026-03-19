import type { SummaryMetric } from "@/domain/types";
import { Badge } from "@/components/ui/badge";
import { Panel } from "@/components/ui/panel";
import { formatCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";

const toneMap = {
  neutral: "text-[var(--text-primary)]",
  positive: "text-[var(--accent)]",
  warning: "text-[var(--gold-strong)]",
  critical: "text-[var(--danger)]",
};

type MetricCardProps = {
  metric: SummaryMetric;
};

export function MetricCard({ metric }: MetricCardProps) {
  const tone = metric.tone ?? "neutral";

  return (
    <Panel className="relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-20 bg-[linear-gradient(180deg,var(--accent-soft),transparent)] opacity-70" />
      <div className="relative flex h-full flex-col justify-between gap-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--text-muted)]">
              {metric.label}
            </p>
            <p className={cn("mt-4 break-words font-display text-[2.2rem] leading-[0.92] sm:text-[3.35rem]", toneMap[tone])}>
              {metric.displayValue ?? formatCurrency(metric.value)}
            </p>
          </div>
          <Badge tone={tone} className="sm:max-w-[160px]">
            {metric.delta}
          </Badge>
        </div>
        <div>
          <div className="h-px w-full bg-[linear-gradient(90deg,var(--border-strong),transparent)]" />
          <p className="mt-3 text-sm leading-6 text-[var(--text-muted)]">{metric.helper}</p>
        </div>
      </div>
    </Panel>
  );
}
