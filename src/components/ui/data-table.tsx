import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

export function DataTable({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--surface-elevated)] shadow-[0_18px_34px_rgba(15,24,21,0.06)]",
        className,
      )}
      {...props}
    />
  );
}

type DataTableHeaderProps = {
  columns: string[];
  className?: string;
};

export function DataTableHeader({ columns, className }: DataTableHeaderProps) {
  return (
    <div
      className={cn(
        "grid border-b border-[var(--border)] bg-[var(--surface-soft)] px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--text-muted)]",
        className,
      )}
    >
      {columns.map((column) => (
        <div key={column}>{column}</div>
      ))}
    </div>
  );
}

type DataTableRowProps = {
  children: ReactNode;
  className?: string;
};

export function DataTableRow({ children, className }: DataTableRowProps) {
  return (
    <div
      className={cn(
        "grid items-center border-b border-[var(--border)] px-5 py-4 transition-colors last:border-b-0",
        className,
      )}
    >
      {children}
    </div>
  );
}
