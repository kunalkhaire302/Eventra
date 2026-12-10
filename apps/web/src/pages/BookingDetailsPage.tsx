import { formatEventDateTime, formatInrFromMinor } from "@eventra/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Calendar, CheckCircle2, MapPin, XCircle } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "../components/ui/Badge.js";
import { Button } from "../components/ui/Button.js";
import { Skeleton } from "../components/ui/Skeleton.js";
import { useToast } from "../components/ui/Toast.js";
import { CancelBookingDialog } from "../features/bookings/CancelBookingDialog.js";
import { queryKeys } from "../lib/queryKeys.js";
import { bookingsService } from "../services/bookingsService.js";

export function BookingDetailsPage() {
  const { id = "" } = useParams();
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [cancelOpen, setCancelOpen] = useState(false);

  const { data: booking, isLoading, isError, error } = useQuery({
    queryKey: queryKeys.bookings.detail(id),
    queryFn: ({ signal }) => bookingsService.getById(id, signal),
    enabled: Boolean(id),
  });

  const cancelMutation = useMutation({
    mutationFn: (bookingId: string) => bookingsService.cancel(bookingId),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.bookings.detail(id) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.bookings.me });
      void queryClient.invalidateQueries({ queryKey: queryKeys.events.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.admin.events });
      pushToast({
        tone: "success",
        title: "Booking cancelled",
        description: `Released ${updated.tickets} ticket${updated.tickets === 1 ? "" : "s"}.`,
      });
    },
  });

  if (isLoading) {
    return <Skeleton className="h-72 w-full rounded-xl" />;
  }

  if (isError || !booking) {
    return (
      <div className="rounded-xl border border-[#E1E7E3] bg-white p-8 text-center">
        <h1 className="font-display text-xl font-bold text-[#14251F]">Booking unavailable</h1>
        <p className="mt-1 text-sm text-[#65716D]">
          {error instanceof Error ? error.message : "Could not locate this booking."}
        </p>
        <Link to="/bookings" className="mt-4 inline-block">
          <Button>Back to My Bookings</Button>
        </Link>
      </div>
    );
  }

  const canCancel =
    booking.status === "CONFIRMED" &&
    booking.event &&
    Date.parse(booking.event.startsAt) > Date.now();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        to="/bookings"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#22634D] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to My Bookings
      </Link>

      <section className="rounded-xl border border-[#E1E7E3] bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E1E7E3] pb-5">
          <div>
            <p className="font-mono text-xs font-semibold text-[#22634D]">
              {booking.bookingReference}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#14251F]">
              {booking.event?.name ?? "Event booking"}
            </h1>
          </div>

          {booking.status === "CONFIRMED" ? (
            <Badge tone="success" icon={<CheckCircle2 className="h-3.5 w-3.5" />}>
              Confirmed
            </Badge>
          ) : (
            <Badge tone="danger" icon={<XCircle className="h-3.5 w-3.5" />}>
              Cancelled
            </Badge>
          )}
        </div>

        {booking.event && (
          <div className="mt-5 grid gap-3 text-sm text-[#65716D] sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#22634D]" aria-hidden="true" />
              <span>{formatEventDateTime(booking.event.startsAt)}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#22634D]" aria-hidden="true" />
              <span>{booking.event.venue}</span>
            </div>
          </div>
        )}

        <dl className="mt-6 space-y-3 rounded-xl bg-[#F7F7F2] p-5 text-sm">
          <div className="flex justify-between">
            <dt className="text-[#65716D]">Tickets reserved</dt>
            <dd className="font-semibold text-[#14251F] tabular-nums">{booking.tickets}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[#65716D]">Unit price (preserved at booking)</dt>
            <dd className="font-semibold text-[#14251F] tabular-nums">
              {formatInrFromMinor(booking.unitPriceMinor)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-[#E1E7E3] pt-3 text-base font-bold text-[#14251F]">
            <dt>Total price</dt>
            <dd className="tabular-nums">{formatInrFromMinor(booking.totalPriceMinor)}</dd>
          </div>
          <div className="flex justify-between text-xs text-[#65716D]">
            <dt>Booked at</dt>
            <dd>{formatEventDateTime(booking.bookedAt)}</dd>
          </div>
          {booking.cancelledAt && (
            <div className="flex justify-between text-xs text-[#991B1B]">
              <dt>Cancelled at</dt>
              <dd>{formatEventDateTime(booking.cancelledAt)}</dd>
            </div>
          )}
        </dl>

        <div className="mt-6 flex flex-wrap justify-between gap-3">
          {booking.event && !booking.event.deletedAt ? (
            <Link to={`/events/${booking.event.id}`}>
              <Button variant="outline">View event page</Button>
            </Link>
          ) : (
            <span />
          )}

          {canCancel && (
            <Button variant="danger" onClick={() => setCancelOpen(true)}>
              Cancel booking
            </Button>
          )}
        </div>
      </section>

      <CancelBookingDialog
        booking={booking}
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        onConfirm={async (bookingId) => {
          await cancelMutation.mutateAsync(bookingId);
        }}
      />
    </div>
  );
}
