import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type BadgeTone = "neutral" | "positive" | "warning" | "critical";

const toneClasses: Record<BadgeTone, string> = {
  neutral: "border border-[var(--border)] bg-[var(--surface-soft)] text-[var(--text-muted)]",
  positive: "border border-[var(--accent-soft-strong)] bg-[var(--accent-soft)] text-[var(--accent)]",
  warning: "border border-[rgba(182,138,54,0.18)] bg-[rgba(182,138,54,0.12)] text-[var(--gold-strong)]",
  critical: "border border-[rgba(171,78,51,0.18)] bg-[var(--danger-soft)] text-[var(--danger)]",
};

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: BadgeTone;
};

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center justify-center rounded-full px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] leading-[1.15] whitespace-normal break-words text-center",
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  );
}
