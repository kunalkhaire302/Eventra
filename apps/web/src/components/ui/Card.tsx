import type { ReactNode } from "react";

export function Card({
  variant = "default",
  className = "",
  children,
}: {
  variant?: "default" | "subtle" | "velvet" | "plum";
  className?: string;
  children: ReactNode;
}) {
  const styles =
    variant === "velvet"
      ? "border-[var(--color-dark-border)] bg-[var(--color-velvet)] text-[var(--color-dark-fg)] shadow-[var(--shadow-sm)]"
      : variant === "plum"
        ? "border-[var(--color-dark-border)] bg-[var(--color-plum)] text-[var(--color-dark-fg)] shadow-[var(--shadow-sm)]"
        : variant === "subtle"
          ? "border-[var(--color-border)] bg-[var(--color-surface-subtle)]"
          : "border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)]";

  return <div className={`rounded-[var(--radius-lg)] border ${styles} ${className}`}>{children}</div>;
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
      className={`border-l-2 px-4 py-3 ${
        highlight
          ? "border-[var(--color-warning)] bg-[var(--color-warning-bg)]/55"
          : "border-[var(--color-border-strong)] bg-transparent"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-fg-muted)]">
          {label}
        </p>
        {icon && <span className="text-[var(--color-bordeaux)]">{icon}</span>}
      </div>
      <p className="mt-1.5 font-display text-2xl font-extrabold text-[var(--color-fg)] tabular-nums">
        {typeof value === "number" ? value.toLocaleString("en-IN") : value}
      </p>
      {hint && <p className="mt-0.5 text-xs text-[var(--color-fg-muted)]">{hint}</p>}
    </div>
  );
}
