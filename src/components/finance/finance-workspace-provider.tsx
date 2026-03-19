"use client";

import type { ReactNode } from "react";
import { createContext, useContext, useEffect, useState } from "react";

import {
  buildRecurringWorkspace,
  getRecentSettledOccurrences,
  getRecurringCommitmentDisplayStatus,
  getUpcomingOccurrences,
  mergeScheduledItems,
} from "@/domain/recurring-engine";
import type {
  AccountSummary,
  CardSummary,
  DebtSummary,
  FinanceRepositorySnapshot,
  RecurringCommitment,
  RecurringOccurrence,
  RecurringOccurrenceRecord,
  SummaryMetric,
  TransactionRecord,
} from "@/domain/types";
import { addDays, compareIsoDates, getMonthKey, getMonthStart } from "@/lib/date";

type FinanceWorkspaceContextValue = {
  currentDate: string;
  snapshot: FinanceRepositorySnapshot;
  transactions: TransactionRecord[];
  scheduledItems: FinanceRepositorySnapshot["scheduledItems"];
  recurringCommitments: RecurringCommitment[];
  recurringOccurrences: RecurringOccurrence[];
  recurringOccurrenceRecords: RecurringOccurrenceRecord[];
  recurringReminders: ReturnType<typeof buildRecurringWorkspace>["recurringReminders"];
  recurringProjection: ReturnType<typeof buildRecurringWorkspace>["recurringProjection"];
  dashboardSummary: SummaryMetric[];
  transactionSummary: SummaryMetric[];
  plannerSummary: SummaryMetric[];
  recurrencesSummary: SummaryMetric[];
  createTransaction: (transaction: TransactionRecord) => void;
  saveAccount: (account: AccountSummary) => void;
  saveCard: (card: CardSummary) => void;
  deleteCard: (cardId: string) => void;
  saveDebt: (debt: DebtSummary) => void;
  saveRecurringCommitment: (commitment: RecurringCommitment) => void;
  pauseRecurringCommitment: (commitmentId: string) => void;
  resumeRecurringCommitment: (commitmentId: string) => void;
  closeRecurringCommitment: (commitmentId: string) => void;
  deleteRecurringCommitment: (commitmentId: string) => void;
  markOccurrencePaid: (occurrenceId: string) => void;
  ignoreOccurrence: (occurrenceId: string) => void;
  getCommitmentOccurrences: (commitmentId: string) => {
    upcoming: RecurringOccurrence[];
    settled: RecurringOccurrence[];
    status: RecurringCommitment["status"];
  };
};

const FinanceWorkspaceContext = createContext<FinanceWorkspaceContextValue | null>(null);

function buildStorageKey(workspaceName: string) {
  return `atto-workspace:${workspaceName}:premium-recurring-v1`;
}

