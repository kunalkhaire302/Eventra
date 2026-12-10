import {
  CATEGORY_LABELS,
  EVENT_CATEGORIES,
  type EventCategory,
  type EventRecord,
} from "@eventra/shared";
import { useEffect, useState } from "react";
import { Button } from "../../components/ui/Button.js";
import { FieldWrapper, Input, Select, Textarea } from "../../components/ui/Input.js";
import { EventCard } from "../events/EventCard.js";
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
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!dirty || submitting) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty, submitting]);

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
      setDirty(false);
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

  const previewDate = new Date(`${eventDate}T${eventTime}:00`);
  const previewPrice = Number(ticketPriceInr);
  const previewSeats = Number(totalSeats);
  const previewEvent: EventRecord = {
    id: initialEvent?.id ?? "preview",
    eventCode: eventCode.trim().toUpperCase() || "EVT-PREVIEW",
    name: name.trim() || "Untitled Event Preview",
    description: description.trim() || "Event description preview.",
    venue: venue.trim() || "Venue location",
    category,
    startsAt: Number.isNaN(previewDate.getTime())
      ? new Date(Date.now() + 7 * 86_400_000).toISOString()
      : previewDate.toISOString(),
    ticketPriceMinor: Number.isFinite(previewPrice) && previewPrice >= 0 ? Math.round(previewPrice * 100) : 0,
    totalSeats: Number.isInteger(previewSeats) && previewSeats >= 1 ? previewSeats : 100,
    availableSeats:
      mode === "edit" && initialEvent
        ? initialEvent.availableSeats
        : Number.isInteger(previewSeats) && previewSeats >= 1
          ? previewSeats
          : 100,
    imageUrl: imageUrl.trim() || null,
    createdBy: "preview",
    deletedAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-8" noValidate>
        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)]/60 px-4 py-3 text-sm font-medium text-[#991B1B]"
          >
            {errorMsg}
          </div>
        )}

        {/* Section 1: Basic Event Information */}
        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-xs)]">
          <h2 className="font-display text-lg font-bold text-[var(--color-fg)]">
            1. Basic information
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <FieldWrapper
              id="evt-code"
              label="Event code"
              hint="Unique business identifier (normalized uppercase)."
              required
            >
              <Input
                id="evt-code"
                required
                placeholder="e.g. BLR-DEV-2027"
                value={eventCode}
                onChange={(e) => {
                  setEventCode(e.target.value);
                  setDirty(true);
                }}
                className="font-mono uppercase"
              />
            </FieldWrapper>

            <div className="sm:col-span-2">
              <FieldWrapper id="evt-name" label="Event name" required>
                <Input
                  id="evt-name"
                  required
                  placeholder="India Systems & Cloud Summit"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setDirty(true);
                  }}
                />
              </FieldWrapper>
            </div>
          </div>
        </section>

        {/* Section 2: Category & Description */}
        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-xs)]">
          <h2 className="font-display text-lg font-bold text-[var(--color-fg)]">
            2. Category &amp; description
          </h2>
          <div className="mt-4 space-y-4">
            <div className="max-w-xs">
              <FieldWrapper id="evt-category" label="Category" required>
                <Select
                  id="evt-category"
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value as EventCategory);
                    setDirty(true);
                  }}
                >
                  {EVENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </Select>
              </FieldWrapper>
            </div>

            <FieldWrapper id="evt-desc" label="Description" required>
              <Textarea
                id="evt-desc"
                rows={4}
                required
                placeholder="Describe the schedule, speakers, or performance details..."
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setDirty(true);
                }}
              />
            </FieldWrapper>
          </div>
        </section>

        {/* Section 3: Schedule & Venue */}
        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-xs)]">
          <h2 className="font-display text-lg font-bold text-[var(--color-fg)]">
            3. Schedule and venue
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <FieldWrapper id="evt-date" label="Event date" required>
              <Input
                id="evt-date"
                type="date"
                required
                value={eventDate}
                onChange={(e) => {
                  setEventDate(e.target.value);
                  setDirty(true);
                }}
              />
            </FieldWrapper>

            <FieldWrapper id="evt-time" label="Start time" required>
              <Input
                id="evt-time"
                type="time"
                required
                value={eventTime}
                onChange={(e) => {
                  setEventTime(e.target.value);
                  setDirty(true);
                }}
              />
            </FieldWrapper>

            <div className="sm:col-span-2">
              <FieldWrapper id="evt-venue" label="Venue" required>
                <Input
                  id="evt-venue"
                  required
                  placeholder="KTPO Convention Center, Whitefield, Bengaluru"
                  value={venue}
                  onChange={(e) => {
                    setVenue(e.target.value);
                    setDirty(true);
                  }}
                />
              </FieldWrapper>
            </div>
          </div>
        </section>

        {/* Section 4: Pricing & Capacity */}
        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-xs)]">
          <h2 className="font-display text-lg font-bold text-[var(--color-fg)]">
            4. Ticket configuration
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <FieldWrapper
              id="evt-price"
              label="Ticket price (₹ INR)"
              hint={
                mode === "edit"
                  ? "Existing confirmed bookings retain their original booking price."
                  : undefined
              }
              required
            >
              <Input
                id="evt-price"
                type="number"
                min={0}
                step="0.01"
                required
                value={ticketPriceInr}
                onChange={(e) => {
                  setTicketPriceInr(e.target.value);
                  setDirty(true);
                }}
                className="tabular-nums"
              />
            </FieldWrapper>

            <FieldWrapper
              id="evt-seats"
              label="Total seat capacity"
              hint={
                mode === "edit" && initialEvent
                  ? `Available: ${initialEvent.availableSeats}. Use "Add seats" on the events table to increase capacity.`
                  : undefined
              }
            >
              <Input
                id="evt-seats"
                type="number"
                min={1}
                step={1}
                disabled={mode === "edit"}
                value={totalSeats}
                onChange={(e) => {
                  setTotalSeats(e.target.value);
                  setDirty(true);
                }}
                className="tabular-nums"
              />
            </FieldWrapper>
          </div>
        </section>

        {/* Section 5: Event Artwork */}
        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-xs)]">
          <h2 className="font-display text-lg font-bold text-[var(--color-fg)]">5. Artwork</h2>
          <div className="mt-4">
            <FieldWrapper
              id="evt-image"
              label="Image URL (optional)"
              hint="Leave blank to use Eventra's curated category photograph automatically. Invalid external URLs fall back cleanly."
            >
              <Input
                id="evt-image"
                placeholder="/images/categories/conference.webp or https://..."
                value={imageUrl}
                onChange={(e) => {
                  setImageUrl(e.target.value);
                  setDirty(true);
                }}
              />
            </FieldWrapper>
          </div>
        </section>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="outline" disabled={submitting} onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" variant="midnight" isLoading={submitting}>
            {mode === "create" ? "Create event" : "Save changes"}
          </Button>
        </div>
      </form>

      {/* Live Card Preview */}
      <aside className="lg:col-span-4" aria-label="Live event card preview">
        <div className="space-y-3 lg:sticky lg:top-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-fg-muted)]">
            Live discovery preview
          </p>
          <div className="pointer-events-none" aria-hidden="true">
            <EventCard event={previewEvent} priority previewOnly />
          </div>
        </div>
      </aside>
    </div>
  );
}
