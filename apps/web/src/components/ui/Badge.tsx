import { AlertCircle, CheckCircle2, Clock, Slash, X } from "lucide-react";
import type { ReactNode } from "react";

export type BadgeTone =
  | "neutral"
  | "bordeaux"
  | "velvet"
  | "champagne"
  | "plum"
  | "success"
  | "warning"
  | "danger";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral:
    "bg-[var(--color-surface-subtle)] text-[var(--color-fg)] border-[var(--color-border)]",
  bordeaux:
    "bg-[#F4EAEF] text-[var(--color-bordeaux)] border-[#DEC5D2]",
  velvet:
    "bg-[var(--color-velvet)] text-[var(--color-dark-fg)] border-[var(--color-velvet)]",
  champagne:
    "bg-[var(--color-champagne)] text-[var(--color-velvet)] border-[#C4A374] font-semibold",
  plum:
    "bg-[var(--color-plum)] text-[var(--color-champagne)] border-[var(--color-dark-border)]",
  success:
    "bg-[var(--color-success-bg)] text-[var(--color-success-fg)] border-[var(--color-success-border)]",
  warning:
    "bg-[var(--color-warning-bg)] text-[var(--color-warning-fg)] border-[var(--color-warning-border)]",
  danger:
    "bg-[var(--color-danger-bg)] text-[var(--color-danger-fg)] border-[var(--color-danger-border)]",
};

export function Badge({
  tone = "neutral",
  icon,
  children,
  className = "",
}: {
  tone?: BadgeTone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-[var(--radius-sm)] border px-2 py-0.5 text-[11px] font-medium tracking-wide ${TONE_CLASSES[tone]} ${className}`}
    >
      {icon}
      {children}
    </span>
  );
}

export function AvailabilityBadge({
  state,
  availableSeats,
}: {
  state: "AVAILABLE" | "LIMITED" | "SOLD_OUT" | "STARTED";
  availableSeats: number;
}) {
  if (state === "STARTED") {
    return (
      <Badge tone="neutral" icon={<Clock className="h-3 w-3" aria-hidden="true" />}>
        Event started
      </Badge>
    );
  }
  if (state === "SOLD_OUT") {
    return (
      <Badge tone="danger" icon={<Slash className="h-3 w-3" aria-hidden="true" />}>
        Sold out
      </Badge>
    );
  }
  if (state === "LIMITED") {
    return (
      <Badge tone="warning" icon={<AlertCircle className="h-3 w-3" aria-hidden="true" />}>
        Only {availableSeats} left
      </Badge>
    );
  }
  return (
    <Badge tone="success" icon={<CheckCircle2 className="h-3 w-3" aria-hidden="true" />}>
      {availableSeats} available
    </Badge>
  );
}

export function CategoryChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex min-h-10 shrink-0 cursor-pointer items-center border-b-2 px-3 py-2 text-xs font-semibold tracking-wide transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-1 ${
        active
          ? "border-[var(--color-bordeaux)] bg-[#F4EAEF]/75 text-[var(--color-bordeaux)]"
          : "border-transparent bg-transparent text-[var(--color-fg-muted)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-fg)]"
      }`}
    >
      {label}
    </button>
  );
}

export function FilterChip({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <span className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] py-1 pl-2.5 pr-1 text-xs font-medium text-[var(--color-fg)]">
      <span>{label}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label} filter`}
        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-[var(--radius-xs)] text-[var(--color-fg-muted)] transition-colors hover:bg-[var(--color-bordeaux)] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </span>
  );
}
