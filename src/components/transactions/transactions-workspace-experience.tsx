"use client";

import { useFinanceWorkspace } from "@/components/finance/finance-workspace-provider";
import { TransactionsExperience } from "@/components/transactions/transactions-experience";

export function TransactionsWorkspaceExperience() {
  const { snapshot, transactionSummary, transactions, scheduledItems, createTransaction } =
    useFinanceWorkspace();

  return (
    <TransactionsExperience
      summary={transactionSummary}
      accounts={snapshot.accounts}
      categories={snapshot.categoryOptions}
      transactions={transactions}
      scheduledItems={scheduledItems}
      currentDate={snapshot.currentDate}
      onCreateTransaction={createTransaction}
    />
  );
}
