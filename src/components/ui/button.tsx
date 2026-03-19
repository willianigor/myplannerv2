import type { ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "soft";
export type ButtonSize = "md" | "sm";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--accent)] text-white shadow-[0_14px_28px_rgba(30,71,100,0.18)] hover:bg-[var(--accent-strong)]",
  secondary:
    "border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)]",
  ghost: "bg-transparent text-[var(--text-primary)] hover:bg-[var(--surface-soft)]",
  soft: "bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-[var(--accent-soft-strong)]",
};

const sizeClasses: Record<ButtonSize, string> = {
  md: "h-11 px-5 text-sm",
  sm: "h-9 px-4 text-[13px]",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
};

type ButtonStyleOptions = {
  className?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function buttonStyles({
  className,
  variant = "primary",
  size = "md",
}: ButtonStyleOptions = {}) {
  return cn(
    "inline-flex min-w-0 items-center justify-center gap-2 rounded-[16px] border border-transparent font-medium leading-none transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]",
    variantClasses[variant],
    sizeClasses[size],
    className,
  );
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  icon,
  children,
  ...props
}: ButtonProps) {
  const type = props.type ?? "button";

  return (
    <button className={buttonStyles({ className, variant, size })} type={type} {...props}>
      {icon}
      {children}
    </button>
  );
}
