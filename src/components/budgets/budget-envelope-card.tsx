import type { BudgetEnvelope } from "@/domain/types";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import { formatCurrency, formatPercent } from "@/lib/formatters";
import { percentOf } from "@/lib/utils";

type BudgetEnvelopeCardProps = {
  budget: BudgetEnvelope;
};

const toneMap = {
  "on-track": "positive" as const,
  attention: "warning" as const,
  over: "critical" as const,
};

const barToneMap = {
  "on-track": "accent" as const,
  attention: "warning" as const,
  over: "danger" as const,
};

export function BudgetEnvelopeCard({ budget }: BudgetEnvelopeCardProps) {
  const ratio = percentOf(budget.spent, budget.limit);

  return (
    <div className="surface-panel rounded-[30px] p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[var(--text-primary)]">{budget.name}</p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">{budget.note}</p>
        </div>
        <Badge tone={toneMap[budget.health]}>{formatPercent(ratio)}</Badge>
      </div>

      <div className="mt-5">
        <ProgressBar value={ratio} tone={barToneMap[budget.health]} />
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Consumido
          </p>
          <p className="mt-1 text-sm text-[var(--text-primary)]">{formatCurrency(budget.spent)}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Limite
          </p>
          <p className="mt-1 text-sm text-[var(--text-primary)]">{formatCurrency(budget.limit)}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Restante
          </p>
          <p className="mt-1 text-sm text-[var(--text-primary)]">
            {formatCurrency(budget.remaining)}
          </p>
        </div>
      </div>
    </div>
  );
}
