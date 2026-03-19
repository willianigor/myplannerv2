"use client";

import { useState } from "react";

import {
  getRecurringCommitmentDisplayStatus,
} from "@/domain/recurring-engine";
import type {
  RecurringCommitment,
  RecurringCommitmentStatus,
  RecurringFrequency,
  RecurringPaymentMode,
} from "@/domain/types";
import {
  getRecurringCommitmentKindLabel,
  getRecurringCommitmentStatusLabel,
  getRecurringFrequencyLabel,
  getRecurringOccurrenceStatusLabel,
  getRecurringPaymentModeLabel,
  recurringCommitmentStatusToneMap,
  recurringOccurrenceToneMap,
  recurringPaymentModeToneMap,
} from "@/domain/presenters";
import { useFinanceWorkspace } from "@/components/finance/finance-workspace-provider";
import { MetricCard } from "@/components/finance/metric-card";
import { SectionHeading } from "@/components/finance/section-heading";
import { RecurrenceForm } from "@/components/recurrences/recurrence-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable, DataTableHeader, DataTableRow } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Panel } from "@/components/ui/panel";
import { Select } from "@/components/ui/select";
import { formatCurrency, formatLongDate, formatShortDate } from "@/lib/formatters";

type CommitmentFilterStatus = "all" | RecurringCommitmentStatus;
type CommitmentFilterMode = "all" | RecurringPaymentMode;
type CommitmentFilterFrequency = "all" | RecurringFrequency;
type CommitmentFilterDuration = "all" | "indefinite" | "determined";
type CommitmentFilterKind =
  | "all"
  | RecurringCommitment["kind"];

function getSettlementActionLabel(mode: RecurringPaymentMode) {
  return mode === "automatic" ? "Confirmar liquidacao" : "Registrar quitacao";
}

