"use client";

import type { FormEvent } from "react";
import { useState } from "react";

import type {
  AccountSummary,
  CategoryOption,
  ScheduledItem,
  SummaryMetric,
  TransactionKind,
  TransactionRecord,
  TransactionStatus,
} from "@/domain/types";
import {
  getTransactionKindLabel,
  getTransactionSourceLabel,
  getTransactionStatusLabel,
} from "@/domain/presenters";
import { MetricCard } from "@/components/finance/metric-card";
import { ScheduleList } from "@/components/finance/schedule-list";
import { SectionHeading } from "@/components/finance/section-heading";
import { TransactionList } from "@/components/finance/transaction-list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Panel } from "@/components/ui/panel";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { transactionSchema } from "@/lib/validation/finance";

type TransactionsExperienceProps = {
  summary: SummaryMetric[];
  accounts: AccountSummary[];
  categories: CategoryOption[];
  transactions: TransactionRecord[];
  scheduledItems: ScheduledItem[];
  currentDate: string;
  onCreateTransaction: (transaction: TransactionRecord) => void;
};

type TransactionFormState = {
  description: string;
  merchant: string;
  category: string;
  amount: string;
  type: "expense" | "income" | "transfer";
  accountId: string;
  occurredOn: string;
  status: "planned" | "cleared";
  note: string;
};

const fieldLabelClass = "space-y-2.5 text-sm text-[var(--text-primary)]";
const helperTextClass = "text-xs leading-6 text-[var(--text-muted)]";

function buildDefaultForm(
  accounts: AccountSummary[],
  categories: CategoryOption[],
  currentDate: string,
): TransactionFormState {
  const initialCategory = categories.find((category) => category.id !== "all");

  return {
    description: "",
    merchant: "",
    category: initialCategory?.label ?? "",
    amount: "",
    type: "expense",
    accountId: accounts[0]?.id ?? "",
    occurredOn: currentDate,
    status: "cleared",
    note: "",
  };
}

