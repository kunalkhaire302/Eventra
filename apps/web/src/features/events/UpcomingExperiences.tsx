import {
  CATEGORY_LABELS,
  formatEventDateTime,
  formatInrFromMinor,
  getEventAvailabilityState,
  type EventRecord,
} from "@eventra/shared";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AvailabilityBadge, Badge } from "../../components/ui/Badge.js";
import { Button, LinkButton } from "../../components/ui/Button.js";
import {
  getEventImageSrcSet,
  getNextFallbackImage,
  resolveEventImage,
} from "../../lib/eventImages.js";
import { EventCard } from "./EventCard.js";

function SpotlightLeadEvent({ event }: { event: EventRecord }) {
  const resolvedSrc = resolveEventImage(event.imageUrl, event.category, "hero");
  const [imgSrc, setImgSrc] = useState(resolvedSrc);

  useEffect(() => {
    setImgSrc(resolvedSrc);
  }, [resolvedSrc]);

  const availabilityState = getEventAvailabilityState(
    event.availableSeats,
    event.totalSeats,
    event.startsAt,
  );
  const isDisabled = availabilityState === "SOLD_OUT" || availabilityState === "STARTED";

  return (
    <article className="group grid min-w-0 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)] lg:grid-cols-12">
      <Link
        to={`/events/${event.id}`}
        tabIndex={-1}
        aria-hidden="true"
        className="relative aspect-[16/9] min-w-0 overflow-hidden bg-[var(--color-velvet)] lg:col-span-7 lg:aspect-auto lg:min-h-[340px]"
      >
        <img
          src={imgSrc}
          srcSet={getEventImageSrcSet(imgSrc)}
          sizes="(max-width: 1024px) 100vw, 58vw"
          alt=""
          width={1600}
          height={900}
          loading="eager"
          fetchPriority="high"
          decoding="sync"
          onError={() => {
            const next = getNextFallbackImage(imgSrc, event.category, "hero");
            if (next) setImgSrc(next);
          }}
          className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex min-w-0 flex-col justify-between p-5 sm:p-8 lg:col-span-5">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Badge tone="velvet">Featured Next</Badge>
              <Badge tone="bordeaux">{CATEGORY_LABELS[event.category]}</Badge>
            </div>
            <AvailabilityBadge
              state={availabilityState}
              availableSeats={event.availableSeats}
            />
          </div>

          <h3 className="font-editorial text-2xl font-semibold leading-tight text-[var(--color-fg)] sm:text-3xl">
            <Link
              to={`/events/${event.id}`}
              className="transition-colors hover:text-[var(--color-bordeaux)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
            >
              {event.name}
            </Link>
          </h3>

          <p className="line-clamp-3 text-sm leading-relaxed text-[var(--color-fg-muted)]">
            {event.description}
          </p>

          <dl className="space-y-2 border-t border-[var(--color-border)] pt-4 text-xs text-[var(--color-fg-muted)]">
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-[var(--color-bordeaux)]" aria-hidden="true" />
              <dt className="sr-only">Date and time</dt>
              <dd className="font-medium text-[var(--color-fg)]">
                {formatEventDateTime(event.startsAt)}
              </dd>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--color-bordeaux)]" aria-hidden="true" />
              <dt className="sr-only">Venue</dt>
              <dd title={event.venue}>{event.venue}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 flex items-center justify-between gap-4 border-t border-[var(--color-border)] pt-5">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--color-fg-muted)]">
              Starting from
            </span>
            <span className="font-display text-2xl font-extrabold text-[var(--color-fg)] tabular-nums">
              {event.ticketPriceMinor === 0 ? "Free" : formatInrFromMinor(event.ticketPriceMinor)}
            </span>
          </div>

          {isDisabled ? (
            <Button disabled type="button" variant="secondary">
              {availabilityState === "STARTED" ? "Started" : "Sold out"}
            </Button>
          ) : (
            <LinkButton to={`/events/${event.id}`} variant="primary">
              <span>View experience</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </LinkButton>
          )}
        </div>
      </div>
    </article>
  );
}

