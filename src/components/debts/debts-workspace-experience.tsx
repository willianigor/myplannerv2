"use client";

import { useEffect, useMemo, useState } from "react";

import { useFinanceWorkspace } from "@/components/finance/finance-workspace-provider";
import { MetricCard } from "@/components/finance/metric-card";
import { MilestoneList } from "@/components/finance/milestone-list";
import { RecommendationStack } from "@/components/finance/recommendation-stack";
import { SectionHeading } from "@/components/finance/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { Textarea } from "@/components/ui/textarea";
import { DebtSummaryCard } from "@/components/debts/debt-summary-card";

type DebtFormState = {
  name: string;
  lender: string;
  balance: string;
  monthlyPayment: string;
  interestRate: string;
  payoffMonths: string;
  strategy: string;
};

export function DebtsWorkspaceExperience() {
  const { snapshot, saveDebt } = useFinanceWorkspace();
  const [selectedDebtId, setSelectedDebtId] = useState(snapshot.debts[0]?.id ?? "");
  const [form, setForm] = useState<DebtFormState>({
    name: "",
    lender: "",
    balance: "",
    monthlyPayment: "",
    interestRate: "",
    payoffMonths: "",
    strategy: "",
  });

  const selectedDebt =
    snapshot.debts.find((debt) => debt.id === selectedDebtId) ?? snapshot.debts[0] ?? null;

  useEffect(() => {
    if (!selectedDebt) {
      return;
    }

    setForm({
      name: selectedDebt.name,
      lender: selectedDebt.lender,
      balance: String(selectedDebt.balance),
      monthlyPayment: String(selectedDebt.monthlyPayment),
      interestRate: String(selectedDebt.interestRate),
      payoffMonths: String(selectedDebt.payoffMonths),
      strategy: selectedDebt.strategy,
    });
  }, [selectedDebt]);

  const summary = useMemo(() => {
    const totalBalance = snapshot.debts.reduce((total, debt) => total + debt.balance, 0);
    const monthlyPayment = snapshot.debts.reduce((total, debt) => total + debt.monthlyPayment, 0);
    const averageInterest =
      snapshot.debts.length > 0
        ? snapshot.debts.reduce((total, debt) => total + debt.interestRate, 0) / snapshot.debts.length
        : 0;

    return [
      {
        id: "debts-balance",
        label: "Saldo total",
        value: totalBalance,
        delta: "dividas ativas",
        helper: "Valor total ainda aberto nas operacoes financiadas.",
        tone: "warning" as const,
      },
      {
        id: "debts-payment",
        label: "Parcela mensal",
        value: monthlyPayment,
        delta: "pressao recorrente",
        helper: "Soma das parcelas que pressionam o caixa do mes.",
        tone: "warning" as const,
      },
      {
        id: "debts-interest",
        label: "Juros medios",
        value: averageInterest,
        displayValue: `${averageInterest.toFixed(2).replace(".", ",")}% a.m.`,
        delta: "media simples",
        helper: "Leitura resumida do custo atual das linhas em aberto.",
        tone: "neutral" as const,
      },
    ];
  }, [snapshot.debts]);

  function updateForm<K extends keyof DebtFormState>(field: K, value: DebtFormState[K]) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function handleSubmit() {
    if (!selectedDebt) {
      return;
    }

    const interestRate = Number(form.interestRate || 0);
    const payoffMonths = Number(form.payoffMonths || 0);

    saveDebt({
      ...selectedDebt,
      name: form.name.trim() || selectedDebt.name,
      lender: form.lender.trim() || selectedDebt.lender,
      balance: Number(form.balance || 0),
      monthlyPayment: Number(form.monthlyPayment || 0),
      interestRate,
      payoffMonths,
      strategy: form.strategy.trim() || selectedDebt.strategy,
      health:
        interestRate >= 1.25 || payoffMonths >= 24
          ? "critical"
          : interestRate >= 0.8 || payoffMonths >= 12
            ? "attention"
            : "stable",
    });
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Dividas"
        title="Dividas e ajustes."
        description="Aqui voce altera saldo, parcela, juros e estrategia de cada divida. A leitura da pressao mensal e do custo medio e atualizada na hora."
      />

      <section className="grid gap-4 md:grid-cols-3">
        {summary.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.04fr_0.96fr]">
        <Panel tone="soft" className="space-y-5">
          <SectionHeading
            eyebrow="Operacoes"
            title="Selecione uma divida para editar."
            description="Ajuste aqui os valores principais da linha e a estrategia de acompanhamento."
          />
          <div className="grid gap-4">
            {snapshot.debts.map((debt) => (
              <button
                key={debt.id}
                type="button"
                onClick={() => setSelectedDebtId(debt.id)}
                className={`w-full min-w-0 rounded-[26px] text-left transition ${
                  selectedDebt?.id === debt.id ? "ring-2 ring-[var(--ring)]" : ""
                }`}
              >
                <DebtSummaryCard debt={debt} />
              </button>
            ))}
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel className="space-y-5">
            <SectionHeading
              eyebrow="Editar divida"
              title={selectedDebt ? selectedDebt.name : "Selecione uma divida"}
              description="Corrija o saldo, a parcela ou a estrategia sem sair do contexto da divida."
            />

            {selectedDebt ? (
              <div className="space-y-5">
                <div className="flex flex-wrap gap-2">
                  <Badge>{selectedDebt.lender}</Badge>
                  <Badge tone="warning">Ajuste imediato</Badge>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                    <span>Nome</span>
                    <Input value={form.name} onChange={(event) => updateForm("name", event.target.value)} />
                  </label>
                  <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                    <span>Credor</span>
                    <Input value={form.lender} onChange={(event) => updateForm("lender", event.target.value)} />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                    <span>Saldo da divida</span>
                    <Input type="number" step="0.01" value={form.balance} onChange={(event) => updateForm("balance", event.target.value)} />
                  </label>
                  <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                    <span>Parcela mensal</span>
                    <Input
                      type="number"
                      step="0.01"
                      value={form.monthlyPayment}
                      onChange={(event) => updateForm("monthlyPayment", event.target.value)}
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                    <span>Juros ao mes</span>
                    <Input
                      type="number"
                      step="0.01"
                      value={form.interestRate}
                      onChange={(event) => updateForm("interestRate", event.target.value)}
                    />
                  </label>
                  <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                    <span>Prazo restante</span>
                    <Input
                      type="number"
                      step="1"
                      value={form.payoffMonths}
                      onChange={(event) => updateForm("payoffMonths", event.target.value)}
                    />
                  </label>
                </div>

                <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                  <span>Estrategia</span>
                  <Textarea value={form.strategy} onChange={(event) => updateForm("strategy", event.target.value)} />
                </label>

                <div className="flex justify-end">
                  <Button onClick={handleSubmit}>Salvar divida</Button>
                </div>
              </div>
            ) : null}
          </Panel>

          <Panel tone="inset" className="space-y-5">
            <SectionHeading eyebrow="Apoio" title="Marcos e recomendacoes." />
            <MilestoneList items={snapshot.milestones} />
            <RecommendationStack items={snapshot.recommendations} />
          </Panel>
        </div>
      </section>
    </div>
  );
}
