import type { CashFlowPoint } from "@/domain/types";
import { formatCompactCurrency, formatCurrency } from "@/lib/formatters";
import { percentOf } from "@/lib/utils";

type TrendBarsProps = {
  points: CashFlowPoint[];
};

export function TrendBars({ points }: TrendBarsProps) {
  const maxValue = Math.max(...points.flatMap((point) => [point.income, point.expense]));

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {points.map((point) => (
        <div key={point.month} className="surface-inset relative overflow-hidden rounded-[26px] px-4 py-4">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-[linear-gradient(180deg,var(--accent-soft),transparent)] opacity-70" />
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">{point.month}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
                saldo {formatCompactCurrency(point.balance)}
              </p>
            </div>
            <div className="rounded-full bg-[var(--surface-elevated)] px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
              Receita x saida
            </div>
          </div>

          <div className="mt-6 grid grid-cols-[1fr_1fr] gap-3">
            <div className="rounded-[22px] bg-[var(--surface-elevated)] px-4 py-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]">In</p>
              <div className="mt-5 flex h-32 items-end">
                <div className="w-full rounded-[16px] bg-[var(--surface-soft)] p-2">
                  <div
                    className="w-full rounded-[12px] bg-[linear-gradient(180deg,var(--accent),var(--accent-strong))]"
                    style={{ height: `${percentOf(point.income, maxValue)}%`, minHeight: "12px" }}
                  />
                </div>
              </div>
              <p className="mt-4 text-sm font-medium text-[var(--text-primary)]">
                {formatCurrency(point.income)}
              </p>
            </div>

            <div className="rounded-[22px] bg-[var(--surface-elevated)] px-4 py-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]">Out</p>
              <div className="mt-5 flex h-32 items-end">
                <div className="w-full rounded-[16px] bg-[var(--surface-soft)] p-2">
                  <div
                    className="w-full rounded-[12px] bg-[linear-gradient(180deg,var(--gold),var(--danger))]"
                    style={{ height: `${percentOf(point.expense, maxValue)}%`, minHeight: "12px" }}
                  />
                </div>
              </div>
              <p className="mt-4 text-sm font-medium text-[var(--text-primary)]">
                {formatCurrency(point.expense)}
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-[20px] bg-[var(--surface-elevated)] px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                Resultado do mes
              </p>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {formatCompactCurrency(point.balance)}
              </p>
            </div>
            <div className="mt-3 h-2 rounded-full bg-[var(--surface-soft)]">
              <div
                className="h-full rounded-full bg-[linear-gradient(90deg,var(--accent),var(--gold))]"
                style={{ width: `${percentOf(point.balance, maxValue)}%` }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
