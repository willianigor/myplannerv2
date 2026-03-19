import type { ReactNode } from "react";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: SectionHeadingProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <div className="flex items-center gap-3">
          <span className="h-px w-8 bg-[linear-gradient(90deg,var(--accent),transparent)]" />
          <p className="text-[11px] uppercase tracking-[0.32em] text-[var(--text-muted)]">
            {eyebrow}
          </p>
        </div>
        <h2 className="mt-2.5 font-display text-[1.75rem] leading-tight text-[var(--text-primary)]">{title}</h2>
        {description ? (
          <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">{description}</p>
        ) : null}
      </div>
      {action ? <div className="rounded-[16px] p-0.5">{action}</div> : null}
    </div>
  );
}
