import type { AccountSummary } from "@/domain/types";
import { getAccountKindLabel } from "@/domain/presenters";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/formatters";

type AccountSummaryCardProps = {
  account: AccountSummary;
};

export function AccountSummaryCard({ account }: AccountSummaryCardProps) {
  return (
    <div className="surface-panel rounded-[24px] p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-[var(--text-primary)]">{account.name}</p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">{account.institution}</p>
        </div>
        <Badge>{getAccountKindLabel(account.kind)}</Badge>
      </div>
      <p className="mt-4 font-display text-[2rem] text-[var(--text-primary)]">
        {formatCurrency(account.balance)}
      </p>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">
        Disponivel agora {formatCurrency(account.available)}
      </p>
      <p className="mt-3 text-sm leading-6 text-[var(--text-muted)]">{account.note}</p>
    </div>
  );
}
