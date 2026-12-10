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
    <div className="space-y-6">
      <PageHeader
        eyebrow="Digital Passes"
        title="My bookings"
        description="Access confirmed event passes, preserved pricing snapshots, and self-service cancellations."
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
            <Skeleton key={i} className="h-44 w-full rounded-2xl" />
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
              ? "When you reserve tickets for an upcoming event, your digital passes will appear here."
              : "No reservation records match this status."
          }
          action={
            activeTab === "upcoming" ? (
              <LinkButton to="/events">Find an event</LinkButton>
            ) : undefined
          }
        />
      )}

      {!isLoading && !isError && visibleList.length > 0 && (
        <div className="space-y-4">
          {visibleList.map((booking) => {
            const canCancel =
              booking.status === "CONFIRMED" &&
              Boolean(booking.event) &&
              Date.parse(booking.event!.startsAt) > nowMs;

            return (
              <TicketPass
                key={booking.id}
                booking={booking}
                variant="compact"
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
