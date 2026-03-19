import type { ReactNode } from "react";

import { FinanceWorkspaceProvider } from "@/components/finance/finance-workspace-provider";
import { AppShell } from "@/components/layout/app-shell";
import { getFinanceRepository } from "@/server/repositories/finance.repository";

export default function AppLayout({ children }: { children: ReactNode }) {
  const initialData = getFinanceRepository();

  return (
    <FinanceWorkspaceProvider initialData={initialData}>
      <AppShell>{children}</AppShell>
    </FinanceWorkspaceProvider>
  );
}