export function TransactionsExperience({
  summary,
  accounts,
  categories,
  transactions,
  scheduledItems,
  currentDate,
  onCreateTransaction,
}: TransactionsExperienceProps) {
  const [query, setQuery] = useState("");
  const [accountFilter, setAccountFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [error, setError] = useState("");
  const [form, setForm] = useState<TransactionFormState>(buildDefaultForm(accounts, categories, currentDate));

  const filteredTransactions = transactions
    .filter((item) => {
      if (accountFilter !== "all" && item.accountId !== accountFilter) {
        return false;
      }

      if (typeFilter !== "all" && item.kind !== typeFilter) {
        return false;
      }

      if (statusFilter !== "all" && item.status !== statusFilter) {
        return false;
      }

      if (!query.trim()) {
        return true;
      }

      const normalizedQuery = query.toLowerCase();

      return [
        item.description,
        item.merchant,
        item.category,
        item.accountName,
        item.cardName,
        getTransactionSourceLabel(item),
      ].some((field) => field?.toLowerCase().includes(normalizedQuery));
    })
    .sort((left, right) => right.date.localeCompare(left.date));

  const visibleSummaryMetrics: SummaryMetric[] = [
    {
      id: "transactions-visible",
      label: "Itens visiveis",
      value: filteredTransactions.length,
      displayValue: String(filteredTransactions.length),
      delta: `${transactions.length} no total`,
      helper: "Filtro atual aplicado sobre a operacao do ciclo.",
      tone: "neutral",
    },
    {
      id: "transactions-inflow",
      label: "Entradas visiveis",
      value: filteredTransactions
        .filter((item) => item.kind === "income")
        .reduce((total, item) => total + item.amount, 0),
      delta: "receitas",
      helper: "Montante de entradas dentro do recorte atual.",
      tone: "positive",
    },
    {
      id: "transactions-outflow",
      label: "Saidas visiveis",
      value: filteredTransactions
        .filter((item) => item.kind === "expense")
        .reduce((total, item) => total + item.amount, 0),
      delta: "despesas",
      helper: "Consumo capturado considerando o filtro atual.",
      tone: "warning",
    },
    {
      id: "transactions-planned",
      label: "Planejados no recorte",
      value: filteredTransactions.filter((item) => item.status === "planned").length,
      displayValue: String(filteredTransactions.filter((item) => item.status === "planned").length),
      delta: "aguardando liquidacao",
      helper: "Itens que ainda nao sairam do campo de previsao.",
      tone: "warning",
    },
  ];

  function updateForm<K extends keyof TransactionFormState>(field: K, value: TransactionFormState[K]) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function resetForm() {
    setForm(buildDefaultForm(accounts, categories, currentDate));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const parsed = transactionSchema.safeParse({
      accountId: form.accountId,
      category: form.category,
      type: form.type,
      description: form.description,
      amount: form.amount,
      occurredOn: form.occurredOn,
      status: form.status,
      merchant: form.merchant || "Manual",
      note: form.note || undefined,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Nao foi possivel validar o lancamento.");
      return;
    }

    const selectedAccount = accounts.find((item) => item.id === parsed.data.accountId);

    const newTransaction: TransactionRecord = {
      id:
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `txn-${Date.now()}`,
      description: parsed.data.description,
      merchant: parsed.data.merchant,
      category: parsed.data.category,
      amount: parsed.data.amount,
      kind: parsed.data.type,
      date: parsed.data.occurredOn,
      accountId: parsed.data.accountId,
      accountName: selectedAccount?.name ?? "Conta",
      status: parsed.data.status,
      recurring: false,
      note: parsed.data.note,
    };

    onCreateTransaction(newTransaction);
    resetForm();
  }

  return (
    <div className="space-y-8">
      <section className="grid gap-5 md:grid-cols-2 2xl:grid-cols-4">
        {[...summary.slice(0, 2), ...visibleSummaryMetrics.slice(0, 2)].map((item) => (
          <MetricCard key={item.id} metric={item} />
        ))}
      </section>

      <section className="grid gap-6 2xl:grid-cols-[0.92fr_1.08fr]">
        <Panel tone="soft" className="space-y-6">
          <SectionHeading
            eyebrow="Novo movimento"
            title="Registrar entrada, saida ou previsao."
            description="Para dinheiro que ainda vai entrar no mes, use tipo Receita com status Planejado. Para ajustar caixa direto, use a pagina de Contas."
          />

          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="positive">Receita prevista</Badge>
            <Badge>Ajuste de caixa vai em Contas</Badge>
            <Badge>Atualizacao imediata</Badge>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="surface-panel rounded-[28px] p-4 sm:p-5">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">Identificacao</p>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className={fieldLabelClass}>
                  <span>Descricao</span>
                  <Input
                    value={form.description}
                    onChange={(event) => updateForm("description", event.target.value)}
                    placeholder="Ex.: almoco com cliente"
                  />
                  <p className={helperTextClass}>Titulo curto para localizar o evento depois.</p>
                </label>

                <label className={fieldLabelClass}>
                  <span>Merchant</span>
                  <Input
                    value={form.merchant}
                    onChange={(event) => updateForm("merchant", event.target.value)}
                    placeholder="Ex.: Locale Bistro"
                  />
                  <p className={helperTextClass}>Fornecedor, estabelecimento ou contraparte.</p>
                </label>
              </div>
            </div>

            <div className="surface-panel rounded-[28px] p-4 sm:p-5">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">Classificacao</p>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className={fieldLabelClass}>
                  <span>Tipo</span>
                  <Select value={form.type} onChange={(event) => updateForm("type", event.target.value as TransactionFormState["type"])}>
                    <option value="expense">Despesa</option>
                    <option value="income">Receita</option>
                    <option value="transfer">Transferencia</option>
                  </Select>
                  <p className={helperTextClass}>Define o comportamento do valor no fluxo de caixa.</p>
                </label>

                <label className={fieldLabelClass}>
                  <span>Valor</span>
                  <Input
                    type="number"
                    step="0.01"
                    value={form.amount}
                    onChange={(event) => updateForm("amount", event.target.value)}
                    placeholder="0,00"
                  />
                  <p className={helperTextClass}>Use valores absolutos; o tipo determina o sentido.</p>
                </label>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className={fieldLabelClass}>
                  <span>Conta</span>
                  <Select
                    value={form.accountId}
                    onChange={(event) => updateForm("accountId", event.target.value)}
                  >
                    {accounts.map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.name}
                      </option>
                    ))}
                  </Select>
                  <p className={helperTextClass}>Origem ou destino principal da movimentacao.</p>
                </label>

                <label className={fieldLabelClass}>
                  <span>Categoria</span>
                  <Select
                    value={form.category}
                    onChange={(event) => updateForm("category", event.target.value)}
                  >
                    {categories
                      .filter((category) => category.id !== "all")
                      .map((category) => (
                        <option key={category.id} value={category.label}>
                          {category.label}
                        </option>
                      ))}
                  </Select>
                  <p className={helperTextClass}>Classificacao que alimenta budgets e relatorios.</p>
                </label>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className={fieldLabelClass}>
                  <span>Data</span>
                  <Input
                    type="date"
                    value={form.occurredOn}
                    onChange={(event) => updateForm("occurredOn", event.target.value)}
                  />
                  <p className={helperTextClass}>Data efetiva ou prevista da movimentacao.</p>
                </label>

                <label className={fieldLabelClass}>
                  <span>Status</span>
                  <Select
                    value={form.status}
                    onChange={(event) => updateForm("status", event.target.value as TransactionFormState["status"])}
                  >
                    <option value="cleared">Realizado</option>
                    <option value="planned">Planejado</option>
                  </Select>
                  <p className={helperTextClass}>Define se o item ja impacta o consolidado.</p>
                </label>
              </div>
            </div>

            <label className={`${fieldLabelClass} surface-panel rounded-[28px] p-4 sm:p-5`}>
              <span>Observacao</span>
              <Textarea
                value={form.note}
                onChange={(event) => updateForm("note", event.target.value)}
                placeholder="Contexto adicional para revisao futura."
              />
              <p className={helperTextClass}>Use este campo para registrar contexto, rateio ou intencao.</p>
            </label>

            {error ? (
              <div className="rounded-[22px] border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 py-3 text-sm text-[var(--danger)]">
                {error}
              </div>
            ) : null}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm leading-7 text-[var(--text-muted)]">
                O lancamento e inserido imediatamente na lista para revisao do ciclo atual.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button type="button" variant="secondary" onClick={resetForm}>
                  Limpar campos
                </Button>
                <Button type="submit">Salvar lancamento</Button>
              </div>
            </div>
          </form>
        </Panel>

        <Panel className="space-y-6">
          <SectionHeading
            eyebrow="Barra de filtros"
            title="Lista operacional."
            description="Filtros simples para navegar pelo ciclo atual, revisar o caixa e localizar eventos rapidamente."
          />

          <div className="surface-inset rounded-[28px] p-4 sm:p-5">
            <div className="grid gap-4 lg:grid-cols-[1.1fr_repeat(3,minmax(0,0.7fr))]">
              <label className={fieldLabelClass}>
                <span>Buscar</span>
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Descricao, merchant ou categoria"
                />
                <p className={helperTextClass}>Busca textual em descricao, conta, merchant e categoria.</p>
              </label>

              <label className={fieldLabelClass}>
                <span>Conta</span>
                <Select value={accountFilter} onChange={(event) => setAccountFilter(event.target.value)}>
                  <option value="all">Todas</option>
                  {accounts.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.name}
                    </option>
                  ))}
                </Select>
                <p className={helperTextClass}>Refina a leitura por carteira operacional.</p>
              </label>

              <label className={fieldLabelClass}>
                <span>Tipo</span>
                <Select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
                  <option value="all">Todos</option>
                  <option value="income">Receita</option>
                  <option value="expense">Despesa</option>
                  <option value="transfer">Transferencia</option>
                </Select>
                <p className={helperTextClass}>Separa entradas, saidas e movimentacoes internas.</p>
              </label>

              <label className={fieldLabelClass}>
                <span>Status</span>
                <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                  <option value="all">Todos</option>
                  <option value="cleared">Realizado</option>
                  <option value="planned">Planejado</option>
                </Select>
                <p className={helperTextClass}>Ajuda a contrastar realizado versus previsao.</p>
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="positive">{filteredTransactions.length} visiveis</Badge>
            <Badge>{accountFilter === "all" ? "Todas as contas" : "Conta filtrada"}</Badge>
            <Badge>
              {typeFilter === "all"
                ? "Todos os tipos"
                : getTransactionKindLabel(typeFilter as TransactionKind)}
            </Badge>
            <Badge>
              {statusFilter === "all"
                ? "Todos os status"
                : getTransactionStatusLabel(statusFilter as TransactionStatus)}
            </Badge>
          </div>

          <TransactionList items={filteredTransactions} />
        </Panel>
      </section>

      <Panel tone="inset" className="space-y-6">
        <SectionHeading
          eyebrow="Proximos"
          title="Fila de compromissos."
          description="Os proximos itens relevantes para antecipar caixa e evitar surpresas no fechamento."
        />
        <ScheduleList items={scheduledItems} />
      </Panel>
    </div>
  );
}
