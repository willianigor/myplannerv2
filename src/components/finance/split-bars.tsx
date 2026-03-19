import type { ReportSlice } from "@/domain/types";
import { formatCompactCurrency, formatPercent } from "@/lib/formatters";
import { EmptyState } from "@/components/ui/empty-state";
import { clamp } from "@/lib/utils";

type SplitBarsProps = {
  items: ReportSlice[];
};

export function SplitBars({ items }: SplitBarsProps) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="Sem distribuicao para exibir."
        description="Quando houver leitura consolidada para este bloco, ela aparecera aqui com comparativos e composicao."
      />
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div
          key={item.id}
          className="surface-inset rounded-[24px] px-5 py-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">{item.label}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
                {formatPercent(item.share)} do bloco
              </p>
            </div>
            <div className="text-right text-sm">
              <p className="text-[var(--text-primary)]">{formatCompactCurrency(item.value)}</p>
              <p className="mt-1 text-[var(--text-muted)]">{item.change}</p>
            </div>
          </div>
          <div className="mt-4 h-2.5 rounded-full bg-[var(--surface-soft)]">
            <div
              className="h-full rounded-full"
              style={{
                width: `${clamp(item.share)}%`,
                background: `linear-gradient(90deg, ${item.color}, ${item.color}bb)`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
