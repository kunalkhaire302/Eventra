import {
  CATEGORY_LABELS,
  formatEventDateTime,
  formatInrFromMinor,
  type BookingRecord,
} from "@eventra/shared";
import { Calendar, CheckCircle2, MapPin, Printer, Ticket, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "../../components/ui/Badge.js";
import { Button, LinkButton } from "../../components/ui/Button.js";
import {
  getCategoryFallbackImage,
  getNextFallbackImage,
  resolveEventImage,
} from "../../lib/eventImages.js";

export function TicketPass({
  booking,
  variant = "compact",
  canCancel,
  onRequestCancel,
}: {
  booking: BookingRecord;
  variant?: "compact" | "full";
  canCancel?: boolean;
  onRequestCancel?: () => void;
}) {
  const evt = booking.event;
  const resolvedImg = evt
    ? resolveEventImage(evt.imageUrl, evt.category, "thumb")
    : getCategoryFallbackImage("OTHER", "thumb");
  const [imgSrc, setImgSrc] = useState(resolvedImg);

  useEffect(() => {
    setImgSrc(resolvedImg);
  }, [resolvedImg]);

  const isConfirmed = booking.status === "CONFIRMED";
  const isPast = evt ? Date.parse(evt.startsAt) <= Date.now() : false;

  return (
    <article className="print-ticket overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)] transition-shadow duration-150 hover:shadow-[var(--shadow-sm)]">
      <div className={variant === "full" ? "flex flex-col" : "flex flex-col lg:flex-row"}>
        {/* Top / Left Main Ticket Section */}
        <div className="min-w-0 flex-1">
          {/* Midnight Pine Pass Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--color-midnight-pine)] px-5 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[var(--color-accent-lime)] text-[var(--color-midnight-pine)]">
                <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="font-mono text-xs font-bold tracking-wider text-[var(--color-accent-lime)] tabular-nums">
                {booking.bookingReference}
              </span>
              {evt && (
                <span className="hidden rounded bg-white/10 px-2 py-0.5 text-[11px] font-medium text-white/90 sm:inline-block">
                  {CATEGORY_LABELS[evt.category]}
                </span>
              )}
            </div>

            {isConfirmed ? (
              <Badge tone="success" icon={<CheckCircle2 className="h-3 w-3" aria-hidden="true" />}>
                Confirmed
              </Badge>
            ) : (
              <Badge tone="danger" icon={<XCircle className="h-3 w-3" aria-hidden="true" />}>
                Cancelled
              </Badge>
            )}
          </div>

          {/* Ticket Body */}
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start">
            {evt && (
              <div className="h-24 w-full shrink-0 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-midnight-pine)] sm:w-36">
                <img
                  src={imgSrc}
                  alt={evt.name}
                  loading="lazy"
                  decoding="async"
                  width={320}
                  height={180}
                  onError={() => {
                    const next = getNextFallbackImage(imgSrc, evt.category, "thumb");
                    if (next) setImgSrc(next);
                  }}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-[var(--color-fg)] sm:text-xl">
                    {evt?.name ?? "Event booking"}
                  </h2>
                  {evt && (
                    <p className="mt-0.5 font-mono text-xs text-[var(--color-fg-muted)]">
                      {evt.eventCode}
                      {evt.deletedAt ? " • Archived event" : ""}
                    </p>
                  )}
                </div>
              </div>

              {evt && (
                <dl className="grid gap-1.5 text-xs text-[var(--color-fg-muted)] sm:grid-cols-2">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                    <dt className="sr-only">Date and time</dt>
                    <dd className="font-medium text-[var(--color-fg)]">
                      {formatEventDateTime(evt.startsAt)}
                    </dd>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                    <dt className="sr-only">Venue</dt>
                    <dd className="truncate" title={evt.venue}>
                      {evt.venue}
                    </dd>
                  </div>
                </dl>
              )}

              <p className="text-xs text-[var(--color-fg-muted)]">
                Booked {formatEventDateTime(booking.bookedAt)}
                {booking.cancelledAt ? ` • Cancelled ${formatEventDateTime(booking.cancelledAt)}` : ""}
              </p>
            </div>
          </div>
        </div>

        {/* Perforated Tear Divider */}
        <div
          aria-hidden="true"
          className={
            variant === "full"
              ? "ticket-perforation relative h-4 border-y border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-subtle)]/50"
              : "relative border-t border-dashed border-[var(--color-border-strong)] lg:w-px lg:border-l lg:border-t-0"
          }
        />

        {/* Stub / Price Snapshot & Actions */}
        <div
          className={`flex flex-col justify-between gap-4 bg-[var(--color-surface-subtle)]/60 p-5 ${
            variant === "full" ? "sm:flex-row sm:items-center" : "lg:w-64 lg:shrink-0"
          }`}
        >
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-fg-muted)]">
              {booking.tickets} ticket{booking.tickets === 1 ? "" : "s"} • {formatInrFromMinor(booking.unitPriceMinor)} each
            </p>
            <p className="font-display text-2xl font-extrabold text-[var(--color-fg)] tabular-nums">
              {formatInrFromMinor(booking.totalPriceMinor)}
            </p>
            {!canCancel && isConfirmed && isPast && (
              <p className="text-[11px] text-[var(--color-fg-muted)]">
                Cancellation unavailable after event start.
              </p>
            )}
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            {variant === "compact" && (
              <LinkButton to={`/bookings/${booking.id}`} variant="outline" size="sm">
                View ticket
              </LinkButton>
            )}

            {variant === "full" && (
              <Button variant="outline" size="sm" onClick={() => window.print()}>
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                Print pass
              </Button>
            )}

            {canCancel && onRequestCancel && (
              <Button variant="danger" size="sm" onClick={onRequestCancel}>
                Cancel booking
              </Button>
            )}
          </div>
        </div>
      </div>

      {variant === "full" && (
        <div className="border-t border-[var(--color-border)] bg-[var(--color-bg)]/60 px-5 py-2.5 text-[11px] text-[var(--color-fg-muted)]">
          Reference pass ({booking.bookingReference}) — preserved historical pricing snapshot. No payment gateway or scannable barcode check is required.
        </div>
      )}
    </article>
  );
}
