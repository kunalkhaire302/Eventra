import type { EventRecord } from "@eventra/shared";
import { useState } from "react";
import { Button } from "../../components/ui/Button.js";
import { Input } from "../../components/ui/Input.js";
import { Modal } from "../../components/ui/Modal.js";
import { ApiClientError } from "../../lib/api.js";

export function AddSeatsDialog({
  event,
  open,
  onOpenChange,
  onConfirm,
}: {
  event: EventRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (eventId: string, seats: number) => Promise<void>;
}) {
  const [seatsInput, setSeatsInput] = useState("25");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!event) return null;

  const parsedSeats = Number(seatsInput);
  const isValid = Number.isInteger(parsedSeats) && parsedSeats >= 1;
  const expectedTotal = isValid ? event.totalSeats + parsedSeats : event.totalSeats;
  const expectedAvailable = isValid ? event.availableSeats + parsedSeats : event.availableSeats;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) {
      setErrorMsg("Enter a positive whole number of seats to add.");
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    try {
      await onConfirm(event.id, parsedSeats);
      onOpenChange(false);
    } catch (error) {
      setErrorMsg(
        error instanceof ApiClientError ? error.message : "Failed to add seats.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        if (!submitting) {
          setErrorMsg(null);
          onOpenChange(next);
        }
      }}
      title="Add seat inventory"
      description={`${event.eventCode} — ${event.name}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3 border-y border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3.5 text-sm">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-fg-muted)]">
              Current total capacity
            </p>
            <p className="mt-1 font-display text-lg font-bold text-[var(--color-fg)] tabular-nums">
              {event.totalSeats}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-fg-muted)]">
              Current available seats
            </p>
            <p className="mt-1 font-display text-lg font-bold text-[var(--color-fg)] tabular-nums">
              {event.availableSeats}
            </p>
          </div>
        </div>

        <div>
          <label
            htmlFor="add-seats-input"
            className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-fg)]"
          >
            Additional seats
          </label>
          <Input
            id="add-seats-input"
            type="number"
            min={1}
            step={1}
            value={seatsInput}
            hasError={Boolean(errorMsg)}
            onChange={(e) => {
              setSeatsInput(e.target.value);
              setErrorMsg(null);
            }}
            className="mt-1.5 tabular-nums"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-[var(--radius-md)] border border-[var(--color-dark-border)] bg-[var(--color-velvet)] p-4 text-sm text-[var(--color-dark-fg)]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-dark-muted)]">
              Projected total capacity
            </p>
            <p className="mt-1 font-display text-lg font-extrabold text-[var(--color-champagne)] tabular-nums">
              {expectedTotal}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-dark-muted)]">
              Projected available seats
            </p>
            <p className="mt-1 font-display text-lg font-extrabold text-[var(--color-champagne)] tabular-nums">
              {expectedAvailable}
            </p>
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-[var(--radius-md)] border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] px-3 py-2 text-sm font-medium text-[var(--color-danger-fg)]"
          >
            {errorMsg}
          </div>
        )}

        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <Button variant="outline" disabled={submitting} onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={submitting}>
            Add seats
          </Button>
        </div>
      </form>
    </Modal>
  );
}
