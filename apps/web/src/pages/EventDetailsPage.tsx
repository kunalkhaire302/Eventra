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
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-5 w-48" />
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <Skeleton className="aspect-video w-full" />
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-28 w-full" />
          </div>
          <div className="lg:col-span-5">
            <Skeleton className="h-96 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !event) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState
          title="Event unavailable"
          message={error instanceof Error ? error.message : "This event could not be found."}
          onRetry={() => refetch()}
        />
      </div>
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
    <div className="bg-[var(--color-bg)]">
      {/* Top Cinematic Velvet Black Experience Stage */}
      <section className="border-b border-[var(--color-dark-border)] bg-[var(--color-velvet)] text-[var(--color-dark-fg)]">
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <Breadcrumbs
            tone="dark"
            items={[
              { label: "Discover", to: "/events" },
              { label: CATEGORY_LABELS[event.category], to: `/events?category=${event.category}` },
              { label: event.name },
            ]}
          />

          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="champagne">{CATEGORY_LABELS[event.category]}</Badge>
                <Badge tone="plum">{event.eventCode}</Badge>
                <AvailabilityBadge
                  state={availabilityState}
                  availableSeats={event.availableSeats}
                />
              </div>

              <h1 className="font-editorial text-3xl font-semibold leading-[1.08] text-[var(--color-dark-fg)] sm:text-4xl lg:text-5xl">
                {event.name}
              </h1>

              <dl className="grid gap-4 border-t border-[var(--color-dark-border)] pt-5 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-dark-border)] bg-[var(--color-plum)] text-[var(--color-champagne)]">
                    <Calendar className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-dark-muted)]">
                      Date &amp; Time
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[var(--color-dark-fg)]">
                      {formatEventDateTime(event.startsAt)}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-dark-border)] bg-[var(--color-plum)] text-[var(--color-champagne)]">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-dark-muted)]">
                      Venue
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[var(--color-dark-fg)]">
                      {event.venue}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-dark-border)] bg-[var(--color-plum)] shadow-[var(--shadow-md)]">
                <img
                  src={imgSrc}
                  srcSet={getEventImageSrcSet(imgSrc)}
                  sizes="(max-width: 1024px) 100vw, 50vw"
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
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Narrative & Bounded Sticky Reservation Panel */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <article className="space-y-8 lg:col-span-7">
            <section className="space-y-4 border-t border-[var(--color-border-strong)] pt-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-bordeaux)]">
                The Experience Story
              </p>
              <h2 className="font-editorial text-2xl font-semibold text-[var(--color-fg)]">
                About this experience
              </h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--color-fg)]/90 sm:text-base">
                {event.description}
              </p>
            </section>

            <section className="grid gap-4 border-y border-[var(--color-border)] py-6 sm:grid-cols-2">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-bordeaux)]">
                  Guaranteed Price Snapshot
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-fg-muted)]">
                  Confirmed passes preserve the exact ticket admission price recorded at reservation time.
                </p>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-bordeaux)]">
                  Cancellation Policy
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-fg-muted)]">
                  Self-service cancellation is available for confirmed reservations anytime prior to event start.
                </p>
              </div>
            </section>
          </article>

          <aside className="lg:col-span-5">
            <div className="rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)] lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7.5rem)] lg:overflow-y-auto">
              {confirmedBooking && (
                <div
                  role="status"
                  className="mb-6 overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-dark-border)] bg-[var(--color-velvet)] p-5 text-[var(--color-dark-fg)]"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-champagne)] text-[var(--color-velvet)]">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--color-champagne)]">
                        Pass Issued
                      </p>
                      <h2 className="mt-0.5 font-editorial text-xl font-semibold text-[var(--color-dark-fg)]">
                        Booking confirmed
                      </h2>
                      <p className="mt-1.5 text-xs text-[var(--color-dark-muted)]">
                        Pass Reference:{" "}
                        <span className="font-mono font-bold text-[var(--color-champagne)] tabular-nums">
                          {confirmedBooking.bookingReference}
                        </span>
                      </p>
                      <p className="mt-1 text-xs text-[var(--color-dark-muted)] tabular-nums">
                        {confirmedBooking.tickets} ticket
                        {confirmedBooking.tickets === 1 ? "" : "s"} reserved · Total{" "}
                        {formatInrFromMinor(confirmedBooking.totalPriceMinor)}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <LinkButton to="/bookings" size="sm" variant="champagne">
                          View My Bookings
                        </LinkButton>
                        <Button
                          size="sm"
                          variant="velvet"
                          className="border-[var(--color-dark-border)] bg-[var(--color-plum)]"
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
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-fg-muted)]">
                      Admission price
                    </p>
                    <p className="mt-1 font-display text-2xl font-extrabold text-[var(--color-fg)] tabular-nums">
                      {event.ticketPriceMinor === 0
                        ? "Free"
                        : formatInrFromMinor(event.ticketPriceMinor)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-fg-muted)]">
                      Remaining inventory
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[var(--color-fg)] tabular-nums">
                      {event.availableSeats} / {event.totalSeats} seats
                    </p>
                  </div>
                </div>

                <ProgressBar
                  value={reservedCount}
                  max={event.totalSeats}
                  label="Seats reserved capacity"
                  tone={
                    availabilityState === "LIMITED"
                      ? "warning"
                      : availabilityState === "SOLD_OUT"
                        ? "danger"
                        : "bordeaux"
                  }
                />
              </div>

              {bookingError && (
                <div
                  role="alert"
                  className="mt-4 rounded-[var(--radius-md)] border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] px-3.5 py-2.5 text-sm font-medium text-[var(--color-danger-fg)]"
                >
                  {bookingError}
                </div>
              )}

              <div className="mt-5">
                <label
                  htmlFor="ticket-qty-input"
                  className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-fg)]"
                >
                  Number of tickets
                </label>
                <div className="mt-2.5 flex items-center gap-3">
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
                    className="h-10 w-20 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] text-center text-base font-bold text-[var(--color-fg)] tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] disabled:bg-[var(--color-surface-subtle)]"
                  />
                  <Button
                    variant="outline"
                    size="md"
                    aria-label="Increase ticket quantity"
                    disabled={
                      !canBook || effectiveTickets >= maxSelectable || bookMutation.isPending
                    }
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

              <div className="mt-4 flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2.5 text-xs text-[var(--color-fg-muted)]">
                <Info
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-bordeaux)]"
                  aria-hidden="true"
                />
                <span>
                  Assessment mode: No online payment is collected. Confirming locks seats atomically and preserves this unit price.
                </span>
              </div>

              <Button
                size="lg"
                variant="primary"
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
                <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-bordeaux)]" aria-hidden="true" />
                Self-service cancellation available until event start.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
