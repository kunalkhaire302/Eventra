import {
  CATEGORY_LABELS,
  formatEventDateTime,
  formatInrFromMinor,
  getEventAvailabilityState,
  type BookingRecord,
} from "@eventra/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Calendar, CheckCircle2, Info, MapPin, Minus, Plus, ShieldCheck, Ticket } from "lucide-react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { AvailabilityBadge, Badge } from "../components/ui/Badge.js";
import { Button, LinkButton } from "../components/ui/Button.js";
import { ErrorState, ProgressBar } from "../components/ui/Feedback.js";
import { Breadcrumbs } from "../components/ui/Navigation.js";
import { Skeleton } from "../components/ui/Skeleton.js";
import { ApiClientError } from "../lib/api.js";
import {
  getCategoryFallbackImage,
  getEventImageSrcSet,
  getNextFallbackImage,
  resolveEventImage,
} from "../lib/eventImages.js";
import { queryKeys } from "../lib/queryKeys.js";
import { bookingsService } from "../services/bookingsService.js";
import { eventsService } from "../services/eventsService.js";

export function EventDetailsPage() {
  const { id = "" } = useParams();
  const queryClient = useQueryClient();
  const [tickets, setTickets] = useState(1);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);

  const {
    data: event,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.events.detail(id),
    queryFn: ({ signal }) => eventsService.getById(id, signal),
    enabled: Boolean(id),
  });

  const resolvedImg = event
    ? resolveEventImage(event.imageUrl, event.category, "hero")
    : getCategoryFallbackImage("OTHER", "hero");
  const [imgSrc, setImgSrc] = useState(resolvedImg);

  useEffect(() => {
    setImgSrc(resolvedImg);
  }, [resolvedImg]);

  const bookMutation = useMutation({
    mutationFn: (qty: number) => bookingsService.book(id, qty),
    onSuccess: (booking) => {
      setConfirmedBooking(booking);
      setBookingError(null);
      setTickets(1);
      void queryClient.invalidateQueries({ queryKey: queryKeys.events.detail(id) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.events.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.bookings.me });
      void queryClient.invalidateQueries({ queryKey: queryKeys.admin.events });
    },
    onError: (err) => {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : "Unable to complete your booking. Please try again.";
      setBookingError(msg);
      void queryClient.invalidateQueries({ queryKey: queryKeys.events.detail(id) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.events.all });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-5 w-48" />
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <Skeleton className="aspect-video w-full rounded-2xl" />
            <Skeleton className="h-9 w-2/3" />
            <Skeleton className="h-28 w-full rounded-xl" />
          </div>
          <div className="lg:col-span-5">
            <Skeleton className="h-96 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !event) {
    return (
      <ErrorState
        title="Event unavailable"
        message={error instanceof Error ? error.message : "This event could not be found."}
        onRetry={() => refetch()}
      />
    );
  }

  const availabilityState = getEventAvailabilityState(
    event.availableSeats,
    event.totalSeats,
    event.startsAt,
  );
  const canBook = availabilityState === "AVAILABLE" || availabilityState === "LIMITED";
  const maxSelectable = Math.max(1, event.availableSeats);
  const effectiveTickets = Math.min(Math.max(1, tickets), maxSelectable);
  const totalMinor = event.ticketPriceMinor * effectiveTickets;
  const reservedCount = Math.max(0, event.totalSeats - event.availableSeats);

  const handleQtyChange = (nextQty: number) => {
    if (!Number.isFinite(nextQty)) return;
    const clamped = Math.max(1, Math.min(maxSelectable, Math.trunc(nextQty)));
    setTickets(clamped);
    setBookingError(null);
  };

  return (
    <div className="space-y-6 pb-8">
      <Breadcrumbs
        items={[
          { label: "Explore events", to: "/events" },
          { label: CATEGORY_LABELS[event.category], to: `/events?category=${event.category}` },
          { label: event.name },
        ]}
      />

      <div className="grid gap-8 lg:grid-cols-12">
        <article className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-midnight-pine)] shadow-[var(--shadow-sm)]">
            <img
              src={imgSrc}
              srcSet={getEventImageSrcSet(imgSrc)}
              sizes="(max-width: 1024px) 100vw, 58vw"
              onError={() => {
                const next = getNextFallbackImage(imgSrc, event.category, "hero");
                if (next) setImgSrc(next);
              }}
              alt={event.name}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              width={1600}
              height={900}
              className="aspect-video w-full object-cover"
            />
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="primary">{CATEGORY_LABELS[event.category]}</Badge>
              <Badge tone="neutral">{event.eventCode}</Badge>
              <AvailabilityBadge
                state={availabilityState}
                availableSeats={event.availableSeats}
              />
            </div>

            <h1 className="font-display text-3xl font-extrabold text-[var(--color-fg)] sm:text-4xl">
              {event.name}
            </h1>

            <dl className="grid gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-xs)] sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-sage-soft)] text-[var(--color-midnight-pine)]">
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <dt className="text-xs font-medium text-[var(--color-fg-muted)]">Date &amp; Time</dt>
                  <dd className="mt-0.5 text-sm font-semibold text-[var(--color-fg)]">
                    {formatEventDateTime(event.startsAt)}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-sage-soft)] text-[var(--color-midnight-pine)]">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <dt className="text-xs font-medium text-[var(--color-fg-muted)]">Venue</dt>
                  <dd className="mt-0.5 text-sm font-semibold text-[var(--color-fg)]">{event.venue}</dd>
                </div>
              </div>
            </dl>
          </div>

          <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-xs)]">
            <h2 className="font-display text-lg font-bold text-[var(--color-fg)]">About this event</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--color-fg)]/90 sm:text-base">
              {event.description}
            </p>
          </section>
        </article>

        <aside className="lg:col-span-5">
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)] lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto">
            {confirmedBooking && (
              <div
                role="status"
                className="mb-6 overflow-hidden rounded-xl border border-[var(--color-midnight-pine)] bg-[var(--color-midnight-pine)] p-4 text-white"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-accent-lime)] text-[var(--color-midnight-pine)]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-base font-bold text-white">
                      Booking confirmed
                    </h2>
                    <p className="mt-1 text-xs text-white/85">
                      Pass Reference:{" "}
                      <span className="font-mono font-bold text-[var(--color-accent-lime)] tabular-nums">
                        {confirmedBooking.bookingReference}
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-white/85 tabular-nums">
                      {confirmedBooking.tickets} ticket
                      {confirmedBooking.tickets === 1 ? "" : "s"} reserved • Total{" "}
                      {formatInrFromMinor(confirmedBooking.totalPriceMinor)}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <LinkButton to="/bookings" size="sm" variant="lime">
                        View My Bookings
                      </LinkButton>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setConfirmedBooking(null)}
                      >
                        Book more
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-3 border-b border-[var(--color-border)] pb-4">
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-fg-muted)]">
                    Ticket price
                  </p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-[var(--color-fg)] tabular-nums">
                    {event.ticketPriceMinor === 0 ? "Free" : formatInrFromMinor(event.ticketPriceMinor)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[var(--color-fg-muted)]">Remaining inventory</p>
                  <p className="mt-1 text-sm font-semibold text-[var(--color-fg)] tabular-nums">
                    {event.availableSeats} / {event.totalSeats} seats
                  </p>
                </div>
              </div>

              <ProgressBar
                value={reservedCount}
                max={event.totalSeats}
                label="Seats reserved capacity"
                tone={availabilityState === "LIMITED" ? "warning" : availabilityState === "SOLD_OUT" ? "danger" : "primary"}
              />
            </div>

            {bookingError && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)]/60 px-3.5 py-2.5 text-sm font-medium text-[#991B1B]"
              >
                {bookingError}
              </div>
            )}

            <div className="mt-5">
              <label
                htmlFor="ticket-qty-input"
                className="block text-sm font-semibold text-[var(--color-fg)]"
              >
                Number of tickets
              </label>
              <div className="mt-2 flex items-center gap-3">
                <Button
                  variant="outline"
                  size="md"
                  aria-label="Decrease ticket quantity"
                  disabled={!canBook || effectiveTickets <= 1 || bookMutation.isPending}
                  onClick={() => handleQtyChange(effectiveTickets - 1)}
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </Button>
                <input
                  id="ticket-qty-input"
                  type="number"
                  min={1}
                  max={maxSelectable}
                  step={1}
                  disabled={!canBook || bookMutation.isPending}
                  value={effectiveTickets}
                  onChange={(e) => handleQtyChange(Number(e.target.value))}
                  className="h-10 w-20 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-center text-base font-bold text-[var(--color-fg)] tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] disabled:bg-[var(--color-bg)]"
                />
                <Button
                  variant="outline"
                  size="md"
                  aria-label="Increase ticket quantity"
                  disabled={!canBook || effectiveTickets >= maxSelectable || bookMutation.isPending}
                  onClick={() => handleQtyChange(effectiveTickets + 1)}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            <dl className="mt-6 space-y-2.5 border-t border-[var(--color-border)] pt-4 text-sm">
              <div className="flex justify-between text-[var(--color-fg-muted)]">
                <dt>Ticket price</dt>
                <dd className="tabular-nums text-[var(--color-fg)]">
                  {formatInrFromMinor(event.ticketPriceMinor)}
                </dd>
              </div>
              <div className="flex justify-between text-[var(--color-fg-muted)]">
                <dt>Quantity</dt>
                <dd className="tabular-nums text-[var(--color-fg)]">{effectiveTickets}</dd>
              </div>
              <div className="flex justify-between border-t border-[var(--color-border)] pt-2.5 text-base font-bold text-[var(--color-fg)]">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatInrFromMinor(totalMinor)}</dd>
              </div>
            </dl>

            <div className="mt-4 flex items-start gap-2 rounded-xl bg-[var(--color-bg)] px-3.5 py-2.5 text-xs text-[var(--color-fg-muted)]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
              <span>
                Assessment mode: No online payment is collected. Confirming locks seats and preserves this unit price in our database.
              </span>
            </div>

            <Button
              size="lg"
              variant="midnight"
              disabled={!canBook || bookMutation.isPending}
              isLoading={bookMutation.isPending}
              onClick={() => bookMutation.mutate(effectiveTickets)}
              className="mt-5 w-full"
            >
              <Ticket className="h-4 w-4" aria-hidden="true" />
              {availabilityState === "STARTED"
                ? "Event has started"
                : availabilityState === "SOLD_OUT"
                  ? "Sold out"
                  : "Confirm booking"}
            </Button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[var(--color-fg-muted)]">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
              Self-service cancellation available until event start.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
