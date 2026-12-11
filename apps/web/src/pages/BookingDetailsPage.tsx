import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { LinkButton } from "../components/ui/Button.js";
import { ErrorState } from "../components/ui/Feedback.js";
import { Breadcrumbs } from "../components/ui/Navigation.js";
import { Skeleton } from "../components/ui/Skeleton.js";
import { useToast } from "../components/ui/Toast.js";
import { CancelBookingDialog } from "../features/bookings/CancelBookingDialog.js";
import { TicketPass } from "../features/bookings/TicketPass.js";
import { queryKeys } from "../lib/queryKeys.js";
import { bookingsService } from "../services/bookingsService.js";

export function BookingDetailsPage() {
  const { id = "" } = useParams();
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [cancelOpen, setCancelOpen] = useState(false);

  const { data: booking, isLoading, isError, error, refetch } = useQuery({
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
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (isError || !booking) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <ErrorState
          title="Booking unavailable"
          message={error instanceof Error ? error.message : "Could not locate this booking."}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const canCancel =
    booking.status === "CONFIRMED" &&
    Boolean(booking.event) &&
    Date.parse(booking.event!.startsAt) > Date.now();

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <Breadcrumbs
        items={[
          { label: "My Passes", to: "/bookings" },
          { label: booking.bookingReference },
        ]}
      />

      <TicketPass
        booking={booking}
        variant="full"
        priority
        canCancel={canCancel}
        onRequestCancel={() => setCancelOpen(true)}
      />

      {booking.event && !booking.event.deletedAt && (
        <div className="no-print flex flex-wrap justify-between gap-3">
          <LinkButton to="/bookings" variant="ghost" size="sm">
            Back to The Vault
          </LinkButton>
          <LinkButton to={`/events/${booking.event.id}`} variant="outline" size="sm">
            View experience page
          </LinkButton>
        </div>
      )}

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
