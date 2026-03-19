"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { useFinanceWorkspace } from "@/components/finance/finance-workspace-provider";
import { MetricCard } from "@/components/finance/metric-card";
import { ScheduleList } from "@/components/finance/schedule-list";
import { SectionHeading } from "@/components/finance/section-heading";
import { TransactionList } from "@/components/finance/transaction-list";
import { Badge } from "@/components/ui/badge";
import { Button, buttonStyles } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { CardSummaryCard } from "@/components/cards/card-summary-card";

type CardFormState = {
  name: string;
  issuer: string;
  brand: string;
  limit: string;
  used: string;
  dueDate: string;
  closingDate: string;
  minimumDue: string;
  rewardsLabel: string;
};

export function CardsWorkspaceExperience() {
  const { snapshot, transactions, scheduledItems, saveCard, deleteCard } = useFinanceWorkspace();
  const [selectedCardId, setSelectedCardId] = useState(snapshot.cards[0]?.id ?? "");
  const [form, setForm] = useState<CardFormState>({
    name: "",
    issuer: "",
    brand: "",
    limit: "",
    used: "",
    dueDate: "",
    closingDate: "",
    minimumDue: "",
    rewardsLabel: "",
  });

  const selectedCard =
    snapshot.cards.find((card) => card.id === selectedCardId) ?? snapshot.cards[0] ?? null;

  useEffect(() => {
    if (!selectedCard) {
      return;
    }

    setForm({
      name: selectedCard.name,
      issuer: selectedCard.issuer,
      brand: selectedCard.brand,
      limit: String(selectedCard.limit),
      used: String(selectedCard.used),
      dueDate: selectedCard.dueDate,
      closingDate: selectedCard.closingDate,
      minimumDue: String(selectedCard.minimumDue),
      rewardsLabel: selectedCard.rewardsLabel,
    });
  }, [selectedCard]);

  const summary = useMemo(() => {
    const used = snapshot.cards.reduce((total, card) => total + card.used, 0);
    const available = snapshot.cards.reduce((total, card) => total + card.available, 0);
    const minimum = snapshot.cards.reduce((total, card) => total + card.minimumDue, 0);

    return [
      {
        id: "cards-used",
        label: "Uso consolidado",
        value: used,
        delta: "na carteira atual",
        helper: "Total ja consumido nos cartoes ativos.",
        tone: "warning" as const,
      },
      {
        id: "cards-available",
        label: "Limite disponivel",
        value: available,
        delta: "espaco restante",
        helper: "Capacidade ainda disponivel antes dos proximos fechamentos.",
        tone: "positive" as const,
      },
      {
        id: "cards-minimum",
        label: "Pagamento minimo",
        value: minimum,
        delta: "referencia de risco",
        helper: "Leitura simples do minimo somado da carteira.",
        tone: "neutral" as const,
      },
    ];
  }, [snapshot.cards]);

  const recentCardTransactions = useMemo(
    () => transactions.filter((transaction) => Boolean(transaction.cardId)).slice(0, 6),
    [transactions],
  );

  const cardSchedule = useMemo(
    () => scheduledItems.filter((item) => item.source === "Cartao").slice(0, 4),
    [scheduledItems],
  );

  function updateForm<K extends keyof CardFormState>(field: K, value: CardFormState[K]) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function handleSubmit() {
    if (!selectedCard) {
      return;
    }

    const limit = Number(form.limit || 0);
    const used = Number(form.used || 0);
    const utilization = limit > 0 ? (used / limit) * 100 : 0;

    saveCard({
      ...selectedCard,
      name: form.name.trim() || selectedCard.name,
      issuer: form.issuer.trim() || selectedCard.issuer,
      brand: form.brand.trim() || selectedCard.brand,
      limit,
      used,
      available: Math.max(limit - used, 0),
      dueDate: form.dueDate || selectedCard.dueDate,
      closingDate: form.closingDate || selectedCard.closingDate,
      minimumDue: Number(form.minimumDue || 0),
      rewardsLabel: form.rewardsLabel.trim() || selectedCard.rewardsLabel,
      utilization,
      health: utilization >= 80 ? "critical" : utilization >= 45 ? "attention" : "healthy",
    });
  }

  function handleDelete() {
    if (!selectedCard) {
      return;
    }

    deleteCard(selectedCard.id);
    const fallback = snapshot.cards.find((card) => card.id !== selectedCard.id);
    setSelectedCardId(fallback?.id ?? "");
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Cartoes"
        title="Cartoes, limites e ajustes."
        description="Aqui voce edita limite, uso, vencimento e dados dos cartoes. Para entradas ou saidas do mes, continue usando Lancamentos."
        actions={
          <Link href="/transactions" className={buttonStyles()}>
            Ir para lancamentos
          </Link>
        }
      />

      <section className="grid gap-4 md:grid-cols-3">
        {summary.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.04fr_0.96fr]">
        <Panel tone="soft" className="space-y-5">
          <SectionHeading
            eyebrow="Carteira atual"
            title="Selecione um cartao para editar."
            description="Os ajustes salvos aqui atualizam imediatamente a leitura da carteira."
          />
          <div className="grid gap-4">
            {snapshot.cards.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => setSelectedCardId(card.id)}
                className={`w-full min-w-0 rounded-[26px] text-left transition ${
                  selectedCard?.id === card.id ? "ring-2 ring-[var(--ring)]" : ""
                }`}
              >
                <CardSummaryCard card={card} />
              </button>
            ))}
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel className="space-y-5">
            <SectionHeading
              eyebrow="Editar cartao"
              title={selectedCard ? selectedCard.name : "Selecione um cartao"}
              description="Ajuste os dados do plastico, o uso atual e a configuracao de vencimento."
            />

            {selectedCard ? (
              <div className="space-y-5">
                <div className="flex flex-wrap gap-2">
                  <Badge>{selectedCard.issuer}</Badge>
                  <Badge tone="positive">Edicao imediata</Badge>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                    <span>Nome</span>
                    <Input value={form.name} onChange={(event) => updateForm("name", event.target.value)} />
                  </label>
                  <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                    <span>Emissor</span>
                    <Input value={form.issuer} onChange={(event) => updateForm("issuer", event.target.value)} />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                    <span>Bandeira</span>
                    <Input value={form.brand} onChange={(event) => updateForm("brand", event.target.value)} />
                  </label>
                  <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                    <span>Beneficio</span>
                    <Input
                      value={form.rewardsLabel}
                      onChange={(event) => updateForm("rewardsLabel", event.target.value)}
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                    <span>Limite</span>
                    <Input type="number" step="0.01" value={form.limit} onChange={(event) => updateForm("limit", event.target.value)} />
                  </label>
                  <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                    <span>Uso atual</span>
                    <Input type="number" step="0.01" value={form.used} onChange={(event) => updateForm("used", event.target.value)} />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                    <span>Fecha em</span>
                    <Input type="date" value={form.closingDate} onChange={(event) => updateForm("closingDate", event.target.value)} />
                  </label>
                  <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                    <span>Vence em</span>
                    <Input type="date" value={form.dueDate} onChange={(event) => updateForm("dueDate", event.target.value)} />
                  </label>
                  <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                    <span>Pagamento minimo</span>
                    <Input
                      type="number"
                      step="0.01"
                      value={form.minimumDue}
                      onChange={(event) => updateForm("minimumDue", event.target.value)}
                    />
                  </label>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm leading-6 text-[var(--text-muted)]">
                    Excluir remove o cartao da carteira atual e desvincula as referencias futuras associadas a ele.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Button variant="ghost" onClick={handleDelete}>
                      Excluir cartao
                    </Button>
                    <Button onClick={handleSubmit}>Salvar cartao</Button>
                  </div>
                </div>
              </div>
            ) : null}
          </Panel>

          <Panel tone="inset" className="space-y-5">
            <SectionHeading eyebrow="Leitura rapida" title="Movimentos e vencimentos." />
            <TransactionList items={recentCardTransactions} />
            {cardSchedule.length > 0 ? <ScheduleList items={cardSchedule} /> : null}
          </Panel>
        </div>
      </section>
    </div>
  );
}
