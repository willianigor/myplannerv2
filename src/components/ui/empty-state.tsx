import type { ReactNode } from "react";

type EmptyStateProps = {
  title: string;
  description: string;
  action?: ReactNode;
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="surface-inset relative overflow-hidden rounded-[30px] px-6 py-10 text-center">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[linear-gradient(180deg,var(--accent-soft),transparent)] opacity-70" />
      <div className="relative">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[20px] bg-[var(--surface-elevated)] text-[var(--accent)] shadow-[inset_0_1px_0_rgba(255,255,255,0.24)]">
          <span className="font-display text-2xl leading-none">+</span>
        </div>
        <p className="mt-4 text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">Sem itens</p>
      </div>
      <h3 className="mt-3 font-display text-3xl text-[var(--text-primary)]">{title}</h3>
      <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[var(--text-muted)]">
        {description}
      </p>
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </div>
  );
}
