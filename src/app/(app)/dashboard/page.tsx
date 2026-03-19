import Link from "next/link";

import { DashboardExperience } from "@/components/dashboard/dashboard-experience";
import { buttonStyles } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { getFinanceRepository } from "@/server/repositories/finance.repository";

export default function DashboardPage() {
  const data = getFinanceRepository();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Visao executiva"
        title={`A mesa de controle de ${data.workspace.ownerName}.`}
        description="Visao premium do ciclo atual com saldo real, compromissos recorrentes, folga projetada e prioridades operacionais organizadas numa leitura unica."
        actions={
          <>
            <Link href="/recurrences" className={buttonStyles({ variant: "secondary" })}>
              Abrir compromissos
            </Link>
            <Link href="/transactions" className={buttonStyles()}>
              Ir para lancamentos
            </Link>
          </>
        }
      />

      <DashboardExperience />
    </div>
  );
}