function createId(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}`;
}

function shouldResetOpenRecurringState(
  previousCommitment: RecurringCommitment,
  nextCommitment: RecurringCommitment,
) {
  return (
    previousCommitment.amount !== nextCommitment.amount ||
    previousCommitment.accountId !== nextCommitment.accountId ||
    previousCommitment.cardId !== nextCommitment.cardId ||
    previousCommitment.paymentMode !== nextCommitment.paymentMode ||
    previousCommitment.frequency !== nextCommitment.frequency ||
    previousCommitment.intervalMonths !== nextCommitment.intervalMonths ||
    previousCommitment.startDate !== nextCommitment.startDate ||
    previousCommitment.dueDay !== nextCommitment.dueDay ||
    previousCommitment.endType !== nextCommitment.endType ||
    previousCommitment.endDate !== nextCommitment.endDate ||
    previousCommitment.maxOccurrences !== nextCommitment.maxOccurrences ||
    previousCommitment.reminderDaysBefore !== nextCommitment.reminderDaysBefore ||
    previousCommitment.status !== nextCommitment.status
  );
}

function isOpenOccurrenceRecord(record: RecurringOccurrenceRecord) {
  return record.status === "pending" || record.status === "failed" || record.status === "ignored";
}

function findExistingTransactionForOccurrence(
  transactions: TransactionRecord[],
  occurrence: RecurringOccurrence,
  commitment: RecurringCommitment,
) {
  return (
    (occurrence.relatedTransactionId
      ? transactions.find((transaction) => transaction.id === occurrence.relatedTransactionId)
      : undefined) ??
    transactions.find((transaction) => transaction.recurringOccurrenceId === occurrence.id) ??
    transactions.find(
      (transaction) =>
        transaction.recurringCommitmentId === commitment.id &&
        transaction.status !== "cleared" &&
        getMonthKey(transaction.date) === occurrence.referencePeriod,
    )
  );
}

function applyClearedTransactionToAccounts(
  accounts: FinanceRepositorySnapshot["accounts"],
  transaction: TransactionRecord,
  previousStatus?: TransactionRecord["status"],
) {
  if (transaction.status !== "cleared" || previousStatus === "cleared" || transaction.cardId) {
    return accounts;
  }

  if (transaction.kind === "transfer") {
    return accounts;
  }

  const delta = transaction.kind === "income" ? transaction.amount : -transaction.amount;

  return accounts.map((account) =>
    account.id === transaction.accountId
      ? {
          ...account,
          balance: account.balance + delta,
          available: account.available + delta,
        }
      : account,
  );
}

function buildTransactionSummary(transactions: TransactionRecord[]): SummaryMetric[] {
  const clearedTransactions = transactions.filter((transaction) => transaction.status === "cleared");
  const plannedTransactions = transactions.filter((transaction) => transaction.status === "planned");
  const incomeTotal = transactions
    .filter((transaction) => transaction.kind === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);
  const expenseTotal = transactions
    .filter((transaction) => transaction.kind === "expense")
    .reduce((total, transaction) => total + transaction.amount, 0);

  return [
    {
      id: "transactions-cleared",
      label: "Lancamentos realizados",
      value: clearedTransactions.length,
      displayValue: String(clearedTransactions.length),
      delta: `${transactions.length} no total`,
      helper: "Itens consolidados e ja refletidos na operacao atual.",
      tone: "positive",
    },
    {
      id: "transactions-planned",
      label: "Itens planejados",
      value: plannedTransactions.length,
      displayValue: String(plannedTransactions.length),
      delta: "aguardando liquidacao",
      helper: "Lancamentos em previsao ou aguardando confirmacao.",
      tone: plannedTransactions.length > 0 ? "warning" : "positive",
    },
    {
      id: "transactions-income",
      label: "Entradas capturadas",
      value: incomeTotal,
      delta: "receitas do recorte",
      helper: "Entradas confirmadas e previstas registradas no workspace.",
      tone: "positive",
    },
    {
      id: "transactions-expense",
      label: "Saidas capturadas",
      value: expenseTotal,
      delta: "despesas e recorrencias",
      helper: "Saidas operacionais incluindo compromissos recorrentes consolidados.",
      tone: "neutral",
    },
  ];
}

function buildPlannerSummary(
  currentDate: string,
  scheduledItems: FinanceRepositorySnapshot["scheduledItems"],
  reminderCount: number,
): SummaryMetric[] {
  const horizon = addDays(currentDate, 14);
  const nextItems = scheduledItems.filter(
    (item) =>
      compareIsoDates(item.date, currentDate) >= 0 && compareIsoDates(item.date, horizon) <= 0,
  );

  return [
    {
      id: "planner-upcoming",
      label: "Itens nos proximos 14 dias",
      value: nextItems.length,
      displayValue: String(nextItems.length),
      delta: `${reminderCount} alerta(s) recorrente(s)`,
      helper: "Janela mais sensivel para antecipar pressao de caixa e vencimentos.",
      tone: nextItems.length > 4 ? "warning" : "positive",
    },
    {
      id: "planner-recurring",
      label: "Compromissos na agenda",
      value: scheduledItems.filter((item) => item.source.includes("Recorrencia")).length,
      displayValue: String(scheduledItems.filter((item) => item.source.includes("Recorrencia")).length),
      delta: "no horizonte atual",
      helper: "Ocorrencias recorrentes combinadas aos demais eventos do periodo.",
      tone: "neutral",
    },
  ];
}

function buildRecurrencesSummary(
  recurringCommitments: RecurringCommitment[],
  recurringOccurrences: RecurringOccurrence[],
  currentDate: string,
): SummaryMetric[] {
  const currentMonth = getMonthKey(currentDate);
  const activeCommitments = recurringCommitments.filter((commitment) => commitment.status === "active");
  const pendingThisMonth = recurringOccurrences.filter(
    (occurrence) =>
      occurrence.referencePeriod === currentMonth &&
      (occurrence.status === "pending" || occurrence.status === "failed"),
  );
  const automatedCommitments = activeCommitments.filter(
    (commitment) => commitment.paymentMode === "automatic",
  );

  return [
    {
      id: "recurrences-active",
      label: "Compromissos ativos",
      value: activeCommitments.length,
      displayValue: String(activeCommitments.length),
      delta: `${automatedCommitments.length} automaticas`,
      helper: "Cadastros-base vigentes para contas fixas, assinaturas e cobrancas periodicas.",
      tone: "positive",
    },
    {
      id: "recurrences-pending",
      label: "Ocorrencias abertas",
      value: pendingThisMonth.length,
      displayValue: String(pendingThisMonth.length),
      delta: "exigem decisao",
      helper: "Ciclos do mes ainda sem quitacao, incluindo falhas automaticas.",
      tone: pendingThisMonth.length > 0 ? "warning" : "positive",
    },
    {
      id: "recurrences-committed",
      label: "Valor em aberto",
      value: pendingThisMonth.reduce((total, occurrence) => total + occurrence.expectedAmount, 0),
      delta: "do ciclo atual",
      helper: "Montante recorrente ainda nao liquidado e que ja pressiona o saldo projetado.",
      tone: pendingThisMonth.length > 0 ? "warning" : "positive",
    },
    {
      id: "recurrences-determined",
      label: "Com prazo definido",
      value: recurringCommitments.filter((commitment) => commitment.endType !== "indefinite").length,
      displayValue: String(
        recurringCommitments.filter((commitment) => commitment.endType !== "indefinite").length,
      ),
      delta: "controle de duracao",
      helper: "Compromissos que encerram por data ou por quantidade de ocorrencias.",
      tone: "neutral",
    },
  ];
}

function persistWorkspaceState(snapshot: FinanceRepositorySnapshot) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(
    buildStorageKey(snapshot.workspace.name),
    JSON.stringify({
      transactions: snapshot.transactions,
      recurringCommitments: snapshot.recurringCommitments,
      recurringOccurrenceRecords: snapshot.recurringOccurrenceRecords,
    }),
  );
}

type FinanceWorkspaceProviderProps = {
  initialData: FinanceRepositorySnapshot;
  children: ReactNode;
};

export function FinanceWorkspaceProvider({
  initialData,
  children,
}: FinanceWorkspaceProviderProps) {
  const [snapshot, setSnapshot] = useState(initialData);
  const [hasLoadedPersistedState, setHasLoadedPersistedState] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const stored = window.localStorage.getItem(buildStorageKey(initialData.workspace.name));

    if (!stored) {
      setHasLoadedPersistedState(true);
      return;
    }

    try {
      const parsed = JSON.parse(stored) as Partial<FinanceRepositorySnapshot>;

      setSnapshot((current) => ({
        ...current,
        transactions: Array.isArray(parsed.transactions) ? parsed.transactions : current.transactions,
        recurringCommitments: Array.isArray(parsed.recurringCommitments)
          ? parsed.recurringCommitments
          : current.recurringCommitments,
        recurringOccurrenceRecords: Array.isArray(parsed.recurringOccurrenceRecords)
          ? parsed.recurringOccurrenceRecords
          : current.recurringOccurrenceRecords,
      }));
    } catch {
      window.localStorage.removeItem(buildStorageKey(initialData.workspace.name));
    } finally {
      setHasLoadedPersistedState(true);
    }
  }, [initialData.workspace.name]);

  useEffect(() => {
    if (!hasLoadedPersistedState) {
      return;
    }

    persistWorkspaceState(snapshot);
  }, [hasLoadedPersistedState, snapshot]);

  const recurringWorkspace = buildRecurringWorkspace(snapshot);
  const scheduledItems = mergeScheduledItems(snapshot.scheduledItems, recurringWorkspace.recurringSchedule);
  const transactionSummary = buildTransactionSummary(recurringWorkspace.recurringTransactions);
  const plannerSummary = buildPlannerSummary(
    snapshot.currentDate,
    scheduledItems,
    recurringWorkspace.recurringReminders.length,
  );
  const recurrencesSummary = buildRecurrencesSummary(
    snapshot.recurringCommitments,
    recurringWorkspace.recurringOccurrences,
    snapshot.currentDate,
  );

  function createTransaction(transaction: TransactionRecord) {
    setSnapshot((current) => ({
      ...current,
      accounts: applyClearedTransactionToAccounts(current.accounts, transaction),
      transactions: [transaction, ...current.transactions],
    }));
  }

  function saveAccount(account: AccountSummary) {
    setSnapshot((current) => ({
      ...current,
      accounts: current.accounts.map((item) => (item.id === account.id ? account : item)),
      transactions: current.transactions.map((transaction) =>
        transaction.accountId === account.id
          ? {
              ...transaction,
              accountName: account.name,
            }
          : transaction,
      ),
      recurringCommitments: current.recurringCommitments.map((commitment) =>
        commitment.accountId === account.id
          ? {
              ...commitment,
              accountName: account.name,
            }
          : commitment,
      ),
    }));
  }

  function saveCard(card: CardSummary) {
    setSnapshot((current) => ({
      ...current,
      cards: current.cards.map((item) => (item.id === card.id ? card : item)),
      transactions: current.transactions.map((transaction) =>
        transaction.cardId === card.id
          ? {
              ...transaction,
              cardName: card.name,
            }
          : transaction,
      ),
      recurringCommitments: current.recurringCommitments.map((commitment) =>
        commitment.cardId === card.id
          ? {
              ...commitment,
              cardName: card.name,
            }
          : commitment,
      ),
    }));
  }

  function deleteCard(cardId: string) {
    setSnapshot((current) => ({
      ...current,
      cards: current.cards.filter((card) => card.id !== cardId),
      transactions: current.transactions.map((transaction) =>
        transaction.cardId === cardId
          ? {
              ...transaction,
              cardId: undefined,
              cardName: undefined,
            }
          : transaction,
      ),
      recurringCommitments: current.recurringCommitments.map((commitment) =>
        commitment.cardId === cardId
          ? {
              ...commitment,
              cardId: undefined,
              cardName: undefined,
            }
          : commitment,
      ),
    }));
  }

  function saveDebt(debt: DebtSummary) {
    setSnapshot((current) => ({
      ...current,
      debts: current.debts.map((item) => (item.id === debt.id ? debt : item)),
    }));
  }

  function saveRecurringCommitment(commitment: RecurringCommitment) {
    setSnapshot((current) => {
      const selectedAccount =
        current.accounts.find((account) => account.id === commitment.accountId) ?? current.accounts[0];
      const selectedCard = current.cards.find((card) => card.id === commitment.cardId);
      const normalizedCommitment: RecurringCommitment = {
        ...commitment,
        accountName: selectedAccount?.name ?? commitment.accountName,
        cardName: selectedCard?.name ?? undefined,
      };
      const exists = current.recurringCommitments.some((item) => item.id === commitment.id);
      const previousCommitment = current.recurringCommitments.find((item) => item.id === commitment.id);
      const resetOpenState =
        previousCommitment && shouldResetOpenRecurringState(previousCommitment, normalizedCommitment);
      const resetWindowStart = getMonthStart(current.currentDate);
      const resetOccurrenceIds = new Set(
        resetOpenState
          ? current.recurringOccurrenceRecords
              .filter(
                (record) =>
                  record.recurringCommitmentId === commitment.id &&
                  isOpenOccurrenceRecord(record) &&
                  compareIsoDates(record.dueDate, resetWindowStart) >= 0,
              )
              .map((record) => record.id)
          : [],
      );
      const nextOccurrenceRecords = resetOpenState
        ? current.recurringOccurrenceRecords.filter((record) => !resetOccurrenceIds.has(record.id))
        : current.recurringOccurrenceRecords;
      const nextTransactions = resetOpenState
        ? current.transactions.filter((transaction) => {
            if (transaction.status === "cleared") {
              return true;
            }

            if (transaction.recurringOccurrenceId && resetOccurrenceIds.has(transaction.recurringOccurrenceId)) {
              return false;
            }

            if (
              transaction.recurringCommitmentId === commitment.id &&
              compareIsoDates(transaction.date, resetWindowStart) >= 0
            ) {
              return false;
            }

            return true;
          })
        : current.transactions;

      return {
        ...current,
        transactions: nextTransactions,
        recurringOccurrenceRecords: nextOccurrenceRecords,
        recurringCommitments: exists
          ? current.recurringCommitments.map((item) =>
              item.id === commitment.id ? normalizedCommitment : item,
            )
          : [
              {
                ...normalizedCommitment,
                id: normalizedCommitment.id || createId("rec"),
              },
              ...current.recurringCommitments,
            ],
      };
    });
  }

  function pauseRecurringCommitment(commitmentId: string) {
    setSnapshot((current) => ({
      ...current,
      recurringCommitments: current.recurringCommitments.map((commitment) =>
        commitment.id === commitmentId ? { ...commitment, status: "paused" } : commitment,
      ),
    }));
  }

  function resumeRecurringCommitment(commitmentId: string) {
    setSnapshot((current) => ({
      ...current,
      recurringCommitments: current.recurringCommitments.map((commitment) =>
        commitment.id === commitmentId ? { ...commitment, status: "active" } : commitment,
      ),
    }));
  }

  function closeRecurringCommitment(commitmentId: string) {
    setSnapshot((current) => ({
      ...current,
      recurringCommitments: current.recurringCommitments.map((commitment) =>
        commitment.id === commitmentId ? { ...commitment, status: "closed" } : commitment,
      ),
    }));
  }

  function deleteRecurringCommitment(commitmentId: string) {
    setSnapshot((current) => ({
      ...current,
      recurringCommitments: current.recurringCommitments.filter(
        (commitment) => commitment.id !== commitmentId,
      ),
      recurringOccurrenceRecords: current.recurringOccurrenceRecords.filter(
        (record) => record.recurringCommitmentId !== commitmentId,
      ),
      transactions: current.transactions.filter(
        (transaction) => transaction.recurringCommitmentId !== commitmentId || transaction.status === "cleared",
      ),
    }));
  }

  function markOccurrencePaid(occurrenceId: string) {
    const occurrence = recurringWorkspace.recurringOccurrences.find((item) => item.id === occurrenceId);

    if (!occurrence || occurrence.status === "paid" || occurrence.status === "auto-generated") {
      return;
    }

    const commitment = snapshot.recurringCommitments.find(
      (item) => item.id === occurrence.recurringCommitmentId,
    );

    if (!commitment) {
      return;
    }

    setSnapshot((current) => {
      const existingTransaction = findExistingTransactionForOccurrence(
        current.transactions,
        occurrence,
        commitment,
      );
      const transactionId = existingTransaction?.id ?? occurrence.relatedTransactionId ?? createId("txn");
      const createdTransaction: TransactionRecord = {
        id: transactionId,
        description: commitment.name,
        merchant: commitment.merchant,
        category: commitment.category,
        amount: occurrence.expectedAmount,
        kind: "expense",
        date: current.currentDate,
        accountId: commitment.accountId,
        accountName: commitment.accountName,
        status: "cleared",
        recurring: true,
        note:
          commitment.paymentMode === "automatic"
            ? "Pagamento confirmado manualmente apos excecao da rotina automatica."
            : "Pagamento manual confirmado a partir dos lembretes recorrentes.",
        cardId: commitment.cardId,
        cardName: commitment.cardName,
        recurringCommitmentId: commitment.id,
        recurringOccurrenceId: occurrence.id,
      };
      const nextTransactions: TransactionRecord[] = existingTransaction
        ? current.transactions.map((transaction) => {
            if (transaction.id !== existingTransaction.id) {
              return transaction;
            }

            const updatedTransaction: TransactionRecord = {
              ...transaction,
              description: commitment.name,
              merchant: commitment.merchant,
              category: commitment.category,
              amount: occurrence.expectedAmount,
              date: current.currentDate,
              status: "cleared",
              recurring: true,
              cardId: commitment.cardId,
              cardName: commitment.cardName,
              recurringCommitmentId: commitment.id,
              recurringOccurrenceId: occurrence.id,
            };

            return updatedTransaction;
          })
        : [createdTransaction, ...current.transactions];

      const nextRecord: RecurringOccurrenceRecord = {
        id: occurrence.id,
        recurringCommitmentId: commitment.id,
        referencePeriod: occurrence.referencePeriod,
        dueDate: occurrence.dueDate,
        sequence: occurrence.sequence,
        expectedAmount: occurrence.expectedAmount,
        status: "paid",
        paidAt: current.currentDate,
        relatedTransactionId: transactionId,
        autoGenerated: commitment.paymentMode === "automatic",
        note:
          commitment.paymentMode === "automatic"
            ? "Ocorrencia regularizada manualmente apos excecao."
            : "Ocorrencia liquidada pelo usuario.",
      };

      const existingRecordIndex = current.recurringOccurrenceRecords.findIndex(
        (record) => record.id === occurrence.id,
      );
      const nextOccurrenceRecords: RecurringOccurrenceRecord[] =
        existingRecordIndex >= 0
          ? current.recurringOccurrenceRecords.map((record, index) => {
              if (index !== existingRecordIndex) {
                return record;
              }

              return nextRecord;
            })
          : [...current.recurringOccurrenceRecords, nextRecord];

      return {
        ...current,
        accounts: existingTransaction
          ? applyClearedTransactionToAccounts(
              current.accounts,
              {
                ...existingTransaction,
                status: "cleared",
                amount: occurrence.expectedAmount,
                accountId: commitment.accountId,
                cardId: commitment.cardId,
              } satisfies TransactionRecord,
              existingTransaction.status,
            )
          : applyClearedTransactionToAccounts(current.accounts, createdTransaction),
        transactions: nextTransactions,
        recurringOccurrenceRecords: nextOccurrenceRecords,
      };
    });
  }

  function ignoreOccurrence(occurrenceId: string) {
    const occurrence = recurringWorkspace.recurringOccurrences.find((item) => item.id === occurrenceId);

    if (!occurrence || occurrence.status !== "pending") {
      return;
    }

    setSnapshot((current) => {
      const ignoredRecord: RecurringOccurrenceRecord = {
        id: occurrence.id,
        recurringCommitmentId: occurrence.recurringCommitmentId,
        referencePeriod: occurrence.referencePeriod,
        dueDate: occurrence.dueDate,
        sequence: occurrence.sequence,
        expectedAmount: occurrence.expectedAmount,
        status: "ignored",
        autoGenerated: false,
        note: "Ciclo ignorado manualmente.",
      };
      const nextOccurrenceRecords: RecurringOccurrenceRecord[] = current.recurringOccurrenceRecords.some(
        (record) => record.id === occurrence.id,
      )
        ? current.recurringOccurrenceRecords.map((record) => {
            if (record.id !== occurrence.id) {
              return record;
            }

            const updatedRecord: RecurringOccurrenceRecord = {
              ...record,
              status: "ignored",
              paidAt: undefined,
              note: "Ciclo ignorado manualmente.",
            };

            return updatedRecord;
          })
        : [...current.recurringOccurrenceRecords, ignoredRecord];

      const nextTransactions = occurrence.relatedTransactionId
        ? current.transactions.filter(
            (transaction) =>
              transaction.id !== occurrence.relatedTransactionId || transaction.status === "cleared",
          )
        : current.transactions;

      return {
        ...current,
        transactions: nextTransactions,
        recurringOccurrenceRecords: nextOccurrenceRecords,
      };
    });
  }

  function getCommitmentOccurrences(commitmentId: string) {
    const upcoming = getUpcomingOccurrences(
      recurringWorkspace.recurringOccurrences,
      commitmentId,
      snapshot.currentDate,
    ).slice(0, 5);
    const settled = getRecentSettledOccurrences(recurringWorkspace.recurringOccurrences, commitmentId).slice(0, 5);
    const commitment = snapshot.recurringCommitments.find((item) => item.id === commitmentId);
    const status = commitment
      ? getRecurringCommitmentDisplayStatus(
          commitment,
          recurringWorkspace.recurringOccurrences,
          snapshot.currentDate,
        )
      : "active";

    return { upcoming, settled, status };
  }

  return (
    <FinanceWorkspaceContext.Provider
      value={{
        currentDate: snapshot.currentDate,
        snapshot,
        transactions: recurringWorkspace.recurringTransactions,
        scheduledItems,
        recurringCommitments: snapshot.recurringCommitments,
        recurringOccurrences: recurringWorkspace.recurringOccurrences,
        recurringOccurrenceRecords: snapshot.recurringOccurrenceRecords,
        recurringReminders: recurringWorkspace.recurringReminders,
        recurringProjection: recurringWorkspace.recurringProjection,
        dashboardSummary: recurringWorkspace.dashboardSummary,
        transactionSummary,
        plannerSummary,
        recurrencesSummary,
        createTransaction,
        saveAccount,
        saveCard,
        deleteCard,
        saveDebt,
        saveRecurringCommitment,
        pauseRecurringCommitment,
        resumeRecurringCommitment,
        closeRecurringCommitment,
        deleteRecurringCommitment,
        markOccurrencePaid,
        ignoreOccurrence,
        getCommitmentOccurrences,
      }}
    >
      {children}
    </FinanceWorkspaceContext.Provider>
  );
}

export function useFinanceWorkspace() {
  const value = useContext(FinanceWorkspaceContext);

  if (!value) {
    throw new Error("useFinanceWorkspace must be used within FinanceWorkspaceProvider.");
  }

  return value;
}
