import type { ReactNode } from "react";

import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppTopbar } from "@/components/layout/app-topbar";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="mx-auto grid min-h-screen w-full max-w-[1520px] gap-4 px-3 py-3 lg:grid-cols-[304px_minmax(0,1fr)] lg:gap-5 lg:px-5 lg:py-5">
      <div className="lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)]">
        <AppSidebar />
      </div>

      <main className="surface-panel grid-fade flex min-w-0 flex-col gap-5 rounded-[28px] p-3 sm:p-4 lg:rounded-[32px] lg:p-5">
        <AppTopbar />
        <div className="flex min-w-0 flex-col gap-5">{children}</div>
      </main>
    </div>
  );
}
