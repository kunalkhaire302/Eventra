import {
  CATEGORY_LABELS,
  EVENT_CATEGORIES,
  formatEventDateTime,
  formatInrFromMinor,
  getEventAvailabilityState,
} from "@eventra/shared";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Layers,
  PlusCircle,
  Ticket,
} from "lucide-react";
import { AvailabilityBadge } from "../../components/ui/Badge.js";
import { LinkButton } from "../../components/ui/Button.js";
import { Card, KpiCard } from "../../components/ui/Card.js";
import { ErrorState, ProgressBar } from "../../components/ui/Feedback.js";
import { PageHeader } from "../../components/ui/Navigation.js";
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
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-24 w-full" />
        <div className="grid gap-6 lg:grid-cols-12">
          <Skeleton className="h-72 lg:col-span-7" />
          <Skeleton className="h-72 lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <ErrorState
        title="Failed to load overview"
        message={error instanceof Error ? error.message : "Please try again."}
        onRetry={() => refetch()}
      />
    );
  }

  const nowMs = Date.now();
  const upcomingEvents = data.events.filter((e) => Date.parse(e.startsAt) > nowMs);
  const attentionEvents = upcomingEvents.filter((e) => {
    const st = getEventAvailabilityState(e.availableSeats, e.totalSeats, e.startsAt);
    return st === "SOLD_OUT" || st === "LIMITED";
  });

  const categoryCounts = EVENT_CATEGORIES.map((cat) => ({
    category: cat,
    label: CATEGORY_LABELS[cat],
    count: data.events.filter((e) => e.category === cat).length,
  })).filter((c) => c.count > 0);
  const maxCatCount = Math.max(1, ...categoryCounts.map((c) => c.count));

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Eventra Studio · Operations"
        title="Operations overview"
        description="Live database telemetry across scheduled experiences, confirmed reservations, and remaining seat capacity."
        breadcrumbs={[{ label: "Eventra Studio" }, { label: "Overview" }]}
        actions={
          <LinkButton to="/admin/events/new" variant="primary">
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Create event
          </LinkButton>
        }
      />

      {/* Compact Hairline Operational Telemetry Strip */}
      <section
        aria-label="Database metrics"
        className="grid gap-4 border-y border-[var(--color-border-strong)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-xs)] sm:grid-cols-2 lg:grid-cols-5"
      >
        <KpiCard
          label="Total events"
          value={data.metrics.totalEvents}
          icon={<Layers className="h-4 w-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Upcoming events"
          value={data.metrics.upcomingEvents}
          icon={<CalendarDays className="h-4 w-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Sold-out upcoming"
          value={data.metrics.soldOutUpcomingEvents}
          icon={<AlertTriangle className="h-4 w-4" aria-hidden="true" />}
          highlight={data.metrics.soldOutUpcomingEvents > 0}
        />
        <KpiCard
          label="Confirmed tickets"
          value={data.metrics.confirmedTicketCount}
          icon={<Ticket className="h-4 w-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Available inventory"
          value={data.metrics.availableTicketInventory}
          icon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
        />
      </section>

      {/* Real Database-Derived Visualizations */}
      <div className="grid gap-8 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] pb-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-[var(--color-bordeaux)]" aria-hidden="true" />
              <h2 className="font-display text-base font-bold uppercase tracking-wider text-[var(--color-fg)]">
                Upcoming seat utilization
              </h2>
            </div>
            <span className="text-xs text-[var(--color-fg-muted)]">Booked vs capacity</span>
          </div>

          <div className="mt-5 space-y-4">
            {upcomingEvents.slice(0, 6).map((evt) => {
              const booked = Math.max(0, evt.totalSeats - evt.availableSeats);
              const state = getEventAvailabilityState(
                evt.availableSeats,
                evt.totalSeats,
                evt.startsAt,
              );
              const pct = evt.totalSeats > 0 ? Math.round((booked / evt.totalSeats) * 100) : 0;

              return (
                <div key={evt.id} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[var(--color-fg)]">
                      <span className="mr-2 font-mono text-[var(--color-bordeaux)]">
                        {evt.eventCode}
                      </span>
                      {evt.name}
                    </span>
                    <span className="text-[var(--color-fg-muted)] tabular-nums">
                      {booked} / {evt.totalSeats} booked ({pct}%)
                    </span>
                  </div>
                  <ProgressBar
                    value={booked}
                    max={evt.totalSeats}
                    label={`${evt.name} utilization: ${pct}%`}
                    tone={
                      state === "SOLD_OUT"
                        ? "danger"
                        : state === "LIMITED"
                          ? "warning"
                          : "bordeaux"
                    }
                  />
                </div>
              );
            })}
            {upcomingEvents.length === 0 && (
              <p className="py-6 text-center text-sm text-[var(--color-fg-muted)]">
                No upcoming events scheduled.
              </p>
            )}
          </div>
        </Card>

        <div className="space-y-6 lg:col-span-5">
          <Card className="p-6">
            <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] pb-4">
              <h2 className="font-display text-base font-bold uppercase tracking-wider text-[var(--color-fg)]">
                Category distribution
              </h2>
              <span className="text-xs text-[var(--color-fg-muted)] tabular-nums">
                {data.events.length} active
              </span>
            </div>

            <div className="mt-4 space-y-3.5">
              {categoryCounts.map((item, idx) => (
                <div key={item.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--color-fg)]">{item.label}</span>
                    <span className="font-semibold text-[var(--color-fg-muted)] tabular-nums">
                      {item.count} event{item.count === 1 ? "" : "s"}
                    </span>
                  </div>
                  <ProgressBar
                    value={item.count}
                    max={maxCatCount}
                    label={`${item.label} event share`}
                    tone={idx % 2 === 0 ? "velvet" : "mauve"}
                  />
                </div>
              ))}
              {categoryCounts.length === 0 && (
                <p className="py-6 text-center text-sm text-[var(--color-fg-muted)]">
                  No categories populated yet.
                </p>
              )}
            </div>
          </Card>

          {attentionEvents.length > 0 && (
            <div className="rounded-[var(--radius-lg)] border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-warning-fg)]">
                  Inventory attention ({attentionEvents.length})
                </p>
                <LinkButton to="/admin/events" variant="outline" size="sm">
                  Review seats
                </LinkButton>
              </div>
              <ul className="mt-3 space-y-2 text-xs text-[var(--color-warning-fg)]">
                {attentionEvents.slice(0, 4).map((evt) => (
                  <li
                    key={evt.id}
                    className="flex items-center justify-between gap-3 border-t border-[var(--color-warning-border)]/70 pt-2 first:border-t-0 first:pt-0"
                  >
                    <span className="truncate font-semibold">{evt.name}</span>
                    <span className="shrink-0 font-mono font-bold tabular-nums">
                      {evt.availableSeats} left
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Chronological Operations Ledger */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4 border-b border-[var(--color-border-strong)] pb-3">
          <h2 className="font-display text-base font-bold uppercase tracking-wider text-[var(--color-fg)]">
            Scheduled events ledger
          </h2>
          <LinkButton to="/admin/events" variant="ghost" size="sm">
            <span>Manage all</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </LinkButton>
        </div>

        <div className="divide-y divide-[var(--color-border)] border-b border-[var(--color-border-strong)] bg-[var(--color-surface)] px-5">
          {data.events.slice(0, 6).map((evt) => {
            const state = getEventAvailabilityState(
              evt.availableSeats,
              evt.totalSeats,
              evt.startsAt,
            );
            return (
              <div key={evt.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[var(--color-bordeaux)]">
                      {evt.eventCode}
                    </span>
                    <AvailabilityBadge state={state} availableSeats={evt.availableSeats} />
                  </div>
                  <p className="mt-1 font-display text-base font-bold text-[var(--color-fg)]">
                    {evt.name}
                  </p>
                  <p className="text-xs text-[var(--color-fg-muted)]">
                    {formatEventDateTime(evt.startsAt)} · {evt.venue}
                  </p>
                </div>
                <div className="flex items-center gap-5">
                  <div className="text-right">
                    <p className="text-sm font-bold text-[var(--color-fg)] tabular-nums">
                      {formatInrFromMinor(evt.ticketPriceMinor)}
                    </p>
                    <p className="text-xs text-[var(--color-fg-muted)] tabular-nums">
                      {evt.availableSeats} / {evt.totalSeats} seats
                    </p>
                  </div>
                  <LinkButton to={`/admin/events/${evt.id}/edit`} variant="outline" size="sm">
                    Edit
                  </LinkButton>
                </div>
              </div>
            );
          })}
          {data.events.length === 0 && (
            <p className="py-8 text-center text-sm text-[var(--color-fg-muted)]">
              No events created yet. Create your first event to start accepting bookings.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
