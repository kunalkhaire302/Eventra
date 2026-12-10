import {
  CATEGORY_LABELS,
  EVENT_CATEGORIES,
  formatEventDateTime,
  formatInrFromMinor,
  getEventAvailabilityState,
  type EventRecord,
} from "@eventra/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit, Eye, Plus, PlusCircle, RotateCcw, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AvailabilityBadge, Badge } from "../../components/ui/Badge.js";
import { Button, LinkButton } from "../../components/ui/Button.js";
import { Card } from "../../components/ui/Card.js";
import { ErrorState, ProgressBar } from "../../components/ui/Feedback.js";
import { Input, Select } from "../../components/ui/Input.js";
import { PageHeader } from "../../components/ui/Navigation.js";
import { Skeleton } from "../../components/ui/Skeleton.js";
import { useToast } from "../../components/ui/Toast.js";
import { AddSeatsDialog } from "../../features/admin/AddSeatsDialog.js";
import { DeleteEventDialog } from "../../features/admin/DeleteEventDialog.js";
import { getNextFallbackImage, resolveEventImage } from "../../lib/eventImages.js";
import { queryKeys } from "../../lib/queryKeys.js";
import { eventsService } from "../../services/eventsService.js";

function EventThumb({ event }: { event: EventRecord }) {
  const resolved = resolveEventImage(event.imageUrl, event.category, "thumb");
  const [src, setSrc] = useState(resolved);

  useEffect(() => {
    setSrc(resolved);
  }, [resolved]);

  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      width={320}
      height={180}
      onError={() => {
        const next = getNextFallbackImage(src, event.category, "thumb");
        if (next) setSrc(next);
      }}
      className="h-8 w-14 shrink-0 rounded-md border border-[var(--color-border)] bg-[var(--color-midnight-pine)] object-cover"
    />
  );
}

