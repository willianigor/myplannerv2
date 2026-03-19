import type { ReactNode } from "react";

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  description: string;
  actions?: ReactNode;
};

export function PageHeader({ eyebrow, title, description, actions }: PageHeaderProps) {
  return (
    <div className="surface-panel premium-outline relative overflow-hidden rounded-[30px] px-5 py-5 sm:px-6 sm:py-6">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[linear-gradient(180deg,var(--accent-soft),transparent)] opacity-75" />
      <div className="pointer-events-none absolute right-0 top-0 h-36 w-36 rounded-full bg-[radial-gradient(circle,var(--gold-soft),transparent_68%)] opacity-55 blur-3xl" />

      <div className="relative flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div className="max-w-3xl">
          {eyebrow ? (
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-[linear-gradient(90deg,var(--accent),transparent)]" />
              <p className="text-[11px] uppercase tracking-[0.34em] text-[var(--text-muted)]">
                {eyebrow}
              </p>
            </div>
          ) : null}
          <h1 className="mt-4 max-w-4xl font-display text-[2.4rem] leading-[0.98] text-[var(--text-primary)] sm:text-[3.2rem] xl:text-[4rem]">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--text-muted)] sm:text-base">{description}</p>
        </div>

        {actions ? (
          <div className="surface-inset rounded-[20px] p-1.5">
            <div className="flex flex-wrap items-center gap-3 xl:justify-end">{actions}</div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
