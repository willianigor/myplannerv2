import Link from "next/link";

import { TransactionsWorkspaceExperience } from "@/components/transactions/transactions-workspace-experience";
import { buttonStyles } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";

export default function TransactionsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Operacao"
        title="Entradas, saidas e previsoes."
        description="Use esta tela para registrar dinheiro que entrou, vai entrar no mes, ou qualquer saida prevista ou realizada. O status planejado controla o que ainda nao caiu no caixa."
        actions={
          <>
            <Link href="/recurrences" className={buttonStyles({ variant: "secondary" })}>
              Revisar compromissos
            </Link>
            <Link href="/reports" className={buttonStyles()}>
              Ver impacto
            </Link>
          </>
        }
      />

      <TransactionsWorkspaceExperience />
    </div>
  );
}
