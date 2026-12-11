import { AlertTriangle, RotateCw } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "./Button.js";

export function EmptyState({
  icon,
  title,
  description,
  action,
  className = "",
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`border-y border-[var(--color-border)] bg-[var(--color-surface)]/75 px-6 py-14 text-center ${className}`}
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-bordeaux)]">
        {icon}
      </div>
      <h2 className="mt-4 font-editorial text-2xl font-semibold text-[var(--color-fg)]">{title}</h2>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--color-fg-muted)]">{description}</p>
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
  className = "",
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={`rounded-[var(--radius-lg)] border border-[var(--color-danger-border)] bg-[var(--color-surface)] px-6 py-10 text-center shadow-[var(--shadow-xs)] ${className}`}
    >
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-danger-bg)] text-[var(--color-danger)]">
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </div>
      <h2 className="mt-3 font-display text-lg font-bold text-[var(--color-fg)]">{title}</h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-[var(--color-fg-muted)]">{message}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry} className="mt-5">
          <RotateCw className="h-4 w-4" aria-hidden="true" />
          Try again
        </Button>
      )}
    </div>
  );
}

export function ProgressBar({
  value,
  max,
  label,
  tone = "bordeaux",
}: {
  value: number;
  max: number;
  label: string;
  tone?: "bordeaux" | "mauve" | "champagne" | "warning" | "danger" | "velvet";
}) {
  const safeMax = Math.max(1, max);
  const pct = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));
  const fillClass =
    tone === "danger"
      ? "bg-[var(--color-danger)]"
      : tone === "warning"
        ? "bg-[var(--color-warning)]"
        : tone === "velvet"
          ? "bg-[var(--color-velvet)]"
          : tone === "mauve"
            ? "bg-[var(--color-mauve)]"
            : tone === "champagne"
              ? "bg-[var(--color-champagne)]"
              : "bg-[var(--color-bordeaux)]";

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-1.5 w-full overflow-hidden rounded-[var(--radius-xs)] bg-[var(--color-surface-subtle)]"
    >
      <div
        style={{ width: `${pct}%` }}
        className={`h-full transition-all duration-200 ${fillClass}`}
      />
    </div>
  );
}
