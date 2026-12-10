import {
  CATEGORY_LABELS,
  EVENT_CATEGORIES,
  formatEventDateTime,
  formatInrFromMinor,
  getEventAvailabilityState,
  type EventRecord,
} from "@eventra/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit, Eye, Plus, PlusCircle, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { AvailabilityBadge, Badge } from "../../components/ui/Badge.js";
import { Button } from "../../components/ui/Button.js";
import { Input } from "../../components/ui/Input.js";
import { Skeleton } from "../../components/ui/Skeleton.js";
import { useToast } from "../../components/ui/Toast.js";
import { AddSeatsDialog } from "../../features/admin/AddSeatsDialog.js";
import { DeleteEventDialog } from "../../features/admin/DeleteEventDialog.js";
import { queryKeys } from "../../lib/queryKeys.js";
import { eventsService } from "../../services/eventsService.js";

export function AdminEventsPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [seatsTarget, setSeatsTarget] = useState<EventRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventRecord | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.admin.events,
    queryFn: ({ signal }) => eventsService.adminOverview(signal),
  });

  const addSeatsMutation = useMutation({
    mutationFn: ({ eventId, seats }: { eventId: string; seats: number }) =>
      eventsService.addSeats(eventId, seats),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.admin.events });
      void queryClient.invalidateQueries({ queryKey: queryKeys.events.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.events.detail(updated.id) });
      pushToast({
        tone: "success",
        title: "Seat inventory updated",
        description: `${updated.eventCode} now has ${updated.availableSeats} available seats (${updated.totalSeats} total).`,
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (eventId: string) => eventsService.delete(eventId),
    onSuccess: (_res, eventId) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.admin.events });
      void queryClient.invalidateQueries({ queryKey: queryKeys.events.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.events.detail(eventId) });
      pushToast({
        tone: "success",
        title: "Event deleted",
        description: "The event has been removed from customer discovery.",
      });
    },
  });

  const filteredEvents = (data?.events ?? []).filter((evt) => {
    if (categoryFilter && evt.category !== categoryFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        evt.name.toLowerCase().includes(q) ||
        evt.eventCode.toLowerCase().includes(q) ||
        evt.venue.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#14251F]">Event management</h1>
          <p className="mt-1 text-sm text-[#65716D]">
            Create events, update pricing or schedules, expand capacity, and manage lifecycle status.
          </p>
        </div>
        <Link to="/admin/events/new">
          <Button>
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Create event
          </Button>
        </Link>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-[#E1E7E3] bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#65716D]"
            aria-hidden="true"
          />
          <label htmlFor="admin-events-search" className="sr-only">
            Filter events
          </label>
          <Input
            id="admin-events-search"
            placeholder="Filter by code, name, or venue..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <label htmlFor="admin-category-filter" className="sr-only">
          Category filter
        </label>
        <select
          id="admin-category-filter"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="min-h-10 rounded-lg border border-[#E1E7E3] bg-white px-3 text-sm text-[#14251F]"
        >
          <option value="">All categories</option>
          {EVENT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {CATEGORY_LABELS[cat]}
            </option>
          ))}
        </select>
      </div>

      {isLoading && <Skeleton className="h-72 w-full rounded-xl" />}

      {isError && (
        <div role="alert" className="rounded-xl border border-[#FECACA] bg-white p-8 text-center">
          <p className="font-semibold text-[#14251F]">Unable to load events</p>
          <p className="mt-1 text-sm text-[#65716D]">
            {error instanceof Error ? error.message : "Try again."}
          </p>
          <Button variant="outline" onClick={() => refetch()} className="mt-4">
            Retry
          </Button>
        </div>
      )}

      {!isLoading && !isError && (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto rounded-xl border border-[#E1E7E3] bg-white md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E1E7E3] bg-[#F7F7F2] text-xs font-semibold uppercase tracking-wide text-[#65716D]">
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Event &amp; Venue</th>
                  <th className="px-4 py-3">Start</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Inventory</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E7E3]">
                {filteredEvents.map((evt) => {
                  const state = getEventAvailabilityState(
                    evt.availableSeats,
                    evt.totalSeats,
                    evt.startsAt,
                  );
                  return (
                    <tr key={evt.id} className="hover:bg-[#F7F7F2]/60">
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-[#22634D]">
                        {evt.eventCode}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#14251F]">{evt.name}</p>
                        <p className="text-xs text-[#65716D]">
                          {CATEGORY_LABELS[evt.category]} • {evt.venue}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#65716D]">
                        {formatEventDateTime(evt.startsAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-medium text-[#14251F] tabular-nums">
                        {formatInrFromMinor(evt.ticketPriceMinor)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-[#14251F]">
                        {evt.availableSeats} / {evt.totalSeats}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <AvailabilityBadge state={state} availableSeats={evt.availableSeats} />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex justify-end gap-1.5">
                          <Link
                            to={`/events/${evt.id}`}
                            aria-label={`View ${evt.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E1E7E3] text-[#14251F] hover:bg-[#F7F7F2]"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </Link>
                          <Link
                            to={`/admin/events/${evt.id}/edit`}
                            aria-label={`Edit ${evt.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E1E7E3] text-[#14251F] hover:bg-[#F7F7F2]"
                          >
                            <Edit className="h-4 w-4" aria-hidden="true" />
                          </Link>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={state === "STARTED"}
                            onClick={() => setSeatsTarget(evt)}
                            aria-label={`Add seats to ${evt.name}`}
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            Seats
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setDeleteTarget(evt)}
                            aria-label={`Delete ${evt.name}`}
                            className="text-[#B91C1C] hover:bg-[#FEE2E2]/50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredEvents.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-sm text-[#65716D]">
                      No matching events found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {filteredEvents.map((evt) => {
              const state = getEventAvailabilityState(
                evt.availableSeats,
                evt.totalSeats,
                evt.startsAt,
              );
              return (
                <article
                  key={evt.id}
                  className="space-y-3 rounded-xl border border-[#E1E7E3] bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge tone="neutral">{evt.eventCode}</Badge>
                    <AvailabilityBadge state={state} availableSeats={evt.availableSeats} />
                  </div>
                  <div>
                    <h2 className="font-display text-base font-bold text-[#14251F]">{evt.name}</h2>
                    <p className="text-xs text-[#65716D]">
                      {formatEventDateTime(evt.startsAt)} • {evt.venue}
                    </p>
                  </div>
                  <div className="flex justify-between text-sm font-semibold tabular-nums">
                    <span>{formatInrFromMinor(evt.ticketPriceMinor)}</span>
                    <span>
                      {evt.availableSeats} / {evt.totalSeats} seats
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 border-t border-[#E1E7E3] pt-3">
                    <Link to={`/admin/events/${evt.id}/edit`}>
                      <Button size="sm" variant="outline">
                        Edit
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={state === "STARTED"}
                      onClick={() => setSeatsTarget(evt)}
                    >
                      Add seats
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => setDeleteTarget(evt)}>
                      Delete
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      <AddSeatsDialog
        event={seatsTarget}
        open={seatsTarget !== null}
        onOpenChange={(open) => {
          if (!open) setSeatsTarget(null);
        }}
        onConfirm={async (eventId, seats) => {
          await addSeatsMutation.mutateAsync({ eventId, seats });
        }}
      />

      <DeleteEventDialog
        event={deleteTarget}
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        onConfirm={async (eventId) => {
          await deleteMutation.mutateAsync(eventId);
        }}
      />
    </div>
  );
}
