import type { TransactionRecord } from "@/domain/types";
import {
  getRecurringTransactionLabel,
  getTransactionKindLabel,
  getTransactionSourceLabel,
  getTransactionStatusLabel,
  transactionKindToneMap,
} from "@/domain/presenters";
import { Badge } from "@/components/ui/badge";
import { DataTable, DataTableHeader, DataTableRow } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { formatCurrency, formatShortDate } from "@/lib/formatters";

type TransactionListProps = {
  items: TransactionRecord[];
};

function getRecurringTransactionHelper(transaction: TransactionRecord) {
  if (!transaction.recurring || !transaction.recurringOccurrenceId) {
    return null;
  }

  if (transaction.status === "planned") {
    return "Previsao do ciclo vinculada ao compromisso base. Ainda nao impacta o saldo real.";
  }

  return "Quitacao consolidada a partir de um compromisso recorrente. Ja impacta o saldo real.";
}

export function TransactionList({ items }: TransactionListProps) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="Nenhum lancamento encontrado."
        description="Ajuste os filtros ou registre uma nova movimentacao para voltar a preencher esta visao operacional."
      />
    );
  }

  return (
    <>
      <div className="space-y-3 lg:hidden">
        {items.map((item) => {
          const recurringLabel = getRecurringTransactionLabel(item);
          const recurringHelper = getRecurringTransactionHelper(item);

          return (
            <div key={item.id} className="surface-soft rounded-[24px] px-5 py-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium text-[var(--text-primary)]">{item.description}</p>
                  <Badge tone={transactionKindToneMap[item.kind]}>{getTransactionKindLabel(item.kind)}</Badge>
                  <Badge>{getTransactionStatusLabel(item.status)}</Badge>
                  {recurringLabel ? <Badge>{recurringLabel}</Badge> : null}
                </div>
                <p className="mt-3 text-sm text-[var(--text-muted)]">
                  {item.merchant} / {item.category} / {getTransactionSourceLabel(item)}
                </p>
                {recurringHelper ? (
                  <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">{recurringHelper}</p>
                ) : null}
              </div>

              <div className="mt-4 flex items-end justify-between gap-3 rounded-[18px] bg-[var(--surface-elevated)] px-4 py-3 text-sm">
                <p className="text-[var(--text-muted)]">{formatShortDate(item.date)}</p>
                <p
                  className={
                    item.kind === "income" ? "font-medium text-[var(--accent)]" : "text-[var(--text-primary)]"
                  }
                >
                  {item.kind === "income" ? "+" : item.kind === "transfer" ? "<-> " : "- "}
                  {formatCurrency(item.amount)}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <DataTable className="hidden lg:block">
        <DataTableHeader
          className="grid-cols-[minmax(0,1.7fr)_0.9fr_0.9fr_0.8fr_0.8fr]"
          columns={["Lancamento", "Origem", "Status", "Data", "Valor"]}
        />
        {items.map((item) => {
          const recurringLabel = getRecurringTransactionLabel(item);
          const recurringHelper = getRecurringTransactionHelper(item);

          return (
            <DataTableRow
              key={item.id}
              className="grid-cols-[minmax(0,1.7fr)_0.9fr_0.9fr_0.8fr_0.8fr] hover:bg-[var(--surface-soft)]"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium text-[var(--text-primary)]">{item.description}</p>
                  <Badge tone={transactionKindToneMap[item.kind]}>{getTransactionKindLabel(item.kind)}</Badge>
                  {recurringLabel ? <Badge>{recurringLabel}</Badge> : null}
                </div>
                <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
                  {item.merchant} / {item.category}
                </p>
                {recurringHelper ? (
                  <p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">{recurringHelper}</p>
                ) : null}
              </div>
              <div className="text-sm text-[var(--text-primary)]">{getTransactionSourceLabel(item)}</div>
              <div>
                <Badge>{getTransactionStatusLabel(item.status)}</Badge>
              </div>
              <div className="text-sm text-[var(--text-muted)]">{formatShortDate(item.date)}</div>
              <div
                className={
                  item.kind === "income"
                    ? "text-right text-sm font-medium text-[var(--accent)]"
                    : "text-right text-sm text-[var(--text-primary)]"
                }
              >
                {item.kind === "income" ? "+" : item.kind === "transfer" ? "<-> " : "- "}
                {formatCurrency(item.amount)}
              </div>
            </DataTableRow>
          );
        })}
      </DataTable>
    </>
  );
}
