import { AlertCircle, CheckCircle2, Clock, Slash } from "lucide-react";
import type { ReactNode } from "react";

export type BadgeTone = "neutral" | "success" | "warning" | "danger" | "primary";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-[#F1F4F2] text-[#14251F] border-[#E1E7E3]",
  primary: "bg-[#E9F2EE] text-[#194D3B] border-[#C5DDD3]",
  success: "bg-[#DCFCE7] text-[#14532D] border-[#BBF7D0]",
  warning: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
  danger: "bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]",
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
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium ${TONE_CLASSES[tone]} ${className}`}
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
