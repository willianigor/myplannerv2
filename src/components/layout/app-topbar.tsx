"use client";

import Link from "next/link";

import { useFinanceWorkspace } from "@/components/finance/finance-workspace-provider";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { buttonStyles } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function AppTopbar() {
  const { snapshot, recurringProjection } = useFinanceWorkspace();

  return (
    <div className="surface-soft rounded-[22px] px-4 py-4 sm:px-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{snapshot.workspace.cycleLabel}</Badge>
          <Badge tone={recurringProjection.pendingReminderCount > 0 ? "warning" : "positive"}>
            {recurringProjection.pendingReminderCount} pendencia(s) do ciclo
          </Badge>
        </div>
        <div className="flex flex-wrap items-center gap-2 xl:justify-end">
          <ThemeToggle />
          <Link href="/recurrences" className={buttonStyles({ variant: "secondary", size: "sm" })}>
            Abrir compromissos
          </Link>
          <Link href="/transactions" className={buttonStyles({ size: "sm" })}>
            Nova entrada ou saida
          </Link>
        </div>
      </div>

      <div className="mt-4 grid gap-3 xl:grid-cols-[minmax(0,1fr)_280px] xl:items-end">
        <div>
          <p className="text-sm text-[var(--text-secondary)]">{snapshot.workspace.tagline}</p>
          <p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">
            Atualizado em {snapshot.workspace.updatedAt}. Para ajustar caixa, receitas previstas, cartoes e dividas, use os atalhos das paginas dedicadas.
          </p>
        </div>

        <div className="rounded-[18px] bg-[var(--surface-elevated)] px-4 py-3">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Saldo projetado
          </p>
          <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">
            {new Intl.NumberFormat("pt-BR", {
              style: "currency",
              currency: "BRL",
              maximumFractionDigits: 2,
            }).format(recurringProjection.projectedBalance)}
          </p>
          <p className="mt-2 text-xs leading-5 text-[var(--text-muted)]">
            Saldo real menos compromissos ainda abertos no ciclo atual.
          </p>
        </div>
      </div>
    </div>
  );
}
