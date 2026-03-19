import type { CardSummary } from "@/domain/types";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import { formatCurrency, formatPercent, formatShortDate } from "@/lib/formatters";

type CardSummaryCardProps = {
  card: CardSummary;
};

const toneMap = {
  healthy: "positive" as const,
  attention: "warning" as const,
  critical: "critical" as const,
};

const barToneMap = {
  healthy: "accent" as const,
  attention: "warning" as const,
  critical: "danger" as const,
};

export function CardSummaryCard({ card }: CardSummaryCardProps) {
  return (
    <div className="surface-panel rounded-[24px] p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <span
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: card.color }}
            />
            <p className="text-sm font-medium text-[var(--text-primary)]">{card.name}</p>
          </div>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            {card.issuer} / {card.brand}
          </p>
        </div>
        <Badge tone={toneMap[card.health]}>{card.rewardsLabel}</Badge>
      </div>

      <p className="mt-4 font-display text-[2rem] text-[var(--text-primary)]">{formatCurrency(card.used)}</p>
      <p className="mt-1 text-sm text-[var(--text-muted)]">
        de {formatCurrency(card.limit)} / {formatPercent(card.utilization)} utilizado
      </p>

      <div className="mt-4">
        <ProgressBar value={card.utilization} tone={barToneMap[card.health]} />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">Disponivel</p>
          <p className="mt-1 text-sm text-[var(--text-primary)]">{formatCurrency(card.available)}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">Fecha em</p>
          <p className="mt-1 text-sm text-[var(--text-primary)]">{formatShortDate(card.closingDate)}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">Vence em</p>
          <p className="mt-1 text-sm text-[var(--text-primary)]">{formatShortDate(card.dueDate)}</p>
        </div>
      </div>
    </div>
  );
}
