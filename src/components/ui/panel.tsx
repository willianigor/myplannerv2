import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type PanelTone = "default" | "soft" | "inset" | "strong";

const toneClasses: Record<PanelTone, string> = {
  default: "surface-panel",
  soft: "surface-soft",
  inset: "surface-inset",
  strong: "surface-strong text-white",
};

type PanelProps = HTMLAttributes<HTMLDivElement> & {
  tone?: PanelTone;
};

export function Panel({ className, tone = "default", ...props }: PanelProps) {
  return (
    <div
      className={cn(
        "premium-outline rounded-[28px] p-4 sm:p-5",
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  );
}
