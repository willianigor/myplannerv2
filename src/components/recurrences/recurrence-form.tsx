"use client";

import type { FormEvent } from "react";
import { useEffect, useState } from "react";

import type {
  AccountSummary,
  CardSummary,
  CategoryOption,
  RecurringCommitment,
  RecurringCommitmentKind,
  RecurringEndType,
  RecurringFrequency,
  RecurringPaymentMode,
} from "@/domain/types";
import {
  getRecurringCommitmentKindLabel,
  getRecurringFrequencyLabel,
} from "@/domain/presenters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Panel } from "@/components/ui/panel";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { recurringCommitmentSchema } from "@/lib/validation/finance";

type RecurrenceFormProps = {
  accounts: AccountSummary[];
  cards: CardSummary[];
  categories: CategoryOption[];
  currentDate: string;
  initialCommitment?: RecurringCommitment | null;
  onSubmit: (commitment: RecurringCommitment) => void;
  onCancel?: () => void;
};

type RecurrenceFormState = {
  id: string;
  name: string;
  description: string;
  merchant: string;
  amount: string;
  kind: RecurringCommitmentKind;
  categoryId: string;
  accountId: string;
  cardId: string;
  paymentMode: RecurringPaymentMode;
  frequency: RecurringFrequency;
  intervalMonths: string;
  startDate: string;
  dueDay: string;
  endType: RecurringEndType;
  endDate: string;
  maxOccurrences: string;
  reminderDaysBefore: string;
  notes: string;
};

const fieldLabelClass = "space-y-2.5 text-sm text-[var(--text-primary)]";
const helperTextClass = "text-xs leading-6 text-[var(--text-muted)]";

