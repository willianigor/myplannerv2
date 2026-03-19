import type { DebtSummary } from "@/domain/types";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDecimal } from "@/lib/formatters";

type DebtSummaryCardProps = {
  debt: DebtSummary;
};

const toneMap = {
  stable: "positive" as const,
  attention: "warning" as const,
  critical: "critical" as const,
};

export function DebtSummaryCard({ debt }: DebtSummaryCardProps) {
  return (
    <div className="surface-panel rounded-[24px] p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-[var(--text-primary)]">{debt.name}</p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">{debt.lender}</p>
        </div>
        <Badge tone={toneMap[debt.health]}>{debt.payoffMonths} meses</Badge>
      </div>
      <p className="mt-4 font-display text-[2rem] text-[var(--text-primary)]">
        {formatCurrency(debt.balance)}
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
            Parcela
          </p>
          <p className="mt-1 text-sm text-[var(--text-primary)]">
            {formatCurrency(debt.monthlyPayment)}
          </p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
            Juros
          </p>
          <p className="mt-1 text-sm text-[var(--text-primary)]">
            {formatDecimal(debt.interestRate)}% a.m.
          </p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-6 text-[var(--text-muted)]">{debt.strategy}</p>
    </div>
  );
}