export function RecurrencesExperience() {
  const {
    snapshot,
    recurringCommitments,
    recurringOccurrences,
    recurrencesSummary,
    saveRecurringCommitment,
    pauseRecurringCommitment,
    resumeRecurringCommitment,
    closeRecurringCommitment,
    deleteRecurringCommitment,
    markOccurrencePaid,
    ignoreOccurrence,
    getCommitmentOccurrences,
  } = useFinanceWorkspace();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<CommitmentFilterStatus>("all");
  const [modeFilter, setModeFilter] = useState<CommitmentFilterMode>("all");
  const [frequencyFilter, setFrequencyFilter] = useState<CommitmentFilterFrequency>("all");
  const [durationFilter, setDurationFilter] = useState<CommitmentFilterDuration>("all");
  const [kindFilter, setKindFilter] = useState<CommitmentFilterKind>("all");
  const [selectedCommitmentId, setSelectedCommitmentId] = useState(recurringCommitments[0]?.id ?? "");
  const [editorMode, setEditorMode] = useState<"new" | "edit" | null>(null);

  function getOpenIssue(commitmentId: string) {
    return recurringOccurrences.find(
      (occurrence) =>
        occurrence.recurringCommitmentId === commitmentId &&
        occurrence.isCurrentMonth &&
        (occurrence.status === "pending" || occurrence.status === "failed"),
    );
  }

  const filteredCommitments = recurringCommitments
    .filter((commitment) => {
      const status = getRecurringCommitmentDisplayStatus(
        commitment,
        recurringOccurrences,
        snapshot.currentDate,
      );

      if (statusFilter !== "all" && status !== statusFilter) {
        return false;
      }

      if (modeFilter !== "all" && commitment.paymentMode !== modeFilter) {
        return false;
      }

      if (frequencyFilter !== "all" && commitment.frequency !== frequencyFilter) {
        return false;
      }

      if (durationFilter === "indefinite" && commitment.endType !== "indefinite") {
        return false;
      }

      if (durationFilter === "determined" && commitment.endType === "indefinite") {
        return false;
      }

      if (kindFilter !== "all" && commitment.kind !== kindFilter) {
        return false;
      }

      if (!query.trim()) {
        return true;
      }

      const normalizedQuery = query.toLowerCase();

      return [
        commitment.name,
        commitment.description,
        commitment.category,
        commitment.merchant,
        commitment.accountName,
        commitment.cardName,
      ].some((field) => field?.toLowerCase().includes(normalizedQuery));
    })
    .sort((left, right) => left.name.localeCompare(right.name));

  const selectedCommitment =
    filteredCommitments.find((commitment) => commitment.id === selectedCommitmentId) ??
    filteredCommitments[0] ??
    null;

  const selectedOccurrenceData = selectedCommitment
    ? getCommitmentOccurrences(selectedCommitment.id)
    : { upcoming: [], settled: [], status: "active" as RecurringCommitmentStatus };

  const selectedOpenOccurrence = selectedCommitment
    ? getOpenIssue(selectedCommitment.id)
    : undefined;

  function handleSubmit(commitment: RecurringCommitment) {
    saveRecurringCommitment(commitment);
    setSelectedCommitmentId(commitment.id);
    setEditorMode(null);
  }

  return (
    <div className="space-y-8">
      <section className="grid gap-5 md:grid-cols-2 2xl:grid-cols-4">
        {recurrencesSummary.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.14fr_0.86fr]">
        <div className="space-y-6">
          <Panel tone="inset" className="space-y-6">
            <SectionHeading
              eyebrow="Gestao recorrente"
              title="Compromissos ativos e ciclos recentes."
              description="Cadastros-base que geram ocorrencias ao longo do tempo e, quando liquidados, alimentam os lancamentos consolidados do app."
              action={
                <Button size="sm" onClick={() => setEditorMode("new")}>
                  Novo compromisso
                </Button>
              }
            />

            <div className="surface-panel rounded-[28px] p-4 sm:p-5">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[1.2fr_repeat(5,minmax(0,0.75fr))]">
                <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                  <span>Buscar</span>
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Nome, fornecedor, categoria ou conta"
                  />
                </label>

                <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                  <span>Status</span>
                  <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as CommitmentFilterStatus)}>
                    <option value="all">Todos</option>
                    <option value="active">Ativas</option>
                    <option value="paused">Pausadas</option>
                    <option value="closed">Encerradas</option>
                    <option value="completed">Concluidas</option>
                  </Select>
                </label>

                <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                  <span>Modo</span>
                  <Select value={modeFilter} onChange={(event) => setModeFilter(event.target.value as CommitmentFilterMode)}>
                    <option value="all">Todos</option>
                    <option value="manual">Manuais</option>
                    <option value="automatic">Automaticas</option>
                  </Select>
                </label>

                <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                  <span>Frequencia</span>
                  <Select
                    value={frequencyFilter}
                    onChange={(event) => setFrequencyFilter(event.target.value as CommitmentFilterFrequency)}
                  >
                    <option value="all">Todas</option>
                    <option value="monthly">Mensal</option>
                    <option value="quarterly">Trimestral</option>
                    <option value="semiannual">Semestral</option>
                    <option value="annual">Anual</option>
                    <option value="custom">Personalizada</option>
                  </Select>
                </label>

                <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                  <span>Duracao</span>
                  <Select
                    value={durationFilter}
                    onChange={(event) => setDurationFilter(event.target.value as CommitmentFilterDuration)}
                  >
                    <option value="all">Todas</option>
                    <option value="indefinite">Indeterminadas</option>
                    <option value="determined">Determinadas</option>
                  </Select>
                </label>

                <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                  <span>Tipo</span>
                  <Select value={kindFilter} onChange={(event) => setKindFilter(event.target.value as CommitmentFilterKind)}>
                    <option value="all">Todos</option>
                    <option value="fixed-expense">Despesa fixa</option>
                    <option value="subscription">Assinatura</option>
                    <option value="periodic-charge">Cobranca periodica</option>
                    <option value="tax">Imposto</option>
                    <option value="utility">Conta de consumo</option>
                    <option value="service">Servico recorrente</option>
                  </Select>
                </label>
              </div>
            </div>

            {filteredCommitments.length === 0 ? (
              <EmptyState
                title="Nenhum compromisso encontrado."
                description="Ajuste os filtros ou crie um novo compromisso para preencher este centro de gestao."
                action={<Button onClick={() => setEditorMode("new")}>Criar compromisso</Button>}
              />
            ) : (
              <>
                <div className="space-y-3 lg:hidden">
                  {filteredCommitments.map((commitment) => {
                    const { upcoming, status } = getCommitmentOccurrences(commitment.id);
                    const nextOccurrence = upcoming[0];
                    const activeIssue = getOpenIssue(commitment.id);

                    return (
                      <button
                        key={commitment.id}
                        type="button"
                        onClick={() => {
                          setSelectedCommitmentId(commitment.id);
                          setEditorMode(null);
                        }}
                        className={`surface-soft w-full rounded-[26px] px-5 py-4 text-left ${
                          selectedCommitment?.id === commitment.id ? "ring-2 ring-[var(--ring)]" : ""
                        }`}
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-medium text-[var(--text-primary)]">{commitment.name}</p>
                          <Badge tone={recurringCommitmentStatusToneMap[status]}>
                            {getRecurringCommitmentStatusLabel(status)}
                          </Badge>
                          {activeIssue ? (
                            <Badge tone={recurringOccurrenceToneMap[activeIssue.displayStatus]}>
                              {getRecurringOccurrenceStatusLabel(activeIssue.displayStatus)}
                            </Badge>
                          ) : null}
                        </div>
                        <p className="mt-3 text-sm leading-6 text-[var(--text-muted)]">
                          {commitment.merchant} / {commitment.category}
                        </p>
                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          <Badge tone={recurringPaymentModeToneMap[commitment.paymentMode]}>
                            {getRecurringPaymentModeLabel(commitment.paymentMode)}
                          </Badge>
                          <Badge>{getRecurringFrequencyLabel(commitment.frequency)}</Badge>
                          <Badge>{nextOccurrence ? formatShortDate(nextOccurrence.dueDate) : "Sem proximo ciclo"}</Badge>
                        </div>
                        <div className="mt-4 flex items-center justify-between">
                          <p className="text-sm text-[var(--text-muted)]">
                            {nextOccurrence ? `Proxima ocorrencia: ${formatLongDate(nextOccurrence.dueDate)}` : "Sem novos ciclos"}
                          </p>
                          <p className="font-medium text-[var(--text-primary)]">{formatCurrency(commitment.amount)}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <DataTable className="hidden lg:block">
                  <DataTableHeader
                    className="grid-cols-[minmax(0,1.55fr)_0.95fr_0.8fr_0.85fr_0.8fr_1fr]"
                    columns={["Compromisso base", "Proxima ocorrencia", "Execucao", "Situacao", "Valor base", "Acoes"]}
                  />
                  {filteredCommitments.map((commitment) => {
                    const { upcoming, status } = getCommitmentOccurrences(commitment.id);
                    const nextOccurrence = upcoming[0];
                    const activeIssue = getOpenIssue(commitment.id);

                    return (
                      <DataTableRow
                        key={commitment.id}
                        className={`grid-cols-[minmax(0,1.55fr)_0.95fr_0.8fr_0.85fr_0.8fr_1fr] ${
                          selectedCommitment?.id === commitment.id ? "bg-[var(--surface-soft)]" : "hover:bg-[var(--surface-soft)]"
                        }`}
                      >
                        <button
                          type="button"
                          className="min-w-0 text-left"
                          onClick={() => {
                            setSelectedCommitmentId(commitment.id);
                            setEditorMode(null);
                          }}
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-medium text-[var(--text-primary)]">{commitment.name}</p>
                            <Badge>{getRecurringCommitmentKindLabel(commitment.kind)}</Badge>
                            <Badge>{getRecurringFrequencyLabel(commitment.frequency)}</Badge>
                          </div>
                          <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
                            {commitment.merchant} / {commitment.category} / {commitment.accountName}
                            {commitment.cardName ? ` / ${commitment.cardName}` : ""}
                          </p>
                        </button>

                        <div className="text-sm text-[var(--text-primary)]">
                          {nextOccurrence ? formatLongDate(nextOccurrence.dueDate) : "Sem novo ciclo"}
                        </div>

                        <div>
                          <Badge tone={recurringPaymentModeToneMap[commitment.paymentMode]}>
                            {getRecurringPaymentModeLabel(commitment.paymentMode)}
                          </Badge>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <Badge tone={recurringCommitmentStatusToneMap[status]}>
                            {getRecurringCommitmentStatusLabel(status)}
                          </Badge>
                          {activeIssue ? (
                            <Badge tone={recurringOccurrenceToneMap[activeIssue.displayStatus]}>
                              {getRecurringOccurrenceStatusLabel(activeIssue.displayStatus)}
                            </Badge>
                          ) : null}
                        </div>

                        <div className="text-right text-sm font-medium text-[var(--text-primary)]">
                          {formatCurrency(commitment.amount)}
                        </div>

                        <div className="flex flex-wrap justify-end gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setSelectedCommitmentId(commitment.id);
                              setEditorMode("edit");
                            }}
                          >
                            Editar
                          </Button>
                          {status === "active" ? (
                            <Button size="sm" variant="secondary" onClick={() => pauseRecurringCommitment(commitment.id)}>
                              Pausar
                            </Button>
                          ) : status === "paused" ? (
                            <Button size="sm" variant="secondary" onClick={() => resumeRecurringCommitment(commitment.id)}>
                              Reativar
                            </Button>
                          ) : null}
                        </div>
                      </DataTableRow>
                    );
                  })}
                </DataTable>
              </>
            )}
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel className="space-y-5">
            <SectionHeading
              eyebrow="Compromisso base"
              title={selectedCommitment ? selectedCommitment.name : "Selecione um compromisso"}
              description={
                selectedCommitment
                  ? selectedCommitment.description || "Cadastro principal que organiza valor, frequencia, vigencia e forma de quitacao deste compromisso."
                  : "Escolha um compromisso na lista para acompanhar ocorrencias, quitacoes e a situacao do ciclo atual."
              }
              action={
                selectedCommitment ? (
                  <Button size="sm" variant="secondary" onClick={() => setEditorMode("edit")}>
                    Editar
                  </Button>
                ) : null
              }
            />

            {selectedCommitment ? (
              <div className="space-y-5">
                <div className="surface-inset rounded-[28px] p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={recurringCommitmentStatusToneMap[selectedOccurrenceData.status]}>
                      {getRecurringCommitmentStatusLabel(selectedOccurrenceData.status)}
                    </Badge>
                    <Badge tone={recurringPaymentModeToneMap[selectedCommitment.paymentMode]}>
                      {getRecurringPaymentModeLabel(selectedCommitment.paymentMode)}
                    </Badge>
                    <Badge>{getRecurringFrequencyLabel(selectedCommitment.frequency)}</Badge>
                    <Badge>{getRecurringCommitmentKindLabel(selectedCommitment.kind)}</Badge>
                    <Badge>
                      {selectedCommitment.endType === "indefinite" ? "Indeterminada" : "Com prazo"}
                    </Badge>
                  </div>

                  <p className="mt-4 text-sm leading-6 text-[var(--text-muted)]">
                    Este cadastro-base define como cada ocorrencia do ciclo nasce e de que forma a quitacao correspondente entra no fluxo de lancamentos.
                  </p>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-[22px] bg-[var(--surface-elevated)] px-4 py-4">
                      <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">Valor padrao</p>
                      <p className="mt-2 font-display text-3xl text-[var(--text-primary)]">
                        {formatCurrency(selectedCommitment.amount)}
                      </p>
                    </div>
                    <div className="rounded-[22px] bg-[var(--surface-elevated)] px-4 py-4">
                      <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">Proxima ocorrencia</p>
                      <p className="mt-2 text-lg font-medium text-[var(--text-primary)]">
                        {selectedOccurrenceData.upcoming[0]
                          ? formatLongDate(selectedOccurrenceData.upcoming[0].dueDate)
                          : "Sem novo ciclo"}
                      </p>
                    </div>
                    <div className="rounded-[22px] bg-[var(--surface-elevated)] px-4 py-4">
                      <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">Conta de impacto</p>
                      <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
                        {selectedCommitment.accountName}
                        {selectedCommitment.cardName ? ` / ${selectedCommitment.cardName}` : ""}
                      </p>
                    </div>
                    <div className="rounded-[22px] bg-[var(--surface-elevated)] px-4 py-4">
                      <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">Vigencia</p>
                      <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
                        {selectedCommitment.endType === "indefinite"
                          ? "Indeterminada"
                          : selectedCommitment.endType === "until-date"
                            ? `Ate ${formatLongDate(selectedCommitment.endDate ?? snapshot.currentDate)}`
                            : `${selectedCommitment.maxOccurrences ?? 0} ocorrencias`}
                      </p>
                    </div>
                  </div>

                  {selectedOpenOccurrence ? (
                    <div className="mt-5 rounded-[22px] border border-[var(--border-strong)] bg-[var(--surface-elevated)] p-4">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-medium text-[var(--text-primary)]">Ocorrencia aberta do ciclo</p>
                            <Badge tone={recurringOccurrenceToneMap[selectedOpenOccurrence.displayStatus]}>
                              {getRecurringOccurrenceStatusLabel(selectedOpenOccurrence.displayStatus)}
                            </Badge>
                          </div>
                          <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
                            Vencimento em {formatLongDate(selectedOpenOccurrence.dueDate)} para {formatCurrency(selectedOpenOccurrence.expectedAmount)}. Ao liquidar esta ocorrencia, o lembrete sai da dashboard e o lancamento do ciclo e consolidado.
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {selectedOpenOccurrence.status === "pending" ? (
                            <Button variant="ghost" size="sm" onClick={() => ignoreOccurrence(selectedOpenOccurrence.id)}>
                              Ignorar neste ciclo
                            </Button>
                          ) : null}
                          <Button size="sm" onClick={() => markOccurrencePaid(selectedOpenOccurrence.id)}>
                            {getSettlementActionLabel(selectedCommitment.paymentMode)}
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  <div className="mt-5 flex flex-wrap gap-2">
                    {selectedOccurrenceData.status === "active" ? (
                      <Button variant="secondary" size="sm" onClick={() => pauseRecurringCommitment(selectedCommitment.id)}>
                        Pausar cadastro
                      </Button>
                    ) : selectedOccurrenceData.status === "paused" ? (
                      <Button variant="secondary" size="sm" onClick={() => resumeRecurringCommitment(selectedCommitment.id)}>
                        Reativar cadastro
                      </Button>
                    ) : null}
                    <Button variant="ghost" size="sm" onClick={() => closeRecurringCommitment(selectedCommitment.id)}>
                      Encerrar
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => deleteRecurringCommitment(selectedCommitment.id)}>
                      Excluir
                    </Button>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-[var(--text-muted)]">
                    Proximas ocorrencias
                  </p>
                  {selectedOccurrenceData.upcoming.length === 0 ? (
                    <EmptyState
                      title="Sem novas ocorrencias."
                      description="Este compromisso nao possui novos ciclos dentro da janela operacional atual."
                    />
                  ) : (
                    selectedOccurrenceData.upcoming.map((occurrence) => (
                      <div key={occurrence.id} className="surface-soft rounded-[22px] px-4 py-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-medium text-[var(--text-primary)]">
                                {formatLongDate(occurrence.dueDate)}
                              </p>
                              <Badge tone={recurringOccurrenceToneMap[occurrence.displayStatus]}>
                                {getRecurringOccurrenceStatusLabel(occurrence.displayStatus)}
                              </Badge>
                            </div>
                            <p className="mt-2 text-sm text-[var(--text-muted)]">
                              Referencia {occurrence.referencePeriod}
                            </p>
                          </div>
                          <p className="text-sm font-medium text-[var(--text-primary)]">
                            {formatCurrency(occurrence.expectedAmount)}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="space-y-3">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-[var(--text-muted)]">
                    Liquidacoes recentes
                  </p>
                  {selectedOccurrenceData.settled.length === 0 ? (
                    <EmptyState
                      title="Sem liquidacoes registradas."
                      description="Assim que algum ciclo for liquidado, as ultimas ocorrencias consolidadas aparecerao aqui."
                    />
                  ) : (
                    selectedOccurrenceData.settled.map((occurrence) => (
                      <div key={occurrence.id} className="surface-soft rounded-[22px] px-4 py-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-medium text-[var(--text-primary)]">
                                {formatLongDate(occurrence.dueDate)}
                              </p>
                              <Badge tone={recurringOccurrenceToneMap[occurrence.displayStatus]}>
                                {getRecurringOccurrenceStatusLabel(occurrence.displayStatus)}
                              </Badge>
                            </div>
                            <p className="mt-2 text-sm text-[var(--text-muted)]">
                              {occurrence.paidAt
                                ? `Liquidada em ${formatLongDate(occurrence.paidAt)}`
                                : "Consolidada automaticamente"}
                            </p>
                          </div>
                          <p className="text-sm font-medium text-[var(--text-primary)]">
                            {formatCurrency(occurrence.expectedAmount)}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <EmptyState
                title="Selecione um compromisso."
                description="Use a lista ao lado para abrir detalhes, revisar ciclos recentes e acessar as acoes operacionais."
              />
            )}
          </Panel>

          {(editorMode || !selectedCommitment) ? (
            <RecurrenceForm
              accounts={snapshot.accounts}
              cards={snapshot.cards}
              categories={snapshot.categoryOptions}
              currentDate={snapshot.currentDate}
              initialCommitment={editorMode === "edit" ? selectedCommitment : null}
              onSubmit={handleSubmit}
              onCancel={() => setEditorMode(null)}
            />
          ) : null}
        </div>
      </section>
    </div>
  );
}
