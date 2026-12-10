import { AlertCircle, CheckCircle2, Clock, Slash, X } from "lucide-react";
import type { ReactNode } from "react";

export type BadgeTone = "neutral" | "success" | "warning" | "danger" | "primary" | "midnight" | "lime";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-[var(--color-surface-subtle)] text-[var(--color-fg)] border-[var(--color-border)]",
  primary: "bg-[var(--color-sage-soft)] text-[var(--color-primary-hover)] border-[#B7CEC2]",
  midnight: "bg-[var(--color-midnight-pine)] text-white border-[var(--color-midnight-pine)]",
  lime: "bg-[var(--color-accent-lime)] text-[var(--color-midnight-pine)] border-[#C2DF4E] font-semibold",
  success: "bg-[var(--color-success-bg)] text-[#14532D] border-[var(--color-success-border)]",
  warning: "bg-[var(--color-warning-bg)] text-[#92400E] border-[var(--color-warning-border)]",
  danger: "bg-[var(--color-danger-bg)] text-[#991B1B] border-[var(--color-danger-border)]",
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
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium ${TONE_CLASSES[tone]} ${className}`}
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
      className={`inline-flex min-h-10 shrink-0 cursor-pointer items-center rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-1 ${
        active
          ? "border-[var(--color-midnight-pine)] bg-[var(--color-midnight-pine)] text-[var(--color-accent-lime)] shadow-[var(--shadow-xs)]"
          : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-fg)] hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-subtle)]"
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
    <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-sage-soft)]/70 py-1 pl-3 pr-1.5 text-xs font-medium text-[var(--color-midnight-pine)]">
      <span>{label}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label} filter`}
        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[var(--color-midnight-pine)] transition-colors hover:bg-[var(--color-midnight-pine)] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </span>
  );
}
