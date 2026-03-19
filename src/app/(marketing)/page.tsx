import Link from "next/link";

import { BrandMark } from "@/components/icons/app-icons";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { buttonStyles } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

const featurePillars = [
  "Controle fino de contas, gastos, metas e compromissos",
  "Arquitetura preparada para dados reais, auth e analytics",
  "Experiencia premium com foco em clareza e manutencao",
];

export default function MarketingPage() {
  return (
    <main className="hero-grid min-h-screen px-4 py-6 lg:px-6">
      <div className="surface-panel mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-[1520px] flex-col overflow-hidden rounded-[40px]">
        <header className="flex flex-col gap-6 border-b border-[var(--border)] px-6 py-6 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent)] text-white">
              <BrandMark className="h-6 w-6" />
            </div>
            <div>
              <p className="font-display text-2xl text-[var(--text-primary)]">{siteConfig.name}</p>
              <p className="text-sm text-[var(--text-muted)]">{siteConfig.tagline}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ThemeToggle />
            <Link href="/dashboard" className={buttonStyles({ variant: "secondary" })}>
              Ver dashboard
            </Link>
            <Link href="/dashboard" className={buttonStyles()}>
              Abrir ambiente demo
            </Link>
          </div>
        </header>

        <section className="grid flex-1 gap-8 px-6 py-10 lg:grid-cols-[1.15fr_0.85fr] lg:px-10 lg:py-14">
          <div className="fade-up self-center">
            <p className="text-[11px] uppercase tracking-[0.34em] text-[var(--text-muted)]">
              Sistema de planejamento financeiro
            </p>
            <h1 className="mt-4 max-w-4xl font-display text-5xl leading-none text-[var(--text-primary)] sm:text-6xl lg:text-7xl">
              Um planner pessoal premium com estrutura profissional desde a primeira linha.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-[var(--text-muted)]">
              A base foi desenhada para crescer com clareza: dashboard executivo, dominio
              financeiro consistente, fluxo entre telas bem definido e arquitetura pronta para dados
              reais.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/dashboard" className={buttonStyles()}>
                Explorar o app
              </Link>
              <Link href="/dashboard" className={buttonStyles({ variant: "ghost" })}>
                Ver fundacao aplicada
              </Link>
            </div>

            <div className="mt-10 grid gap-3">
              {featurePillars.map((pillar, index) => (
                <div
                  key={pillar}
                  className="surface-inset rounded-[24px] px-5 py-4"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <p className="text-sm leading-6 text-[var(--text-primary)]">{pillar}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="fade-up grid gap-5">
            <div className="surface-strong premium-outline rounded-[32px] p-7 text-white shadow-[0_22px_48px_rgba(18,71,52,0.28)]">
              <p className="text-[11px] uppercase tracking-[0.34em] text-white/62">Visao</p>
              <h2 className="mt-3 font-display text-4xl">Controle de caixa com leitura premium.</h2>
              <p className="mt-4 text-sm leading-7 text-white/74">
                O app nasce com separacao clara entre rota, UI, servicos e modelo de dados para
                evitar o acoplamento comum em MVPs financeiros.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="surface-panel rounded-[28px] p-6">
                <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--text-muted)]">
                  Fluxo
                </p>
                <p className="mt-3 font-display text-3xl text-[var(--text-primary)]">
                  Dashboard, acao e revisao
                </p>
              </div>
              <div className="surface-panel rounded-[28px] p-6">
                <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--text-muted)]">
                  Dominio
                </p>
                <p className="mt-3 font-display text-3xl text-[var(--text-primary)]">
                  Contas, budgets, metas e agenda
                </p>
              </div>
            </div>

            <div className="rounded-[28px] border border-[var(--border)] bg-[var(--surface-alt)] p-6">
              <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--text-muted)]">
                Entrega inicial
              </p>
              <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">
                Landing, shell do app, dashboard com dados mockados, placeholders das rotas
                estrategicas e schema Prisma alinhado ao produto.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