function createClientId(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}`;
}

function buildFormState(
  accounts: AccountSummary[],
  categories: CategoryOption[],
  currentDate: string,
  commitment?: RecurringCommitment | null,
): RecurrenceFormState {
  const initialCategory = categories.find((category) => category.id !== "all");

  return {
    id: commitment?.id ?? "",
    name: commitment?.name ?? "",
    description: commitment?.description ?? "",
    merchant: commitment?.merchant ?? "",
    amount: commitment ? String(commitment.amount) : "",
    kind: commitment?.kind ?? "fixed-expense",
    categoryId: commitment?.categoryId ?? initialCategory?.id ?? "housing",
    accountId: commitment?.accountId ?? accounts[0]?.id ?? "",
    cardId: commitment?.cardId ?? "",
    paymentMode: commitment?.paymentMode ?? "manual",
    frequency: commitment?.frequency ?? "monthly",
    intervalMonths: commitment?.intervalMonths ? String(commitment.intervalMonths) : "",
    startDate: commitment?.startDate ?? currentDate,
    dueDay: commitment?.dueDay ? String(commitment.dueDay) : currentDate.slice(-2),
    endType: commitment?.endType ?? "indefinite",
    endDate: commitment?.endDate ?? "",
    maxOccurrences: commitment?.maxOccurrences ? String(commitment.maxOccurrences) : "",
    reminderDaysBefore: String(commitment?.reminderDaysBefore ?? 7),
    notes: commitment?.notes ?? "",
  };
}

function getFrequencySummary(form: RecurrenceFormState) {
  if (form.frequency === "custom") {
    return `A cada ${form.intervalMonths || "?"} ${form.intervalMonths === "1" ? "mes" : "meses"}`;
  }

  return getRecurringFrequencyLabel(form.frequency);
}

function getOccurrenceSummary(form: RecurrenceFormState) {
  const dueDay = form.dueDay || "?";
  const frequencyLabel = getFrequencySummary(form).toLowerCase();

  return `O app gera uma ocorrencia ${frequencyLabel} com vencimento no dia ${dueDay}, respeitando a vigencia configurada.`;
}

function getSettlementSummary(form: RecurrenceFormState) {
  if (form.paymentMode === "automatic") {
    return "No debito automatico, o ciclo tende a ser liquidado sozinho no vencimento. So permanece em alerta se houver falha ou falta de confirmacao.";
  }

  return "No pagamento manual, cada ciclo entra nos lembretes ate voce registrar a quitacao. So depois disso o lancamento fica consolidado.";
}

function getDurationSummary(form: RecurrenceFormState) {
  if (form.endType === "until-date" && form.endDate) {
    return `A vigencia termina em ${form.endDate}. Depois disso, nao surgem novos ciclos.`;
  }

  if (form.endType === "after-occurrences" && form.maxOccurrences) {
    return `A vigencia se encerra apos ${form.maxOccurrences} ocorrencia(s) validas.`;
  }

  return "A vigencia e continua ate voce pausar ou encerrar manualmente este compromisso.";
}

export function RecurrenceForm({
  accounts,
  cards,
  categories,
  currentDate,
  initialCommitment,
  onSubmit,
  onCancel,
}: RecurrenceFormProps) {
  const [form, setForm] = useState<RecurrenceFormState>(
    buildFormState(accounts, categories, currentDate, initialCommitment),
  );
  const [error, setError] = useState("");

  useEffect(() => {
    setForm(buildFormState(accounts, categories, currentDate, initialCommitment));
    setError("");
  }, [accounts, categories, currentDate, initialCommitment]);

  function updateForm<K extends keyof RecurrenceFormState>(field: K, value: RecurrenceFormState[K]) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function resetForm() {
    setForm(buildFormState(accounts, categories, currentDate, initialCommitment));
    setError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const selectedCategory = categories.find((category) => category.id === form.categoryId);
    const selectedAccount = accounts.find((account) => account.id === form.accountId);
    const selectedCard = cards.find((card) => card.id === form.cardId);

    const parsed = recurringCommitmentSchema.safeParse({
      id: form.id || undefined,
      name: form.name,
      description: form.description,
      merchant: form.merchant,
      amount: form.amount,
      kind: form.kind,
      category: selectedCategory?.label ?? "Sem categoria",
      categoryId: form.categoryId,
      accountId: form.accountId,
      cardId: form.cardId || undefined,
      paymentMode: form.paymentMode,
      frequency: form.frequency,
      intervalMonths: form.intervalMonths || undefined,
      startDate: form.startDate,
      dueDay: form.dueDay,
      endType: form.endType,
      endDate: form.endDate || undefined,
      maxOccurrences: form.maxOccurrences || undefined,
      reminderDaysBefore: form.reminderDaysBefore,
      notes: form.notes || undefined,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Nao foi possivel validar este compromisso.");
      return;
    }

    onSubmit({
      id: parsed.data.id ?? createClientId("rec"),
      name: parsed.data.name,
      description: parsed.data.description,
      merchant: parsed.data.merchant,
      amount: parsed.data.amount,
      kind: parsed.data.kind,
      category: parsed.data.category,
      categoryId: parsed.data.categoryId,
      accountId: parsed.data.accountId,
      accountName: selectedAccount?.name ?? "Conta",
      cardId: parsed.data.cardId,
      cardName: selectedCard?.name,
      paymentMode: parsed.data.paymentMode,
      frequency: parsed.data.frequency,
      intervalMonths: parsed.data.frequency === "custom" ? parsed.data.intervalMonths : undefined,
      startDate: parsed.data.startDate,
      dueDay: parsed.data.dueDay,
      endType: parsed.data.endType,
      endDate: parsed.data.endDate,
      maxOccurrences: parsed.data.endType === "after-occurrences" ? parsed.data.maxOccurrences : undefined,
      status: initialCommitment?.status ?? "active",
      reminderDaysBefore: parsed.data.reminderDaysBefore,
      notes: parsed.data.notes,
    });
  }

  return (
    <Panel tone="soft" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--text-muted)]">
            {initialCommitment ? "Editar compromisso" : "Novo compromisso"}
          </p>
          <h3 className="mt-3 font-display text-3xl text-[var(--text-primary)]">
            {initialCommitment ? "Ajustar compromisso recorrente" : "Cadastrar compromisso recorrente"}
          </h3>
          <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">
            Defina a regra do compromisso-base: como cada ciclo sera aberto, quando ele exige acao e em que momento vira um lancamento consolidado.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge tone={form.paymentMode === "manual" ? "warning" : "positive"}>
            {form.paymentMode === "manual" ? "Quitacao manual" : "Liquidacao automatica"}
          </Badge>
          <Badge>
            {getFrequencySummary(form)}
          </Badge>
          <Badge>
            {getRecurringCommitmentKindLabel(form.kind)}
          </Badge>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <div className="surface-panel rounded-[24px] p-4">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">
            Compromisso-base
          </p>
          <p className="mt-2 text-sm leading-6 text-[var(--text-primary)]">
            Cadastro principal com valor, origem, frequencia e vigencia.
          </p>
        </div>
        <div className="surface-panel rounded-[24px] p-4">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">
            Ocorrencia do ciclo
          </p>
          <p className="mt-2 text-sm leading-6 text-[var(--text-primary)]">
            {getOccurrenceSummary(form)}
          </p>
        </div>
        <div className="surface-panel rounded-[24px] p-4">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">
            Liquidacao
          </p>
          <p className="mt-2 text-sm leading-6 text-[var(--text-primary)]">
            {getSettlementSummary(form)}
          </p>
        </div>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit}>
        <div className="surface-panel rounded-[28px] p-4 sm:p-5">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">Identificacao</p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className={fieldLabelClass}>
              <span>Nome do compromisso</span>
              <Input
                value={form.name}
                onChange={(event) => updateForm("name", event.target.value)}
                placeholder="Ex.: internet fibra"
              />
              <p className={helperTextClass}>Nome exibido nos lembretes, na gestao e na quitacao do ciclo.</p>
            </label>

            <label className={fieldLabelClass}>
              <span>Cobrado por</span>
              <Input
                value={form.merchant}
                onChange={(event) => updateForm("merchant", event.target.value)}
                placeholder="Ex.: Vivo Fibra"
              />
              <p className={helperTextClass}>Credor, emissor ou contraparte que aparece no contexto operacional.</p>
            </label>
          </div>

          <label className={`${fieldLabelClass} mt-4`}>
            <span>Resumo operacional</span>
            <Textarea
              value={form.description}
              onChange={(event) => updateForm("description", event.target.value)}
              placeholder="Contexto curto para reconhecer este compromisso com facilidade."
            />
            <p className={helperTextClass}>Ajuda a diferenciar contratos parecidos sem poluir o nome principal.</p>
          </label>
        </div>

        <div className="surface-panel rounded-[28px] p-4 sm:p-5">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">Cobranca e origem</p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className={fieldLabelClass}>
              <span>Valor padrao do ciclo</span>
              <Input
                type="number"
                step="0.01"
                value={form.amount}
                onChange={(event) => updateForm("amount", event.target.value)}
                placeholder="0,00"
              />
              <p className={helperTextClass}>Valor esperado para cada ocorrencia gerada a partir deste compromisso.</p>
            </label>

            <label className={fieldLabelClass}>
              <span>Classificacao</span>
              <Select value={form.kind} onChange={(event) => updateForm("kind", event.target.value as RecurringCommitmentKind)}>
                <option value="fixed-expense">Despesa fixa</option>
                <option value="subscription">Assinatura</option>
                <option value="periodic-charge">Cobranca periodica</option>
                <option value="tax">Imposto</option>
                <option value="utility">Conta de consumo</option>
                <option value="service">Servico recorrente</option>
              </Select>
              <p className={helperTextClass}>Organiza a leitura operacional e a forma como o item aparece na gestao.</p>
            </label>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className={fieldLabelClass}>
              <span>Conta impactada</span>
              <Select value={form.accountId} onChange={(event) => updateForm("accountId", event.target.value)}>
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name}
                  </option>
                ))}
              </Select>
              <p className={helperTextClass}>Conta usada para refletir saldo real e saldo projetado quando o ciclo for liquidado.</p>
            </label>

            <label className={fieldLabelClass}>
              <span>Cartao, se cair no credito</span>
              <Select value={form.cardId} onChange={(event) => updateForm("cardId", event.target.value)}>
                <option value="">Sem cartao</option>
                {cards.map((card) => (
                  <option key={card.id} value={card.id}>
                    {card.name}
                  </option>
                ))}
              </Select>
              <p className={helperTextClass}>Mantem o cartao visivel sem perder a conta-base de referencia no app.</p>
            </label>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className={fieldLabelClass}>
              <span>Categoria</span>
              <Select value={form.categoryId} onChange={(event) => updateForm("categoryId", event.target.value)}>
                {categories
                  .filter((category) => category.id !== "all")
                  .map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.label}
                    </option>
                  ))}
              </Select>
              <p className={helperTextClass}>Categoria usada em relatorios, budgets e consolidacao.</p>
            </label>

            <label className={fieldLabelClass}>
              <span>Forma de execucao</span>
              <Select
                value={form.paymentMode}
                onChange={(event) => updateForm("paymentMode", event.target.value as RecurringPaymentMode)}
              >
                <option value="manual">Pagamento manual</option>
                <option value="automatic">Debito automatico</option>
              </Select>
              <p className={helperTextClass}>
                {form.paymentMode === "manual"
                  ? "Cada ocorrencia aparece nos lembretes ate voce registrar a quitacao."
                  : "O ciclo tende a ser liquidado automaticamente; so exige acao quando ha falha."}
              </p>
            </label>
          </div>
        </div>

        <div className="surface-panel rounded-[28px] p-4 sm:p-5">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">Regra do ciclo</p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className={fieldLabelClass}>
              <span>Frequencia do ciclo</span>
              <Select
                value={form.frequency}
                onChange={(event) => updateForm("frequency", event.target.value as RecurringFrequency)}
              >
                <option value="monthly">Mensal</option>
                <option value="quarterly">Trimestral</option>
                <option value="semiannual">Semestral</option>
                <option value="annual">Anual</option>
                <option value="custom">Personalizada</option>
              </Select>
              <p className={helperTextClass}>Define o intervalo entre uma ocorrencia valida e a proxima.</p>
            </label>

            {form.frequency === "custom" ? (
              <label className={fieldLabelClass}>
                <span>Intervalo personalizado</span>
                <Input
                  type="number"
                  min="1"
                  max="24"
                  value={form.intervalMonths}
                  onChange={(event) => updateForm("intervalMonths", event.target.value)}
                />
                <p className={helperTextClass}>Informe a quantidade de meses entre um ciclo e outro.</p>
              </label>
            ) : (
              <div className="rounded-[22px] border border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-4">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--text-muted)]">
                  Resumo do ciclo
                </p>
                <p className="mt-2 text-sm leading-6 text-[var(--text-primary)]">
                  {getOccurrenceSummary(form)}
                </p>
              </div>
            )}
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className={fieldLabelClass}>
              <span>Primeiro mes valido</span>
              <Input
                type="date"
                value={form.startDate}
                onChange={(event) => updateForm("startDate", event.target.value)}
              />
              <p className={helperTextClass}>A partir desta data o compromisso passa a poder gerar novas ocorrencias.</p>
            </label>

            <label className={fieldLabelClass}>
              <span>Dia do vencimento</span>
              <Input
                type="number"
                min="1"
                max="31"
                value={form.dueDay}
                onChange={(event) => updateForm("dueDay", event.target.value)}
              />
              <p className={helperTextClass}>Dia-base usado para materializar cada ocorrencia do ciclo.</p>
            </label>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className={fieldLabelClass}>
              <span>Vigencia</span>
              <Select value={form.endType} onChange={(event) => updateForm("endType", event.target.value as RecurringEndType)}>
                <option value="indefinite">Indeterminada</option>
                <option value="until-date">Ate uma data</option>
                <option value="after-occurrences">Ate X ocorrencias</option>
              </Select>
              <p className={helperTextClass}>Escolha se o compromisso segue ate intervencao manual ou termina sozinho.</p>
            </label>

            {form.endType === "until-date" ? (
              <label className={fieldLabelClass}>
                <span>Ultima data valida</span>
                <Input
                  type="date"
                  value={form.endDate}
                  onChange={(event) => updateForm("endDate", event.target.value)}
                />
                <p className={helperTextClass}>Depois desta data o compromisso deixa de abrir novos ciclos.</p>
              </label>
            ) : form.endType === "after-occurrences" ? (
              <label className={fieldLabelClass}>
                <span>Quantidade maxima de ciclos</span>
                <Input
                  type="number"
                  min="1"
                  max="240"
                  value={form.maxOccurrences}
                  onChange={(event) => updateForm("maxOccurrences", event.target.value)}
                />
                <p className={helperTextClass}>Ideal para IPTU, contratos temporarios ou cobrancas com prazo fechado.</p>
              </label>
            ) : (
              <div className="rounded-[22px] border border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-4">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--text-muted)]">
                  Leitura da vigencia
                </p>
                <p className="mt-2 text-sm leading-6 text-[var(--text-primary)]">
                  {getDurationSummary(form)}
                </p>
              </div>
            )}
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className={fieldLabelClass}>
              <span>Janela de lembrete</span>
              <Input
                type="number"
                min="0"
                max="45"
                value={form.reminderDaysBefore}
                onChange={(event) => updateForm("reminderDaysBefore", event.target.value)}
              />
              <p className={helperTextClass}>Numero de dias antes do vencimento em que renovacoes relevantes entram em destaque.</p>
            </label>

            <div className="rounded-[22px] border border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-4">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--text-muted)]">
                Impacto no saldo
              </p>
              <p className="mt-2 text-sm leading-6 text-[var(--text-primary)]">
                {form.paymentMode === "manual"
                  ? "O saldo projetado considera a ocorrencia aberta. O saldo real so muda depois da quitacao."
                  : "O saldo real e o projetado tendem a convergir no vencimento, salvo falha na liquidacao automatica."}
              </p>
            </div>
          </div>
        </div>

        <label className={`${fieldLabelClass} surface-panel rounded-[28px] p-4 sm:p-5`}>
          <span>Observacoes</span>
          <Textarea
            value={form.notes}
            onChange={(event) => updateForm("notes", event.target.value)}
            placeholder="Regras internas, contexto do vencimento ou detalhes do contrato."
          />
          <p className={helperTextClass}>Espaco para excecoes, contratos ou combinacoes do ciclo.</p>
        </label>

        {error ? (
          <div className="rounded-[22px] border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 py-3 text-sm text-[var(--danger)]">
            {error}
          </div>
        ) : null}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-7 text-[var(--text-muted)]">
            Voce esta configurando o compromisso-base. As ocorrencias futuras e as quitacoes do ciclo serao derivadas desta regra.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            {onCancel ? (
              <Button type="button" variant="ghost" onClick={onCancel}>
                Cancelar
              </Button>
            ) : null}
            <Button type="button" variant="secondary" onClick={resetForm}>
              Limpar
            </Button>
            <Button type="submit">
              {initialCommitment ? "Salvar ajustes" : "Criar compromisso"}
            </Button>
          </div>
        </div>
      </form>
    </Panel>
  );
}
