import {
  CATEGORY_LABELS,
  EVENT_CATEGORIES,
  type EventCategory,
  type EventRecord,
} from "@eventra/shared";
import { useState } from "react";
import { Button } from "../../components/ui/Button.js";
import { Input, Textarea } from "../../components/ui/Input.js";
import { ApiClientError } from "../../lib/api.js";

export interface EventFormSubmitPayload {
  eventCode: string;
  name: string;
  description: string;
  venue: string;
  category: EventCategory;
  startsAt: string;
  ticketPriceMinor: number;
  totalSeats: number;
  imageUrl: string | null;
}

function toLocalDateAndTime(isoUtc?: string): { date: string; time: string } {
  const d = isoUtc ? new Date(isoUtc) : new Date(Date.now() + 7 * 86_400_000);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return { date: `${yyyy}-${mm}-${dd}`, time: `${hh}:${min}` };
}

export function EventForm({
  mode,
  initialEvent,
  onSubmit,
  onCancel,
}: {
  mode: "create" | "edit";
  initialEvent?: EventRecord;
  onSubmit: (payload: EventFormSubmitPayload) => Promise<void>;
  onCancel: () => void;
}) {
  const initialDt = toLocalDateAndTime(initialEvent?.startsAt);

  const [eventCode, setEventCode] = useState(initialEvent?.eventCode ?? "");
  const [name, setName] = useState(initialEvent?.name ?? "");
  const [category, setCategory] = useState<EventCategory>(initialEvent?.category ?? "CONFERENCE");
  const [description, setDescription] = useState(initialEvent?.description ?? "");
  const [eventDate, setEventDate] = useState(initialDt.date);
  const [eventTime, setEventTime] = useState(initialDt.time);
  const [venue, setVenue] = useState(initialEvent?.venue ?? "");
  const [ticketPriceInr, setTicketPriceInr] = useState(
    initialEvent ? String(initialEvent.ticketPriceMinor / 100) : "999",
  );
  const [totalSeats, setTotalSeats] = useState(
    initialEvent ? String(initialEvent.totalSeats) : "100",
  );
  const [imageUrl, setImageUrl] = useState(initialEvent?.imageUrl ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const combinedDate = new Date(`${eventDate}T${eventTime}:00`);
    if (Number.isNaN(combinedDate.getTime())) {
      setErrorMsg("Enter a valid event date and time.");
      return;
    }

    const parsedPrice = Number(ticketPriceInr);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setErrorMsg("Ticket price must be zero or a positive amount in INR.");
      return;
    }

    const parsedSeats = Number(totalSeats);
    if (mode === "create" && (!Number.isInteger(parsedSeats) || parsedSeats < 1)) {
      setErrorMsg("Total capacity must be a whole number of at least 1.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        eventCode: eventCode.trim().toUpperCase(),
        name: name.trim(),
        description: description.trim(),
        venue: venue.trim(),
        category,
        startsAt: combinedDate.toISOString(),
        ticketPriceMinor: Math.round(parsedPrice * 100),
        totalSeats: parsedSeats,
        imageUrl: imageUrl.trim() ? imageUrl.trim() : null,
      });
    } catch (error) {
      setErrorMsg(
        error instanceof ApiClientError
          ? error.message
          : "Could not save event. Check your inputs and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {errorMsg && (
        <div
          role="alert"
          className="rounded-lg border border-[#FECACA] bg-[#FEE2E2]/60 px-4 py-3 text-sm text-[#991B1B]"
        >
          {errorMsg}
        </div>
      )}

      <section className="rounded-xl border border-[#E1E7E3] bg-white p-6">
        <h2 className="font-display text-lg font-bold text-[#14251F]">Basic information</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="evt-code" className="block text-sm font-medium text-[#14251F]">
              Event code
            </label>
            <Input
              id="evt-code"
              required
              placeholder="e.g. BLR-DEV-2027"
              value={eventCode}
              onChange={(e) => setEventCode(e.target.value)}
              className="mt-1.5 font-mono uppercase"
            />
            <p className="mt-1 text-xs text-[#65716D]">
              Unique business identifier (normalized uppercase).
            </p>
          </div>

          <div>
            <label htmlFor="evt-category" className="block text-sm font-medium text-[#14251F]">
              Category
            </label>
            <select
              id="evt-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as EventCategory)}
              className="mt-1.5 min-h-10 w-full rounded-lg border border-[#E1E7E3] bg-white px-3 text-sm text-[#14251F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22634D]"
            >
              {EVENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="evt-name" className="block text-sm font-medium text-[#14251F]">
              Event name
            </label>
            <Input
              id="evt-name"
              required
              placeholder="India Systems & Cloud Summit"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="evt-desc" className="block text-sm font-medium text-[#14251F]">
              Description
            </label>
            <Textarea
              id="evt-desc"
              rows={4}
              required
              placeholder="Describe the schedule, speakers, or performance details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1.5"
            />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-[#E1E7E3] bg-white p-6">
        <h2 className="font-display text-lg font-bold text-[#14251F]">Schedule and venue</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="evt-date" className="block text-sm font-medium text-[#14251F]">
              Event date
            </label>
            <Input
              id="evt-date"
              type="date"
              required
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="mt-1.5"
            />
          </div>

          <div>
            <label htmlFor="evt-time" className="block text-sm font-medium text-[#14251F]">
              Start time
            </label>
            <Input
              id="evt-time"
              type="time"
              required
              value={eventTime}
              onChange={(e) => setEventTime(e.target.value)}
              className="mt-1.5"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="evt-venue" className="block text-sm font-medium text-[#14251F]">
              Venue
            </label>
            <Input
              id="evt-venue"
              required
              placeholder="KTPO Convention Center, Whitefield, Bengaluru"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              className="mt-1.5"
            />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-[#E1E7E3] bg-white p-6">
        <h2 className="font-display text-lg font-bold text-[#14251F]">Ticket configuration</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="evt-price" className="block text-sm font-medium text-[#14251F]">
              Ticket price (₹ INR)
            </label>
            <Input
              id="evt-price"
              type="number"
              min={0}
              step="0.01"
              required
              value={ticketPriceInr}
              onChange={(e) => setTicketPriceInr(e.target.value)}
              className="mt-1.5 tabular-nums"
            />
            {mode === "edit" && (
              <p className="mt-1 text-xs text-[#65716D]">
                Existing confirmed bookings retain their original booking price.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="evt-seats" className="block text-sm font-medium text-[#14251F]">
              Total seat capacity
            </label>
            <Input
              id="evt-seats"
              type="number"
              min={1}
              step={1}
              disabled={mode === "edit"}
              value={totalSeats}
              onChange={(e) => setTotalSeats(e.target.value)}
              className="mt-1.5 tabular-nums"
            />
            {mode === "edit" && initialEvent && (
              <p className="mt-1 text-xs text-[#65716D]">
                Available: {initialEvent.availableSeats}. Use &ldquo;Add seats&rdquo; on the events table to increase capacity.
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-[#E1E7E3] bg-white p-6">
        <h2 className="font-display text-lg font-bold text-[#14251F]">Media</h2>
        <div className="mt-4">
          <label htmlFor="evt-image" className="block text-sm font-medium text-[#14251F]">
            Image URL (optional)
          </label>
          <Input
            id="evt-image"
            placeholder="/images/events/conference.svg or https://..."
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="mt-1.5"
          />
          <p className="mt-1 text-xs text-[#65716D]">
            Leave blank to use Eventra&rsquo;s curated category artwork automatically.
          </p>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="outline" disabled={submitting} onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" isLoading={submitting}>
          {mode === "create" ? "Create event" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
