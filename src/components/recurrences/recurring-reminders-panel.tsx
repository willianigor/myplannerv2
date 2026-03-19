import Link from "next/link";

import type { DashboardReminder } from "@/domain/types";
import {
  getRecurringCommitmentKindLabel,
  getRecurringFrequencyLabel,
  getRecurringOccurrenceStatusLabel,
  getRecurringPaymentModeLabel,
  recurringOccurrenceToneMap,
  recurringPaymentModeToneMap,
} from "@/domain/presenters";
import { Badge } from "@/components/ui/badge";
import { Button, buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { formatCurrency, formatShortDate } from "@/lib/formatters";

type RecurringRemindersPanelProps = {
  reminders: DashboardReminder[];
  onMarkPaid: (occurrenceId: string) => void;
  onIgnore: (occurrenceId: string) => void;
  limit?: number;
};

function isPriorityReminder(reminder: DashboardReminder) {
  return (
    reminder.displayStatus === "failed" ||
    reminder.displayStatus === "overdue" ||
    reminder.displayStatus === "due-today"
  );
}

function getReminderActionLabel(reminder: DashboardReminder) {
  return reminder.paymentMode === "automatic" ? "Confirmar liquidacao" : "Registrar quitacao";
}

export function RecurringRemindersPanel({
  reminders,
  onMarkPaid,
  onIgnore,
  limit,
}: RecurringRemindersPanelProps) {
  const orderedReminders = [
    ...reminders.filter(isPriorityReminder),
    ...reminders.filter((reminder) => !isPriorityReminder(reminder)),
  ];
  const visibleReminders = typeof limit === "number" ? orderedReminders.slice(0, limit) : orderedReminders;
  const priorityReminders = visibleReminders.filter(isPriorityReminder);
  const watchReminders = visibleReminders.filter((reminder) => !isPriorityReminder(reminder));
  const projectedAmount = visibleReminders
    .filter((reminder) => reminder.affectsProjectedBalance)
    .reduce((total, reminder) => total + reminder.amount, 0);
  const futureWindowCount = visibleReminders.filter((reminder) => !reminder.affectsProjectedBalance).length;

  if (visibleReminders.length === 0) {
    return (
      <EmptyState
        title="Tudo em dia nos compromissos."
        description="Quando surgir uma ocorrencia manual aberta, uma falha automatica ou uma renovacao relevante, ela aparecera aqui."
        action={
          <Link href="/recurrences" className={buttonStyles({ variant: "secondary" })}>
            Abrir compromissos
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <div className="surface-soft rounded-[24px] px-4 py-4">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">
            Acao imediata
          </p>
          <p className="mt-2 text-lg font-medium text-[var(--text-primary)]">
            {priorityReminders.length} ciclo(s) critico(s)
          </p>
          <p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">
            Itens vencidos, para hoje ou com falha automatica.
          </p>
        </div>
        <div className="surface-soft rounded-[24px] px-4 py-4">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">
            Ja no saldo projetado
          </p>
          <p className="mt-2 text-lg font-medium text-[var(--text-primary)]">
            {formatCurrency(projectedAmount)}
          </p>
          <p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">
            Valor que ja pressiona o saldo projetado do ciclo atual.
          </p>
        </div>
      </div>

      {[
        {
          id: "priority",
          title: "Acao imediata",
          description: "Ocorrencias que pedem decisao agora para evitar ruido no fechamento do ciclo.",
          items: priorityReminders,
        },
        {
          id: "watch",
          title: "Em acompanhamento",
          description:
            futureWindowCount > 0
              ? `${futureWindowCount} renovacao(oes) futura(s) ja entrou(aram) na janela de atencao, mas ainda nao afetam o saldo projetado deste mes.`
              : "Ciclos ainda em aberto que seguem sob monitoramento operacional.",
          items: watchReminders,
        },
      ].map((group) =>
        group.items.length > 0 ? (
          <div key={group.id} className="space-y-3">
            <div className="px-1">
              <p className="text-[11px] uppercase tracking-[0.28em] text-[var(--text-muted)]">
                {group.title}
              </p>
              <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">{group.description}</p>
            </div>

            {group.items.map((reminder) => (
              <div key={reminder.id} className="surface-soft rounded-[26px] px-5 py-4">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium text-[var(--text-primary)]">{reminder.title}</p>
                      <Badge tone={recurringOccurrenceToneMap[reminder.displayStatus]}>
                        {getRecurringOccurrenceStatusLabel(reminder.displayStatus)}
                      </Badge>
                      <Badge tone={recurringPaymentModeToneMap[reminder.paymentMode]}>
                        {getRecurringPaymentModeLabel(reminder.paymentMode)}
                      </Badge>
                      <Badge>{getRecurringFrequencyLabel(reminder.frequency)}</Badge>
                      <Badge tone={reminder.affectsProjectedBalance ? "warning" : "neutral"}>
                        {reminder.affectsProjectedBalance ? "No saldo projetado" : "Proximo ciclo"}
                      </Badge>
                    </div>

                    <p className="mt-3 text-sm leading-6 text-[var(--text-muted)]">{reminder.helper}</p>

                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
                      <span>{formatShortDate(reminder.dueDate)}</span>
                      <span className="h-1 w-1 rounded-full bg-[var(--text-subtle)]" />
                      <span>{getRecurringCommitmentKindLabel(reminder.kind)}</span>
                      <span className="h-1 w-1 rounded-full bg-[var(--text-subtle)]" />
                      <span>{reminder.category}</span>
                      <span className="h-1 w-1 rounded-full bg-[var(--text-subtle)]" />
                      <span>{reminder.accountLabel}</span>
                    </div>
                  </div>

                  <div className="flex min-w-[220px] flex-col items-stretch gap-3 xl:items-end">
                    <div className="rounded-[20px] bg-[var(--surface-elevated)] px-4 py-3 text-right">
                      <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">
                        Valor do ciclo
                      </p>
                      <p className="mt-2 font-display text-3xl text-[var(--text-primary)]">
                        {formatCurrency(reminder.amount)}
                      </p>
                    </div>

                    <div className="flex flex-wrap justify-end gap-2">
                      <Link href="/recurrences" className={buttonStyles({ variant: "secondary", size: "sm" })}>
                        Abrir gestao
                      </Link>
                      {reminder.canIgnore ? (
                        <Button size="sm" variant="ghost" onClick={() => onIgnore(reminder.occurrenceId)}>
                          Ignorar neste ciclo
                        </Button>
                      ) : null}
                      {reminder.canMarkPaid ? (
                        <Button size="sm" onClick={() => onMarkPaid(reminder.occurrenceId)}>
                          {getReminderActionLabel(reminder)}
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : null,
      )}
    </div>
  );
}
