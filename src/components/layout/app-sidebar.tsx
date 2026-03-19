"use client";

import type { ComponentType, SVGProps } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { appNavigation, type NavIconName } from "@/config/navigation";
import { useFinanceWorkspace } from "@/components/finance/finance-workspace-provider";
import {
  AccountsIcon,
  BrandMark,
  BudgetsIcon,
  CardsIcon,
  DashboardIcon,
  DebtsIcon,
  GoalsIcon,
  PlannerIcon,
  RecurrencesIcon,
  ReportsIcon,
  SettingsIcon,
  TransactionsIcon,
} from "@/components/icons/app-icons";
import { cn } from "@/lib/utils";

const iconMap: Record<NavIconName, ComponentType<SVGProps<SVGSVGElement>>> = {
  dashboard: DashboardIcon,
  transactions: TransactionsIcon,
  recurrences: RecurrencesIcon,
  accounts: AccountsIcon,
  budgets: BudgetsIcon,
  cards: CardsIcon,
  goals: GoalsIcon,
  debts: DebtsIcon,
  planner: PlannerIcon,
  reports: ReportsIcon,
  settings: SettingsIcon,
};

export function AppSidebar() {
  const pathname = usePathname();
  const { recurringProjection } = useFinanceWorkspace();

  return (
    <aside className="surface-panel flex h-full flex-col rounded-[28px] p-3 sm:p-4 lg:rounded-[32px] lg:p-4">
      <div className="surface-strong premium-outline rounded-[24px] px-4 py-4 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-[18px] bg-white/12 text-white backdrop-blur">
            <BrandMark className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-[28px] leading-none">Atto</p>
            <p className="mt-1 text-xs uppercase tracking-[0.24em] text-white/62">
              Sistema financeiro pessoal
            </p>
          </div>
        </div>

        <p className="mt-4 max-w-xs text-sm leading-6 text-white/72">
          Controle financeiro pessoal com leitura clara, fluxo operacional e menos ruido visual.
        </p>
      </div>

      <nav className="mt-4 flex flex-1 flex-col gap-4 overflow-y-auto pr-1">
        {appNavigation.map((group) => (
          <div key={group.id}>
            <p className="px-2 text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
              {group.label}
            </p>
            <div className="mt-2 flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
              {group.items.map((item) => {
                const Icon = iconMap[item.icon];
                const active = pathname === item.href;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group min-w-[240px] rounded-[20px] px-4 py-3 transition duration-200 lg:min-w-0",
                      active
                        ? "bg-[var(--accent)] text-white shadow-[0_16px_28px_rgba(30,71,100,0.18)]"
                        : "surface-soft hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)]",
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={cn(
                          "mt-0.5 flex h-10 w-10 items-center justify-center rounded-[16px] border",
                          active
                            ? "border-white/20 bg-white/10"
                            : "border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-primary)]",
                        )}
                      >
                        <Icon className="h-[18px] w-[18px]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium tracking-[0.01em]">{item.label}</p>
                        <p
                          className={cn(
                            "mt-1 text-xs leading-5 line-clamp-2",
                            active ? "text-white/72" : "text-[var(--text-muted)]",
                          )}
                        >
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="surface-soft rounded-[22px] p-4">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[var(--text-muted)]">
          Visao rapida
        </p>
        <div className="mt-3 grid gap-3">
          <div className="rounded-[16px] bg-[var(--surface-elevated)] px-4 py-3">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
              Saldo projetado
            </p>
            <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">
              {new Intl.NumberFormat("pt-BR", {
                style: "currency",
                currency: "BRL",
                maximumFractionDigits: 0,
              }).format(recurringProjection.projectedBalance)}
            </p>
          </div>
          <div className="rounded-[16px] bg-[var(--surface-elevated)] px-4 py-3">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
              Pendencias do ciclo
            </p>
            <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">
              {recurringProjection.pendingReminderCount} em aberto
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
