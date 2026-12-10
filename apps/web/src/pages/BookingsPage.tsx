import {
  formatEventDateTime,
  formatInrFromMinor,
  type BookingRecord,
} from "@eventra/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Calendar, CheckCircle2, MapPin, Ticket, XCircle } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "../components/ui/Badge.js";
import { Button } from "../components/ui/Button.js";
import { Skeleton } from "../components/ui/Skeleton.js";
import { useToast } from "../components/ui/Toast.js";
import { CancelBookingDialog } from "../features/bookings/CancelBookingDialog.js";
import { queryKeys } from "../lib/queryKeys.js";
import { bookingsService } from "../services/bookingsService.js";

type TabFilter = "upcoming" | "past" | "cancelled";

export function BookingsPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [activeTab, setActiveTab] = useState<TabFilter>("upcoming");
  const [selectedToCancel, setSelectedToCancel] = useState<BookingRecord | null>(null);

  const { data: bookings, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.bookings.me,
    queryFn: ({ signal }) => bookingsService.myBookings(signal),
  });

  const cancelMutation = useMutation({
    mutationFn: (bookingId: string) => bookingsService.cancel(bookingId),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.bookings.me });
      void queryClient.invalidateQueries({ queryKey: queryKeys.bookings.detail(updated.id) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.events.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.admin.events });
      pushToast({
        tone: "success",
        title: "Booking cancelled",
        description: `${updated.tickets} ticket${updated.tickets === 1 ? "" : "s"} returned to available inventory.`,
      });
    },
  });

  const nowMs = Date.now();
  const upcomingConfirmed = (bookings ?? []).filter(
    (b) => b.status === "CONFIRMED" && b.event && Date.parse(b.event.startsAt) > nowMs,
  );
  const pastConfirmed = (bookings ?? []).filter(
    (b) => b.status === "CONFIRMED" && (!b.event || Date.parse(b.event.startsAt) <= nowMs),
  );
  const cancelledBookings = (bookings ?? []).filter((b) => b.status === "CANCELLED");

  const visibleList =
    activeTab === "upcoming"
      ? upcomingConfirmed
      : activeTab === "past"
        ? pastConfirmed
        : cancelledBookings;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E1E7E3] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#14251F]">My bookings</h1>
          <p className="mt-1 text-sm text-[#65716D]">
            View confirmed tickets, historical pricing snapshots, and cancel upcoming reservations.
          </p>
        </div>
        <Link to="/events">
          <Button variant="outline">Browse more events</Button>
        </Link>
      </div>

      <div role="tablist" aria-label="Booking categories" className="flex flex-wrap gap-2">
        {(
          [
            ["upcoming", `Upcoming (${upcomingConfirmed.length})`],
            ["past", `Past (${pastConfirmed.length})`],
            ["cancelled", `Cancelled (${cancelledBookings.length})`],
          ] as Array<[TabFilter, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            role="tab"
            type="button"
            aria-selected={activeTab === key}
            onClick={() => setActiveTab(key)}
            className={`min-h-10 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === key
                ? "border-[#22634D] bg-[#22634D] text-white"
                : "border-[#E1E7E3] bg-white text-[#14251F] hover:bg-[#F7F7F2]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {isLoading && (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-36 w-full rounded-xl" />
          ))}
        </div>
      )}

      {isError && (
        <div role="alert" className="rounded-xl border border-[#FECACA] bg-white p-8 text-center">
          <p className="font-display text-lg font-bold text-[#14251F]">Unable to load bookings</p>
          <p className="mt-1 text-sm text-[#65716D]">
            {error instanceof Error ? error.message : "Please try again."}
          </p>
          <Button variant="outline" onClick={() => refetch()} className="mt-4">
            Try again
          </Button>
        </div>
      )}

      {!isLoading && !isError && visibleList.length === 0 && (
        <div className="rounded-xl border border-[#E1E7E3] bg-white p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F7F7F2] text-[#65716D]">
            <Ticket className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-[#14251F]">
            No {activeTab} bookings
          </h2>
          <p className="mt-1 text-sm text-[#65716D]">
            {activeTab === "upcoming"
              ? "When you reserve tickets for an upcoming event, they will appear here."
              : "No records match this booking status."}
          </p>
          {activeTab === "upcoming" && (
            <Link to="/events" className="mt-4 inline-block">
              <Button>Find an event</Button>
            </Link>
          )}
        </div>
      )}

      {!isLoading && !isError && visibleList.length > 0 && (
        <div className="space-y-4">
          {visibleList.map((booking) => {
            const canCancel =
              booking.status === "CONFIRMED" &&
              booking.event &&
              Date.parse(booking.event.startsAt) > nowMs;

            return (
              <article
                key={booking.id}
                className="flex flex-col justify-between gap-5 rounded-xl border border-[#E1E7E3] bg-white p-5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#22634D]">
                      {booking.bookingReference}
                    </span>
                    {booking.status === "CONFIRMED" ? (
                      <Badge
                        tone="success"
                        icon={<CheckCircle2 className="h-3 w-3" aria-hidden="true" />}
                      >
                        Confirmed
                      </Badge>
                    ) : (
                      <Badge
                        tone="danger"
                        icon={<XCircle className="h-3 w-3" aria-hidden="true" />}
                      >
                        Cancelled
                      </Badge>
                    )}
                    <span className="text-xs text-[#65716D]">
                      Booked {formatEventDateTime(booking.bookedAt)}
                    </span>
                  </div>

                  <h2 className="font-display text-xl font-bold text-[#14251F]">
                    <Link
                      to={`/bookings/${booking.id}`}
                      className="hover:text-[#22634D] hover:underline"
                    >
                      {booking.event?.name ?? "Event"}
                    </Link>
                  </h2>

                  {booking.event && (
                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#65716D]">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-[#22634D]" aria-hidden="true" />
                        {formatEventDateTime(booking.event.startsAt)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#22634D]" aria-hidden="true" />
                        {booking.event.venue}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E1E7E3] pt-4 sm:border-t-0 sm:pt-0">
                  <div className="sm:text-right">
                    <p className="text-xs text-[#65716D]">
                      {booking.tickets} ticket{booking.tickets === 1 ? "" : "s"}
                    </p>
                    <p className="font-display text-lg font-bold text-[#14251F] tabular-nums">
                      {formatInrFromMinor(booking.totalPriceMinor)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link to={`/bookings/${booking.id}`}>
                      <Button variant="outline" size="sm">
                        Details
                      </Button>
                    </Link>
                    {canCancel && (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setSelectedToCancel(booking)}
                      >
                        Cancel booking
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <CancelBookingDialog
        booking={selectedToCancel}
        open={selectedToCancel !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedToCancel(null);
        }}
        onConfirm={async (bookingId) => {
          await cancelMutation.mutateAsync(bookingId);
        }}
      />
    </div>
  );
}
