import type { ReportsView } from "@/domain/types";
import { DataTable, DataTableHeader, DataTableRow } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { formatCurrency } from "@/lib/formatters";

type MerchantHighlightsProps = {
  items: ReportsView["merchantHighlights"];
};

export function MerchantHighlights({ items }: MerchantHighlightsProps) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="Sem merchants destacados."
        description="A consolidacao de merchants aparecera aqui quando houver volume suficiente para leitura analitica."
      />
    );
  }

  return (
    <DataTable>
      <DataTableHeader
        className="grid-cols-[minmax(0,1fr)_0.6fr_0.7fr]"
        columns={["Estabelecimento", "Participacao", "Valor"]}
      />
      {items.map((item) => (
        <DataTableRow
          key={item.id}
          className="grid-cols-[minmax(0,1fr)_0.6fr_0.7fr] hover:bg-[var(--surface-soft)]"
        >
          <div className="min-w-0 text-sm font-medium text-[var(--text-primary)]">{item.merchant}</div>
          <div className="text-sm text-[var(--text-muted)]">{item.share}</div>
          <div className="text-right text-sm text-[var(--text-primary)]">{formatCurrency(item.amount)}</div>
        </DataTableRow>
      ))}
    </DataTable>
  );
}
