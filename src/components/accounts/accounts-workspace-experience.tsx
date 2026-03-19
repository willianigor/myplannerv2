"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { useFinanceWorkspace } from "@/components/finance/finance-workspace-provider";
import { MetricCard } from "@/components/finance/metric-card";
import { SectionHeading } from "@/components/finance/section-heading";
import { SplitBars } from "@/components/finance/split-bars";
import { Badge } from "@/components/ui/badge";
import { Button, buttonStyles } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Panel } from "@/components/ui/panel";
import { Textarea } from "@/components/ui/textarea";
import { AccountSummaryCard } from "@/components/accounts/account-summary-card";

type AccountFormState = {
  name: string;
  institution: string;
  balance: string;
  available: string;
  note: string;
};

function buildAccountFormState() {
  return {
    name: "",
    institution: "",
    balance: "",
    available: "",
    note: "",
  };
}

export function AccountsWorkspaceExperience() {
  const { snapshot, saveAccount } = useFinanceWorkspace();
  const [selectedAccountId, setSelectedAccountId] = useState(snapshot.accounts[0]?.id ?? "");
  const [form, setForm] = useState<AccountFormState>(buildAccountFormState());

  const selectedAccount =
    snapshot.accounts.find((account) => account.id === selectedAccountId) ?? snapshot.accounts[0] ?? null;

  useEffect(() => {
    if (!selectedAccount) {
      return;
    }

    setForm({
      name: selectedAccount.name,
      institution: selectedAccount.institution,
      balance: String(selectedAccount.balance),
      available: String(selectedAccount.available),
      note: selectedAccount.note,
    });
  }, [selectedAccount]);

  const summary = useMemo(() => {
    const liquidity = snapshot.accounts
      .filter((account) => account.kind === "checking" || account.kind === "savings" || account.kind === "cash")
      .reduce((total, account) => total + account.available, 0);
    const invested = snapshot.accounts
      .filter((account) => account.kind === "investment")
      .reduce((total, account) => total + account.balance, 0);

    return [
      {
        id: "accounts-liquidity",
        label: "Caixa disponivel",
        value: liquidity,
        delta: "contas operacionais",
        helper: "Saldo disponivel entre conta principal, reserva e caixa.",
        tone: "positive" as const,
      },
      {
        id: "accounts-invested",
        label: "Investido",
        value: invested,
        delta: "medio prazo",
        helper: "Capital fora da operacao imediata.",
        tone: "neutral" as const,
      },
      {
        id: "accounts-monitored",
        label: "Contas monitoradas",
        value: snapshot.accounts.length,
        displayValue: String(snapshot.accounts.length),
        delta: "na carteira atual",
        helper: "Edite aqui saldo, disponivel e dados base de cada conta.",
        tone: "neutral" as const,
      },
    ];
  }, [snapshot.accounts]);

  const allocation = useMemo(() => {
    const total = snapshot.accounts.reduce((sum, account) => sum + Math.max(account.balance, 0), 0);

    return snapshot.accounts.map((account) => ({
      id: account.id,
      label: account.name,
      value: account.balance,
      share: total > 0 ? (Math.max(account.balance, 0) / total) * 100 : 0,
      change: account.institution,
      color: account.color,
    }));
  }, [snapshot.accounts]);

  function updateForm<K extends keyof AccountFormState>(field: K, value: AccountFormState[K]) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function handleSubmit() {
    if (!selectedAccount) {
      return;
    }

    saveAccount({
      ...selectedAccount,
      name: form.name.trim() || selectedAccount.name,
      institution: form.institution.trim() || selectedAccount.institution,
      balance: Number(form.balance || 0),
      available: Number(form.available || 0),
      note: form.note.trim() || selectedAccount.note,
    });
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Contas"
        title="Saldos, caixa e ajustes."
        description="Aqui voce ajusta o dinheiro em caixa, o saldo disponivel e os dados base das contas. Para entradas ou saidas previstas do mes, use Lancamentos."
        actions={
          <Link href="/transactions" className={buttonStyles()}>
            Registrar entrada ou saida
          </Link>
        }
      />

      <section className="grid gap-4 md:grid-cols-3">
        {summary.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
        <Panel tone="soft" className="space-y-5">
          <SectionHeading
            eyebrow="Contas da carteira"
            title="Selecione uma conta para ajustar."
            description="Os valores salvos aqui atualizam imediatamente a leitura do app."
          />
          <div className="grid gap-4 lg:grid-cols-2">
            {snapshot.accounts.map((account) => (
              <button
                key={account.id}
                type="button"
                onClick={() => setSelectedAccountId(account.id)}
                className={`w-full min-w-0 rounded-[26px] text-left transition ${
                  selectedAccount?.id === account.id ? "ring-2 ring-[var(--ring)]" : ""
                }`}
              >
                <AccountSummaryCard account={account} />
              </button>
            ))}
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel className="space-y-5">
            <SectionHeading
              eyebrow="Editar conta"
              title={selectedAccount ? selectedAccount.name : "Selecione uma conta"}
              description="Use este painel para corrigir caixa, reserva, saldo disponivel ou dados cadastrais."
            />

            {selectedAccount ? (
              <div className="space-y-5">
                <div className="flex flex-wrap gap-2">
                  <Badge>{selectedAccount.institution}</Badge>
                  <Badge tone="positive">Ajuste imediato</Badge>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                    <span>Nome</span>
                    <Input value={form.name} onChange={(event) => updateForm("name", event.target.value)} />
                  </label>
                  <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                    <span>Instituicao</span>
                    <Input
                      value={form.institution}
                      onChange={(event) => updateForm("institution", event.target.value)}
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                    <span>Saldo atual</span>
                    <Input
                      type="number"
                      step="0.01"
                      value={form.balance}
                      onChange={(event) => updateForm("balance", event.target.value)}
                    />
                  </label>
                  <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                    <span>Disponivel agora</span>
                    <Input
                      type="number"
                      step="0.01"
                      value={form.available}
                      onChange={(event) => updateForm("available", event.target.value)}
                    />
                  </label>
                </div>

                <label className="space-y-2.5 text-sm text-[var(--text-primary)]">
                  <span>Observacao</span>
                  <Textarea value={form.note} onChange={(event) => updateForm("note", event.target.value)} />
                </label>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm leading-6 text-[var(--text-muted)]">
                    Para ajustar dinheiro que ainda vai entrar ou sair no mes, use Lancamentos com status planejado.
                  </p>
                  <Button onClick={handleSubmit}>Salvar conta</Button>
                </div>
              </div>
            ) : null}
          </Panel>

          <Panel tone="inset" className="space-y-5">
            <SectionHeading
              eyebrow="Distribuicao"
              title="Composicao das contas."
              description="Leitura simples da participacao de cada conta no bloco atual."
            />
            <SplitBars items={allocation} />
          </Panel>
        </div>
      </section>
    </div>
  );
}
