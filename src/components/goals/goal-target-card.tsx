import type { GoalSummary } from "@/domain/types";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import { formatCurrency, formatPercent, formatShortDate } from "@/lib/formatters";
import { percentOf } from "@/lib/utils";

type GoalTargetCardProps = {
  goal: GoalSummary;
};

export function GoalTargetCard({ goal }: GoalTargetCardProps) {
  const ratio = percentOf(goal.current, goal.target);

  return (
    <div className="surface-panel rounded-[30px] p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[var(--text-primary)]">{goal.name}</p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">{goal.note}</p>
        </div>
        <Badge tone={goal.health === "healthy" ? "positive" : "warning"}>
          {formatPercent(ratio)}
        </Badge>
      </div>
      <div className="mt-5">
        <ProgressBar value={ratio} tone={goal.health === "healthy" ? "accent" : "warning"} />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Atual
          </p>
          <p className="mt-1 text-sm text-[var(--text-primary)]">{formatCurrency(goal.current)}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Alvo
          </p>
          <p className="mt-1 text-sm text-[var(--text-primary)]">{formatCurrency(goal.target)}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Prazo
          </p>
          <p className="mt-1 text-sm text-[var(--text-primary)]">
            {formatShortDate(goal.targetDate)}
          </p>
        </div>
      </div>
    </div>
  );
}
