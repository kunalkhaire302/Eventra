import {
  CATEGORY_LABELS,
  formatEventDateTime,
  formatInrFromMinor,
  getEventAvailabilityState,
  type BookingRecord,
} from "@eventra/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Calendar, CheckCircle2, MapPin, Minus, Plus, Ticket } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AvailabilityBadge, Badge } from "../components/ui/Badge.js";
import { Button } from "../components/ui/Button.js";
import { Skeleton } from "../components/ui/Skeleton.js";
import { useToast } from "../components/ui/Toast.js";
import { ApiClientError } from "../lib/api.js";
import { getCategoryFallbackImage, resolveEventImage } from "../lib/eventImages.js";
import { queryKeys } from "../lib/queryKeys.js";
import { bookingsService } from "../services/bookingsService.js";
import { eventsService } from "../services/eventsService.js";

export function EventDetailsPage() {
  const { id = "" } = useParams();
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [tickets, setTickets] = useState(1);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);

  const {
    data: event,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: queryKeys.events.detail(id),
    queryFn: ({ signal }) => eventsService.getById(id, signal),
    enabled: Boolean(id),
  });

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
      pushToast({
        tone: "success",
        title: "Booking confirmed",
        description: `Reference ${booking.bookingReference} reserved.`,
      });
    },
    onError: (err) => {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : "Unable to complete your booking. Please try again.";
      setBookingError(msg);
      // Always refresh inventory from server on conflict
      void queryClient.invalidateQueries({ queryKey: queryKeys.events.detail(id) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.events.all });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-5 w-32" />
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <Skeleton className="aspect-video w-full rounded-xl" />
            <Skeleton className="h-9 w-2/3" />
            <Skeleton className="h-24 w-full" />
          </div>
          <div className="lg:col-span-5">
            <Skeleton className="h-80 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !event) {
    return (
      <div className="rounded-xl border border-[#E1E7E3] bg-white p-10 text-center">
        <h1 className="font-display text-2xl font-bold text-[#14251F]">Event unavailable</h1>
        <p className="mt-2 text-sm text-[#65716D]">
          {error instanceof Error ? error.message : "This event could not be found."}
        </p>
        <Link to="/events" className="mt-5 inline-block">
          <Button>Browse upcoming events</Button>
        </Link>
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
  const fallbackImg = getCategoryFallbackImage(event.category);

  const handleQtyChange = (nextQty: number) => {
    if (!Number.isFinite(nextQty)) return;
    const clamped = Math.max(1, Math.min(maxSelectable, Math.trunc(nextQty)));
    setTickets(clamped);
    setBookingError(null);
  };

  return (
    <div className="space-y-6">
      <Link
        to="/events"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#22634D] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to events
      </Link>

      <div className="grid gap-8 lg:grid-cols-12">
        <article className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-xl border border-[#E1E7E3] bg-[#14251F]">
            <img
              src={resolveEventImage(event.imageUrl, event.category)}
              onError={(e) => {
                e.currentTarget.src = fallbackImg;
              }}
              alt={event.name}
              className="aspect-video w-full object-cover"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="primary">{CATEGORY_LABELS[event.category]}</Badge>
              <Badge tone="neutral">{event.eventCode}</Badge>
              <AvailabilityBadge
                state={availabilityState}
                availableSeats={event.availableSeats}
              />
            </div>

            <h1 className="mt-3 font-display text-3xl font-extrabold text-[#14251F] sm:text-4xl">
              {event.name}
            </h1>

            <dl className="mt-5 grid gap-3 rounded-xl border border-[#E1E7E3] bg-white p-4 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-[#22634D]" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-medium text-[#65716D]">Date &amp; Time</dt>
                  <dd className="mt-0.5 text-sm font-semibold text-[#14251F]">
                    {formatEventDateTime(event.startsAt)}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#22634D]" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-medium text-[#65716D]">Venue</dt>
                  <dd className="mt-0.5 text-sm font-semibold text-[#14251F]">{event.venue}</dd>
                </div>
              </div>
            </dl>
          </div>

          <section className="rounded-xl border border-[#E1E7E3] bg-white p-6">
            <h2 className="font-display text-lg font-bold text-[#14251F]">About this event</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#14251F]/90 sm:text-base">
              {event.description}
            </p>
          </section>
        </article>

        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-xl border border-[#E1E7E3] bg-white p-6 shadow-sm">
            {confirmedBooking && (
              <div
                role="status"
                className="mb-6 rounded-xl border border-[#BBF7D0] bg-[#DCFCE7]/60 p-4"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#15803D]" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-base font-bold text-[#14532D]">
                      Booking confirmed
                    </h2>
                    <p className="mt-1 text-xs text-[#14532D]">
                      Reference:{" "}
                      <span className="font-mono font-bold tabular-nums">
                        {confirmedBooking.bookingReference}
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-[#14532D]">
                      {confirmedBooking.tickets} ticket
                      {confirmedBooking.tickets === 1 ? "" : "s"} reserved • Total{" "}
                      {formatInrFromMinor(confirmedBooking.totalPriceMinor)}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Link to="/bookings">
                        <Button size="sm">View My Bookings</Button>
                      </Link>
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

            <div className="flex items-baseline justify-between border-b border-[#E1E7E3] pb-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-[#65716D]">
                  Ticket price
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-[#14251F] tabular-nums">
                  {event.ticketPriceMinor === 0 ? "Free" : formatInrFromMinor(event.ticketPriceMinor)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-[#65716D]">Remaining inventory</p>
                <p className="mt-1 text-sm font-semibold text-[#14251F] tabular-nums">
                  {event.availableSeats} / {event.totalSeats} seats
                </p>
              </div>
            </div>

            {bookingError && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-[#FECACA] bg-[#FEE2E2]/60 px-3.5 py-2.5 text-sm text-[#991B1B]"
              >
                {bookingError}
              </div>
            )}

            <div className="mt-5">
              <label
                htmlFor="ticket-qty-input"
                className="block text-sm font-medium text-[#14251F]"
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
                  className="h-10 w-20 rounded-lg border border-[#E1E7E3] bg-white text-center text-base font-semibold text-[#14251F] tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22634D] disabled:bg-[#F7F7F2]"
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

            <dl className="mt-6 space-y-2.5 border-t border-[#E1E7E3] pt-4 text-sm">
              <div className="flex justify-between text-[#65716D]">
                <dt>Ticket price</dt>
                <dd className="tabular-nums text-[#14251F]">
                  {formatInrFromMinor(event.ticketPriceMinor)}
                </dd>
              </div>
              <div className="flex justify-between text-[#65716D]">
                <dt>Quantity</dt>
                <dd className="tabular-nums text-[#14251F]">{effectiveTickets}</dd>
              </div>
              <div className="flex justify-between border-t border-[#E1E7E3] pt-2.5 text-base font-bold text-[#14251F]">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatInrFromMinor(totalMinor)}</dd>
              </div>
            </dl>

            <p className="mt-4 rounded-lg bg-[#F7F7F2] px-3 py-2 text-xs text-[#65716D]">
              Assessment mode: No online payment is collected. Confirming immediately reserves your tickets in our database.
            </p>

            <Button
              size="lg"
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
          </div>
        </aside>
      </div>
    </div>
  );
}
