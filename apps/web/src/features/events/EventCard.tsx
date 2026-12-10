import {
  CATEGORY_LABELS,
  formatEventDateTime,
  formatInrFromMinor,
  getEventAvailabilityState,
  type EventRecord,
} from "@eventra/shared";
import { Calendar, MapPin } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { AvailabilityBadge, Badge } from "../../components/ui/Badge.js";
import { Button } from "../../components/ui/Button.js";
import { getCategoryFallbackImage, resolveEventImage } from "../../lib/eventImages.js";

export function EventCard({ event }: { event: EventRecord }) {
  const fallbackSrc = getCategoryFallbackImage(event.category);
  const [imgSrc, setImgSrc] = useState(() => resolveEventImage(event.imageUrl, event.category));
  const availabilityState = getEventAvailabilityState(
    event.availableSeats,
    event.totalSeats,
    event.startsAt,
  );
  const isDisabled = availabilityState === "SOLD_OUT" || availabilityState === "STARTED";

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-[#E1E7E3] bg-white transition-shadow hover:shadow-md">
      <Link
        to={`/events/${event.id}`}
        className="block aspect-video w-full overflow-hidden bg-[#14251F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#22634D]"
      >
        <img
          src={imgSrc}
          alt={event.name}
          onError={() => setImgSrc(fallbackSrc)}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge tone="primary">{CATEGORY_LABELS[event.category]}</Badge>
            <AvailabilityBadge
              state={availabilityState}
              availableSeats={event.availableSeats}
            />
          </div>

          <h2 className="mt-3 font-display text-lg font-bold leading-snug text-[#14251F]">
            <Link
              to={`/events/${event.id}`}
              className="hover:text-[#22634D] focus-visible:outline-none focus-visible:underline"
            >
              {event.name}
            </Link>
          </h2>

          <dl className="mt-3 space-y-1.5 text-xs text-[#65716D]">
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-[#22634D]" aria-hidden="true" />
              <dt className="sr-only">Date and time</dt>
              <dd>{formatEventDateTime(event.startsAt)}</dd>
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#22634D]" aria-hidden="true" />
              <dt className="sr-only">Venue</dt>
              <dd className="truncate">{event.venue}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[#E1E7E3] pt-4">
          <div>
            <span className="block text-[11px] font-medium uppercase tracking-wide text-[#65716D]">
              Ticket price
            </span>
            <span className="font-display text-lg font-bold text-[#14251F] tabular-nums">
              {event.ticketPriceMinor === 0 ? "Free" : formatInrFromMinor(event.ticketPriceMinor)}
            </span>
          </div>

          {isDisabled ? (
            <Button disabled size="sm" variant="secondary">
              {availabilityState === "STARTED" ? "Started" : "Sold out"}
            </Button>
          ) : (
            <Link to={`/events/${event.id}`}>
              <Button size="sm">Book tickets</Button>
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
