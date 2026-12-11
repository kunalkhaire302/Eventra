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

export function EventCard({
  event,
  priority = false,
  previewOnly = false,
}: {
  event: EventRecord;
  priority?: boolean;
  previewOnly?: boolean;
}) {
  const resolvedSrc = resolveEventImage(event.imageUrl, event.category, "card");
  const [imgSrc, setImgSrc] = useState(resolvedSrc);

  useEffect(() => {
    setImgSrc(resolvedSrc);
  }, [resolvedSrc]);

  const handleImageError = (failedSrc?: string) => {
    setImgSrc((curr) => {
      if (failedSrc && curr !== failedSrc) return curr;
      return getNextFallbackImage(curr, event.category, "card") ?? curr;
    });
  };

  const availabilityState = getEventAvailabilityState(
    event.availableSeats,
    event.totalSeats,
    event.startsAt,
  );
  const isDisabled = availabilityState === "SOLD_OUT" || availabilityState === "STARTED";

  const srcSet = getEventImageSrcSet(imgSrc);
  const mediaContent = (
    <img
      src={imgSrc}
      srcSet={srcSet}
      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 45vw"
      alt=""
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding={priority ? "sync" : "async"}
      width={800}
      height={450}
      onError={(e) => handleImageError(e.currentTarget.getAttribute("src") ?? undefined)}
      className="h-full w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.03]"
    />
  );

  return (
    <article className="group flex flex-col overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--color-border-strong)] hover:shadow-[var(--shadow-sm)]">
      {previewOnly ? (
        <div className="relative block aspect-[16/9] w-full overflow-hidden bg-[var(--color-velvet)]">
          {mediaContent}
        </div>
      ) : (
        <Link
          to={`/events/${event.id}`}
          tabIndex={-1}
          aria-hidden="true"
          className="relative block aspect-[16/9] w-full overflow-hidden bg-[var(--color-velvet)]"
        >
          {mediaContent}
        </Link>
      )}

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge tone="bordeaux">{CATEGORY_LABELS[event.category]}</Badge>
            <AvailabilityBadge
              state={availabilityState}
              availableSeats={event.availableSeats}
            />
          </div>

          <h2 className="mt-3 font-editorial text-xl font-semibold leading-snug text-[var(--color-fg)]">
            {previewOnly ? (
              <span>{event.name}</span>
            ) : (
              <Link
                to={`/events/${event.id}`}
                className="rounded-[var(--radius-xs)] transition-colors hover:text-[var(--color-bordeaux)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
              >
                {event.name}
              </Link>
            )}
          </h2>

          {/* Accessible image reference synced for screen readers & tests */}
          <img
            src={imgSrc}
            alt={event.name}
            onError={(e) => handleImageError(e.currentTarget.getAttribute("src") ?? undefined)}
            className="sr-only"
          />

          <dl className="mt-3.5 space-y-1.5 border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-fg-muted)]">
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
              <dd className="truncate" title={event.venue}>
                {event.venue}
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-fg-muted)]">
              Admission
            </span>
            <span className="font-display text-lg font-extrabold text-[var(--color-fg)] tabular-nums">
              {event.ticketPriceMinor === 0 ? "Free" : formatInrFromMinor(event.ticketPriceMinor)}
            </span>
          </div>

          {isDisabled || previewOnly ? (
            <Button
              disabled={isDisabled}
              type="button"
              size="sm"
              variant={isDisabled ? "secondary" : "primary"}
            >
              {availabilityState === "STARTED"
                ? "Started"
                : availabilityState === "SOLD_OUT"
                  ? "Sold out"
                  : "Book tickets"}
            </Button>
          ) : (
            <LinkButton to={`/events/${event.id}`} size="sm" variant="primary">
              <span>Book tickets</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </LinkButton>
          )}
        </div>
      </div>
    </article>
  );
}
