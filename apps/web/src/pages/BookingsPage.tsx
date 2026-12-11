import type { BookingRecord } from "@eventra/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Ticket } from "lucide-react";
import { useState } from "react";
import { LinkButton } from "../components/ui/Button.js";
import { EmptyState, ErrorState } from "../components/ui/Feedback.js";
import { PageHeader, Tabs } from "../components/ui/Navigation.js";
import { Skeleton } from "../components/ui/Skeleton.js";
import { useToast } from "../components/ui/Toast.js";
import { CancelBookingDialog } from "../features/bookings/CancelBookingDialog.js";
import { TicketPass } from "../features/bookings/TicketPass.js";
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
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        editorialTitle
        eyebrow="The Vault · Personal Collection"
        title="My bookings"
        description="Your signature event passes, locked admission totals, and pre-event self-service cancellations."
        actions={
          <LinkButton to="/events" variant="outline">
            Browse more events
          </LinkButton>
        }
      />

      <Tabs
        label="Booking categories"
        active={activeTab}
        onChange={setActiveTab}
        items={[
          { id: "upcoming", label: "Upcoming", count: upcomingConfirmed.length },
          { id: "past", label: "Past", count: pastConfirmed.length },
          { id: "cancelled", label: "Cancelled", count: cancelledBookings.length },
        ]}
      />

      {isLoading && (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-44 w-full" />
          ))}
        </div>
      )}

      {isError && (
        <ErrorState
          title="Unable to load bookings"
          message={error instanceof Error ? error.message : "Please try again."}
          onRetry={() => refetch()}
        />
      )}

      {!isLoading && !isError && visibleList.length === 0 && (
        <EmptyState
          icon={<Ticket className="h-6 w-6" aria-hidden="true" />}
          title={`No ${activeTab} bookings`}
          description={
            activeTab === "upcoming"
              ? "Reserve tickets from The Experience Edit to store your signature passes here."
              : "No reservation records match this category."
          }
          action={
            activeTab === "upcoming" ? (
              <LinkButton to="/events">Explore experiences</LinkButton>
            ) : undefined
          }
        />
      )}

      {!isLoading && !isError && visibleList.length > 0 && (
        <div className="space-y-5">
          {visibleList.map((booking, index) => {
            const canCancel =
              booking.status === "CONFIRMED" &&
              Boolean(booking.event) &&
              Date.parse(booking.event!.startsAt) > nowMs;

            return (
              <TicketPass
                key={booking.id}
                booking={booking}
                variant="compact"
                priority={index < 4}
                canCancel={canCancel}
                onRequestCancel={() => setSelectedToCancel(booking)}
              />
            );
          })}
        </div>
      )}

      <CancelBookingDialog
        booking={selectedToCancel}
        open={Boolean(selectedToCancel)}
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
