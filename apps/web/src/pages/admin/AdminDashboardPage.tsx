import { formatEventDateTime, formatInrFromMinor, getEventAvailabilityState } from "@eventra/shared";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, PlusCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { AvailabilityBadge } from "../../components/ui/Badge.js";
import { Button } from "../../components/ui/Button.js";
import { Skeleton } from "../../components/ui/Skeleton.js";
import { queryKeys } from "../../lib/queryKeys.js";
import { eventsService } from "../../services/eventsService.js";

export function AdminDashboardPage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.admin.events,
    queryFn: ({ signal }) => eventsService.adminOverview(signal),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div role="alert" className="rounded-xl border border-[#FECACA] bg-white p-8 text-center">
        <h1 className="font-display text-xl font-bold text-[#14251F]">Failed to load overview</h1>
        <p className="mt-1 text-sm text-[#65716D]">
          {error instanceof Error ? error.message : "Please try again."}
        </p>
        <Button onClick={() => refetch()} variant="outline" className="mt-4">
          Retry
        </Button>
      </div>
    );
  }

  const statItems = [
    { label: "Total events", value: data.metrics.totalEvents },
    { label: "Upcoming events", value: data.metrics.upcomingEvents },
    { label: "Sold-out upcoming", value: data.metrics.soldOutUpcomingEvents },
    { label: "Confirmed tickets", value: data.metrics.confirmedTicketCount },
    { label: "Available inventory", value: data.metrics.availableTicketInventory },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#14251F]">
            Operations overview
          </h1>
          <p className="mt-1 text-sm text-[#65716D]">
            Live database metrics across active events, bookings, and remaining seat inventory.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/events/new">
            <Button>
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              Create event
            </Button>
          </Link>
        </div>
      </div>

      <section aria-label="Database metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statItems.map((item) => (
          <div key={item.label} className="rounded-xl border border-[#E1E7E3] bg-white p-5">
            <p className="text-xs font-medium text-[#65716D]">{item.label}</p>
            <p className="mt-2 font-display text-2xl font-extrabold text-[#14251F] tabular-nums">
              {item.value.toLocaleString("en-IN")}
            </p>
          </div>
        ))}
      </section>

      <section className="rounded-xl border border-[#E1E7E3] bg-white p-6">
        <div className="flex items-center justify-between gap-4 border-b border-[#E1E7E3] pb-4">
          <h2 className="font-display text-lg font-bold text-[#14251F]">Recent &amp; upcoming events</h2>
          <Link
            to="/admin/events"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#22634D] hover:underline"
          >
            Manage all
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-4 divide-y divide-[#E1E7E3]">
          {data.events.slice(0, 6).map((evt) => {
            const state = getEventAvailabilityState(evt.availableSeats, evt.totalSeats, evt.startsAt);
            return (
              <div key={evt.id} className="flex flex-wrap items-center justify-between gap-4 py-3.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#22634D]">
                      {evt.eventCode}
                    </span>
                    <AvailabilityBadge state={state} availableSeats={evt.availableSeats} />
                  </div>
                  <p className="mt-1 font-semibold text-[#14251F]">{evt.name}</p>
                  <p className="text-xs text-[#65716D]">
                    {formatEventDateTime(evt.startsAt)} • {evt.venue}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-semibold text-[#14251F] tabular-nums">
                      {formatInrFromMinor(evt.ticketPriceMinor)}
                    </p>
                    <p className="text-xs text-[#65716D] tabular-nums">
                      {evt.availableSeats} / {evt.totalSeats} seats
                    </p>
                  </div>
                  <Link to={`/admin/events/${evt.id}/edit`}>
                    <Button variant="outline" size="sm">
                      Edit
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
          {data.events.length === 0 && (
            <p className="py-8 text-center text-sm text-[#65716D]">
              No events created yet. Create your first event to start accepting bookings.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