function ChronologicalLedgerRow({ event }: { event: EventRecord }) {
  const resolvedSrc = resolveEventImage(event.imageUrl, event.category, "thumb");
  const [imgSrc, setImgSrc] = useState(resolvedSrc);

  useEffect(() => {
    setImgSrc(resolvedSrc);
  }, [resolvedSrc]);

  const availabilityState = getEventAvailabilityState(
    event.availableSeats,
    event.totalSeats,
    event.startsAt,
  );
  const isDisabled = availabilityState === "SOLD_OUT" || availabilityState === "STARTED";

  return (
    <article className="group flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-1 items-start gap-4 sm:items-center">
        <Link
          to={`/events/${event.id}`}
          tabIndex={-1}
          aria-hidden="true"
          className="h-18 w-28 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-velvet)]"
        >
          <img
            src={imgSrc}
            alt=""
            width={320}
            height={180}
            loading="lazy"
            decoding="async"
            onError={() => {
              const next = getNextFallbackImage(imgSrc, event.category, "thumb");
              if (next) setImgSrc(next);
            }}
            className="h-full w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.05]"
          />
        </Link>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="bordeaux">{CATEGORY_LABELS[event.category]}</Badge>
            <span className="font-mono text-[11px] text-[var(--color-fg-muted)]">
              {event.eventCode}
            </span>
          </div>

          <h3 className="font-editorial text-xl font-semibold text-[var(--color-fg)]">
            <Link
              to={`/events/${event.id}`}
              className="transition-colors hover:text-[var(--color-bordeaux)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
            >
              {event.name}
            </Link>
          </h3>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--color-fg-muted)]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-fg)]">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-[var(--color-bordeaux)]" aria-hidden="true" />
              {formatEventDateTime(event.startsAt)}
            </span>
            <span className="inline-flex min-w-0 max-w-full items-center gap-1.5" title={event.venue}>
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--color-bordeaux)]" aria-hidden="true" />
              <span className="truncate">{event.venue}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-4 border-t border-[var(--color-border)] pt-3 sm:border-t-0 sm:pt-0">
        <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-1">
          <span className="font-display text-lg font-extrabold text-[var(--color-fg)] tabular-nums">
            {event.ticketPriceMinor === 0 ? "Free" : formatInrFromMinor(event.ticketPriceMinor)}
          </span>
          <AvailabilityBadge
            state={availabilityState}
            availableSeats={event.availableSeats}
          />
        </div>

        {isDisabled ? (
          <Button disabled type="button" size="sm" variant="secondary">
            {availabilityState === "STARTED" ? "Started" : "Sold out"}
          </Button>
        ) : (
          <LinkButton to={`/events/${event.id}`} size="sm" variant="outline">
            <span>View experience</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </LinkButton>
        )}
      </div>
    </article>
  );
}

export function UpcomingExperiences({
  events,
  isEditorialBrowse,
}: {
  events: EventRecord[];
  isEditorialBrowse: boolean;
}) {
  if (!isEditorialBrowse || events.length < 3) {
    return (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {events.map((evt, index) => (
          <EventCard key={evt.id} event={evt} priority={index < 3} />
        ))}
      </div>
    );
  }

  const spotlight = events[0]!;
  const showcasePair = events.slice(1, 3);
  const ledgerRows = events.slice(3);

  return (
    <div className="space-y-10">
      <SpotlightLeadEvent event={spotlight} />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {showcasePair.map((evt) => (
          <EventCard key={evt.id} event={evt} priority={false} />
        ))}
      </div>

      {ledgerRows.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-baseline justify-between border-b border-[var(--color-border-strong)] pb-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-[0.16em] text-[var(--color-fg)]">
              Chronological Programme
            </h3>
            <span className="text-xs text-[var(--color-fg-muted)] tabular-nums">
              {ledgerRows.length} additional fixture{ledgerRows.length === 1 ? "" : "s"}
            </span>
          </div>
          <div className="divide-y divide-[var(--color-border)] border-b border-[var(--color-border-strong)]">
            {ledgerRows.map((evt) => (
              <ChronologicalLedgerRow key={evt.id} event={evt} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
