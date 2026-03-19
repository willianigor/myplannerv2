import { cn } from "@/lib/utils";

type ProgressBarProps = {
  value: number;
  tone?: "accent" | "warning" | "danger";
};

const toneClassMap = {
  accent: "bg-[linear-gradient(90deg,var(--accent),#2f8d6b)]",
  warning: "bg-[linear-gradient(90deg,#b68528,#d3a54f)]",
  danger: "bg-[linear-gradient(90deg,#8d3a23,#cb6b41)]",
};

export function ProgressBar({ value, tone = "accent" }: ProgressBarProps) {
  return (
    <div className="h-2.5 overflow-hidden rounded-full bg-[var(--surface-inset)]">
      <div
        className={cn("h-full rounded-full shadow-[0_0_14px_rgba(255,255,255,0.14)] transition-all duration-500", toneClassMap[tone])}
        style={{ width: `${Math.max(0, Math.min(value, 100))}%` }}
      />
    </div>
  );
}

