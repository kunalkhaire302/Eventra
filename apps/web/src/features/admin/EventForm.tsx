import {
  CATEGORY_LABELS,
  EVENT_CATEGORIES,
  formatInrFromMinor,
  type EventCategory,
  type EventRecord,
} from "@eventra/shared";
import { useEffect, useState } from "react";
import { Button } from "../../components/ui/Button.js";
import { FieldWrapper, Input, Select, Textarea } from "../../components/ui/Input.js";
import { ApiClientError } from "../../lib/api.js";
import { EventCard } from "../events/EventCard.js";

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
    name: name.trim() || "Untitled Experience Preview",
    description: description.trim() || "Experience summary preview.",
    venue: venue.trim() || "Venue location",
    category,
    startsAt: Number.isNaN(previewDate.getTime())
      ? new Date(Date.now() + 7 * 86_400_000).toISOString()
      : previewDate.toISOString(),
    ticketPriceMinor:
      Number.isFinite(previewPrice) && previewPrice >= 0 ? Math.round(previewPrice * 100) : 0,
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
    <div className="grid gap-10 lg:grid-cols-12">
      {/* Split-Pane Authoring Column (Open Ruled Sections) */}
      <form onSubmit={handleSubmit} className="space-y-8 lg:col-span-7" noValidate>
        {errorMsg && (
          <div
            role="alert"
            className="rounded-[var(--radius-md)] border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] px-4 py-3 text-sm font-medium text-[var(--color-danger-fg)]"
          >
            {errorMsg}
          </div>
        )}

        <section className="space-y-4 border-t border-[var(--color-border-strong)] pt-5">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.16em] text-[var(--color-bordeaux)]">
            01 · Basic information
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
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
                  placeholder="India Edge & Cloud Systems Summit"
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

        <section className="space-y-4 border-t border-[var(--color-border-strong)] pt-5">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.16em] text-[var(--color-bordeaux)]">
            02 · Category &amp; description
          </h2>
          <div className="space-y-4">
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
                placeholder="Describe the programme, atmosphere, and keynote highlights..."
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setDirty(true);
                }}
              />
            </FieldWrapper>
          </div>
        </section>

        <section className="space-y-4 border-t border-[var(--color-border-strong)] pt-5">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.16em] text-[var(--color-bordeaux)]">
            03 · Schedule &amp; venue
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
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

        <section className="space-y-4 border-t border-[var(--color-border-strong)] pt-5">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.16em] text-[var(--color-bordeaux)]">
            04 · Pricing &amp; capacity
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldWrapper
              id="evt-price"
              label="Ticket price (₹ INR)"
              hint={
                mode === "edit"
                  ? "Existing confirmed reservations preserve their original unit price."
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
                  ? `Available: ${initialEvent.availableSeats}. Expand seats from Manage events.`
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

        <section className="space-y-4 border-t border-[var(--color-border-strong)] pt-5">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.16em] text-[var(--color-bordeaux)]">
            05 · Event photography
          </h2>
          <FieldWrapper
            id="evt-image"
            label="Image URL (optional)"
            hint="Leave blank to apply Eventra's licensed category photograph automatically. Invalid URLs fall back cleanly."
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
        </section>

        <div className="flex flex-col-reverse gap-3 border-t border-[var(--color-border-strong)] pt-5 sm:flex-row sm:justify-end">
          <Button variant="outline" disabled={submitting} onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={submitting}>
            {mode === "create" ? "Create event" : "Save changes"}
          </Button>
        </div>
      </form>

      {/* Split-Pane Live Velvet Noir Preview */}
      <aside className="lg:col-span-5" aria-label="Live event preview">
        <div className="space-y-4 rounded-[var(--radius-md)] border border-[var(--color-dark-border)] bg-[var(--color-velvet)] p-5 text-[var(--color-dark-fg)] shadow-[var(--shadow-sm)] lg:sticky lg:top-8">
          <div className="flex items-center justify-between border-b border-[var(--color-dark-border)] pb-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-champagne)]">
              Live Customer Preview
            </p>
            <span className="font-mono text-xs text-[var(--color-dark-muted)]">
              {previewEvent.eventCode}
            </span>
          </div>

          <div className="pointer-events-none" aria-hidden="true">
            <EventCard event={previewEvent} priority previewOnly />
          </div>

          <dl className="grid grid-cols-2 gap-3 border-t border-[var(--color-dark-border)] pt-3 text-xs">
            <div>
              <dt className="text-[var(--color-dark-muted)]">Admission (paise-safe)</dt>
              <dd className="mt-0.5 font-semibold text-[var(--color-champagne)] tabular-nums">
                {formatInrFromMinor(previewEvent.ticketPriceMinor)}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-dark-muted)]">Inventory allocation</dt>
              <dd className="mt-0.5 font-semibold text-[var(--color-dark-fg)] tabular-nums">
                {previewEvent.availableSeats} / {previewEvent.totalSeats} seats
              </dd>
            </div>
          </dl>
        </div>
      </aside>
    </div>
  );
}