export function AdminEventsPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sortBy, setSortBy] = useState<"date_asc" | "seats_asc" | "price_desc">("date_asc");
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

  const filteredEvents = (data?.events ?? [])
    .filter((evt) => {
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
    })
    .sort((a, b) => {
      if (sortBy === "seats_asc") return a.availableSeats - b.availableSeats;
      if (sortBy === "price_desc") return b.ticketPriceMinor - a.ticketPriceMinor;
      return Date.parse(a.startsAt) - Date.parse(b.startsAt);
    });

  const hasFilters = Boolean(search.trim() || categoryFilter);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Inventory & Schedules"
        title="Event management"
        description="Create events, update schedules or pricing, expand capacity, and manage lifecycle status."
        breadcrumbs={[{ label: "Admin", to: "/admin" }, { label: "Manage events" }]}
        actions={
          <LinkButton to="/admin/events/new" variant="midnight">
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Create event
          </LinkButton>
        }
      />

      <Card className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-fg-muted)]"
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

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="admin-category-filter" className="sr-only">
            Category filter
          </label>
          <Select
            id="admin-category-filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-auto min-w-[160px]"
          >
            <option value="">All categories</option>
            {EVENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
          </Select>

          <label htmlFor="admin-sort-filter" className="sr-only">
            Sort events
          </label>
          <Select
            id="admin-sort-filter"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="w-auto min-w-[160px]"
          >
            <option value="date_asc">Start date</option>
            <option value="seats_asc">Lowest seats</option>
            <option value="price_desc">Highest price</option>
          </Select>

          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearch("");
                setCategoryFilter("");
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </Button>
          )}
        </div>
      </Card>

      {!isLoading && !isError && (
        <p className="text-xs font-medium text-[var(--color-fg-muted)] tabular-nums" aria-live="polite">
          Showing {filteredEvents.length} of {data?.events.length ?? 0} active events
        </p>
      )}

      {isLoading && <Skeleton className="h-72 w-full rounded-xl" />}

      {isError && (
        <ErrorState
          title="Unable to load events"
          message={error instanceof Error ? error.message : "Try again."}
          onRetry={() => refetch()}
        />
      )}

      {!isLoading && !isError && filteredEvents.length === 0 && (
        <p className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-12 text-center text-sm text-[var(--color-fg-muted)] shadow-[var(--shadow-xs)]">
          No matching events found.
        </p>
      )}

      {!isLoading && !isError && filteredEvents.length > 0 && (
        <>
          {/* Desktop enterprise table */}
          <div className="hidden overflow-x-auto rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)] md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-[var(--color-bg)] text-[11px] font-semibold uppercase tracking-wide text-[var(--color-fg-muted)]">
                  <th className="px-2.5 py-3">Code</th>
                  <th className="px-2.5 py-3">Event &amp; Venue</th>
                  <th className="px-2.5 py-3">Start</th>
                  <th className="px-2.5 py-3">Price</th>
                  <th className="px-2.5 py-3">Inventory</th>
                  <th className="px-2.5 py-3">Status</th>
                  <th className="px-2.5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {filteredEvents.map((evt) => {
                  const state = getEventAvailabilityState(
                    evt.availableSeats,
                    evt.totalSeats,
                    evt.startsAt,
                  );
                  const reserved = Math.max(0, evt.totalSeats - evt.availableSeats);

                  return (
                    <tr key={evt.id} className="transition-colors hover:bg-[var(--color-bg)]/60">
                      <td
                        className="max-w-[125px] truncate whitespace-nowrap px-2.5 py-3 font-mono text-xs font-semibold text-[var(--color-primary)] 2xl:max-w-none"
                        title={evt.eventCode}
                      >
                        {evt.eventCode}
                      </td>
                      <td className="px-2.5 py-3">
                        <div className="flex items-center gap-2.5">
                          <EventThumb event={evt} />
                          <div className="max-w-[140px] 2xl:max-w-[220px]">
                            <p className="truncate font-semibold text-[var(--color-fg)]" title={evt.name}>
                              {evt.name}
                            </p>
                            <p className="truncate text-xs text-[var(--color-fg-muted)]" title={evt.venue}>
                              {CATEGORY_LABELS[evt.category]} • {evt.venue}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-3 text-xs text-[var(--color-fg-muted)]">
                        {formatEventDateTime(evt.startsAt)}
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-3 font-medium text-[var(--color-fg)] tabular-nums">
                        {formatInrFromMinor(evt.ticketPriceMinor)}
                      </td>
                      <td className="w-24 px-2.5 py-3">
                        <div className="space-y-1">
                          <span className="block whitespace-nowrap text-xs font-semibold text-[var(--color-fg)] tabular-nums">
                            {evt.availableSeats} / {evt.totalSeats}
                          </span>
                          <ProgressBar
                            value={reserved}
                            max={evt.totalSeats}
                            label={`${evt.name} seat occupancy`}
                            tone={state === "SOLD_OUT" ? "danger" : state === "LIMITED" ? "warning" : "primary"}
                          />
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-3">
                        <AvailabilityBadge state={state} availableSeats={evt.availableSeats} />
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-3">
                        <div className="flex justify-end gap-1">
                          <Link
                            to={`/events/${evt.id}`}
                            aria-label={`View ${evt.name}`}
                            title="View public event"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-fg)] transition-colors hover:bg-[var(--color-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                          <Link
                            to={`/admin/events/${evt.id}/edit`}
                            aria-label={`Edit ${evt.name}`}
                            title="Edit event"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-fg)] transition-colors hover:bg-[var(--color-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                          >
                            <Edit className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={state === "STARTED"}
                            onClick={() => setSeatsTarget(evt)}
                            aria-label={`Add seats to ${evt.name}`}
                            title="Add seats"
                            className="min-h-8 w-8 p-0! 2xl:w-auto 2xl:px-2.5! text-xs"
                          >
                            <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span className="hidden 2xl:inline">Seats</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setDeleteTarget(evt)}
                            aria-label={`Delete ${evt.name}`}
                            title="Delete event"
                            className="min-h-8 w-8 p-0! text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)]/50"
                          >
                            <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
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
                  className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-xs)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge tone="neutral">{evt.eventCode}</Badge>
                    <AvailabilityBadge state={state} availableSeats={evt.availableSeats} />
                  </div>
                  <div className="flex items-start gap-3">
                    <EventThumb event={evt} />
                    <div className="min-w-0">
                      <h2 className="truncate font-display text-base font-bold text-[var(--color-fg)]">
                        {evt.name}
                      </h2>
                      <p className="text-xs text-[var(--color-fg-muted)]">
                        {formatEventDateTime(evt.startsAt)} • {evt.venue}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-[var(--color-border)] pt-3 text-sm">
                    <span className="font-semibold tabular-nums">
                      {formatInrFromMinor(evt.ticketPriceMinor)}
                    </span>
                    <span className="text-xs text-[var(--color-fg-muted)] tabular-nums">
                      {evt.availableSeats} / {evt.totalSeats} seats
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <LinkButton to={`/admin/events/${evt.id}/edit`} variant="outline" size="sm">
                      Edit
                    </LinkButton>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={state === "STARTED"}
                      onClick={() => setSeatsTarget(evt)}
                    >
                      Add seats
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setDeleteTarget(evt)}
                      className="text-[var(--color-danger)]"
                    >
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
        open={Boolean(seatsTarget)}
        onOpenChange={(open) => {
          if (!open) setSeatsTarget(null);
        }}
        onConfirm={async (eventId, seats) => {
          await addSeatsMutation.mutateAsync({ eventId, seats });
        }}
      />

      <DeleteEventDialog
        event={deleteTarget}
        open={Boolean(deleteTarget)}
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
