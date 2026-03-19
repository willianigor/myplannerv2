import type { PayoffMilestone } from "@/domain/types";
import { formatCurrency, formatLongDate } from "@/lib/formatters";

type MilestoneListProps = {
  items: PayoffMilestone[];
};

export function MilestoneList({ items }: MilestoneListProps) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.id} className="surface-inset rounded-[24px] px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">{item.label}</p>
              <p className="mt-1 text-sm text-[var(--text-muted)]">{formatLongDate(item.targetDate)}</p>
            </div>
            <div className="rounded-full bg-[var(--surface-elevated)] px-3 py-1 text-sm text-[var(--text-primary)]">
              {formatCurrency(item.amount)}
            </div>
          </div>
          <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">{item.note}</p>
        </div>
      ))}
    </div>
  );
}
