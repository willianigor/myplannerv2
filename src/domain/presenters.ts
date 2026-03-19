import type {
  AccountKind,
  MetricTone,
  RecurringCommitmentKind,
  RecurringCommitmentStatus,
  RecurringFrequency,
  RecurringOccurrenceDisplayStatus,
  RecurringPaymentMode,
  TransactionKind,
  TransactionRecord,
  TransactionStatus,
} from "@/domain/types";

export const accountKindLabelMap: Record<AccountKind, string> = {
  checking: "Conta corrente",
  savings: "Reserva",
  investment: "Investimento",
  cash: "Caixa",
  "credit-card": "Cartao",
  loan: "Emprestimo",
};

export const transactionKindLabelMap: Record<TransactionKind, string> = {
  income: "Receita",
  expense: "Despesa",
  transfer: "Transferencia",
};

export const transactionStatusLabelMap: Record<TransactionStatus, string> = {
  cleared: "Realizado",
  planned: "Planejado",
};

export const scheduledItemStatusLabelMap = {
  upcoming: "Vencendo",
  paid: "Pago",
  overdue: "Atrasado",
  scheduled: "Previsto",
} as const;

export const recurringCommitmentKindLabelMap: Record<RecurringCommitmentKind, string> = {
  "fixed-expense": "Despesa fixa",
  subscription: "Assinatura",
  "periodic-charge": "Cobranca periodica",
  tax: "Imposto",
  utility: "Conta de consumo",
  service: "Servico recorrente",
};

export const recurringPaymentModeLabelMap: Record<RecurringPaymentMode, string> = {
  manual: "Manual",
  automatic: "Automatico",
};

export const recurringFrequencyLabelMap: Record<RecurringFrequency, string> = {
  monthly: "Mensal",
  quarterly: "Trimestral",
  semiannual: "Semestral",
  annual: "Anual",
  custom: "Personalizada",
};

export const recurringCommitmentStatusLabelMap: Record<RecurringCommitmentStatus, string> = {
  active: "Ativa",
  paused: "Pausada",
  closed: "Encerrada",
  completed: "Concluida",
};

export const recurringOccurrenceStatusLabelMap: Record<RecurringOccurrenceDisplayStatus, string> = {
  pending: "Aguardando pagamento",
  paid: "Pago manualmente",
  "auto-generated": "Liquidada automaticamente",
  ignored: "Ignorada neste ciclo",
  failed: "Falha na automacao",
  overdue: "Em atraso",
  "due-today": "Vence hoje",
};

export const transactionKindToneMap: Record<TransactionKind, MetricTone> = {
  income: "positive",
  expense: "neutral",
  transfer: "warning",
};

export const scheduledItemToneMap = {
  upcoming: "warning",
  paid: "positive",
  overdue: "critical",
  scheduled: "neutral",
} as const;

export const recurringPaymentModeToneMap: Record<RecurringPaymentMode, MetricTone> = {
  manual: "warning",
  automatic: "positive",
};

export const recurringOccurrenceToneMap: Record<RecurringOccurrenceDisplayStatus, MetricTone> = {
  pending: "warning",
  paid: "positive",
  "auto-generated": "positive",
  ignored: "neutral",
  failed: "critical",
  overdue: "critical",
  "due-today": "warning",
};

export const recurringCommitmentStatusToneMap: Record<RecurringCommitmentStatus, MetricTone> = {
  active: "positive",
  paused: "warning",
  closed: "neutral",
  completed: "neutral",
};

export const metricToneLabelMap: Record<MetricTone, string> = {
  neutral: "Neutro",
  positive: "Positivo",
  warning: "Atencao",
  critical: "Critico",
};

export function getAccountKindLabel(kind: AccountKind) {
  return accountKindLabelMap[kind];
}

export function getTransactionKindLabel(kind: TransactionKind) {
  return transactionKindLabelMap[kind];
}

export function getTransactionStatusLabel(status: TransactionStatus) {
  return transactionStatusLabelMap[status];
}

export function getScheduledItemStatusLabel(
  status: keyof typeof scheduledItemStatusLabelMap,
) {
  return scheduledItemStatusLabelMap[status];
}

export function getRecurringCommitmentKindLabel(kind: RecurringCommitmentKind) {
  return recurringCommitmentKindLabelMap[kind];
}

export function getRecurringPaymentModeLabel(mode: RecurringPaymentMode) {
  return recurringPaymentModeLabelMap[mode];
}

export function getRecurringFrequencyLabel(frequency: RecurringFrequency) {
  return recurringFrequencyLabelMap[frequency];
}

export function getRecurringCommitmentStatusLabel(status: RecurringCommitmentStatus) {
  return recurringCommitmentStatusLabelMap[status];
}

export function getRecurringOccurrenceStatusLabel(status: RecurringOccurrenceDisplayStatus) {
  return recurringOccurrenceStatusLabelMap[status];
}

export function getMetricToneLabel(tone: MetricTone) {
  return metricToneLabelMap[tone];
}

export function getTransactionSourceLabel(transaction: TransactionRecord) {
  if (transaction.cardName) {
    return `${transaction.accountName} / ${transaction.cardName}`;
  }

  return transaction.accountName;
}

export function getRecurringTransactionLabel(transaction: TransactionRecord) {
  if (!transaction.recurring) {
    return null;
  }

  if (transaction.recurringOccurrenceId && transaction.status === "planned") {
    return "Previa do ciclo";
  }

  if (transaction.recurringOccurrenceId) {
    return "Quitacao recorrente";
  }

  return "Recorrente";
}
