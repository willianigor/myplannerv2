import type { ScheduledItem } from "@/domain/types";
import {
  getScheduledItemStatusLabel,
  scheduledItemToneMap,
} from "@/domain/presenters";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { formatCurrency, formatShortDate } from "@/lib/formatters";

type ScheduleListProps = {
  items: ScheduledItem[];
};

export function ScheduleList({ items }: ScheduleListProps) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="Nenhum compromisso programado."
        description="Quando houver vencimentos, previsoes ou entradas futuras, eles aparecerao nesta agenda."
      />
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.id} className="surface-soft rounded-[24px] px-5 py-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[16px] bg-[var(--surface-elevated)] text-[var(--text-muted)]">
                {formatShortDate(item.date).slice(0, 2)}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium text-[var(--text-primary)]">{item.title}</p>
                  <Badge tone={scheduledItemToneMap[item.status]}>
                    {getScheduledItemStatusLabel(item.status)}
                  </Badge>
                </div>
                <p className="mt-2 text-sm text-[var(--text-muted)]">
                  {item.source} / {formatShortDate(item.date)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-[16px] bg-[var(--surface-elevated)] text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                R$
              </div>
              <p className="text-sm font-medium text-[var(--text-primary)] sm:text-right">
                {formatCurrency(item.amount)}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
