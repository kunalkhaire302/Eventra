import type { ReactNode } from "react";

export function Card({
  variant = "default",
  className = "",
  children,
}: {
  variant?: "default" | "subtle" | "midnight";
  className?: string;
  children: ReactNode;
}) {
  const styles =
    variant === "midnight"
      ? "border-[var(--color-midnight-pine)] bg-[var(--color-midnight-pine)] text-white shadow-[var(--shadow-sm)]"
      : variant === "subtle"
        ? "border-[var(--color-border)] bg-[var(--color-bg)]"
        : "border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)]";

  return <div className={`rounded-xl border ${styles} ${className}`}>{children}</div>;
}

export function KpiCard({
  label,
  value,
  hint,
  icon,
  highlight = false,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ReactNode;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-5 transition-shadow duration-150 ${
        highlight
          ? "border-[#B7CEC2] bg-[var(--color-sage-soft)]/50 shadow-[var(--shadow-xs)]"
          : "border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)]"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-fg-muted)]">
          {label}
        </p>
        {icon && (
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-surface-subtle)] text-[var(--color-primary)]">
            {icon}
          </span>
        )}
      </div>
      <p className="mt-2.5 font-display text-2xl font-extrabold text-[var(--color-fg)] tabular-nums sm:text-3xl">
        {typeof value === "number" ? value.toLocaleString("en-IN") : value}
      </p>
      {hint && <p className="mt-1 text-xs text-[var(--color-fg-muted)]">{hint}</p>}
    </div>
  );
}
