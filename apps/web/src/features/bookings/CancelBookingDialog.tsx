import type { BookingRecord } from "@eventra/shared";
import { useState } from "react";
import { Button } from "../../components/ui/Button.js";
import { Modal } from "../../components/ui/Modal.js";
import { ApiClientError } from "../../lib/api.js";

export function CancelBookingDialog({
  booking,
  open,
  onOpenChange,
  onConfirm,
}: {
  booking: BookingRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (bookingId: string) => Promise<void>;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!booking) return null;

  const handleCancel = async () => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      await onConfirm(booking.id);
      onOpenChange(false);
    } catch (error) {
      setErrorMsg(
        error instanceof ApiClientError
          ? error.message
          : "Unable to cancel this booking. Please try again.",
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
      title="Cancel ticket reservation?"
      description="Cancelling marks this reservation as cancelled and restores seats to available inventory."
    >
      <div className="space-y-4">
        <dl className="space-y-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-[var(--color-fg-muted)]">Event</dt>
            <dd className="text-right font-semibold text-[var(--color-fg)]">
              {booking.event?.name ?? "Event"}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[var(--color-fg-muted)]">Booking reference</dt>
            <dd className="font-mono font-semibold text-[var(--color-fg)] tabular-nums">
              {booking.bookingReference}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[var(--color-fg-muted)]">Tickets released</dt>
            <dd className="font-semibold text-[var(--color-fg)] tabular-nums">{booking.tickets}</dd>
          </div>
        </dl>

        <p className="text-xs leading-relaxed text-[var(--color-fg-muted)]">
          Cancellation is permitted only for the booking owner prior to event start and cannot be undone. No payment gateway refund applies in assessment mode.
        </p>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-lg border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)]/60 px-3 py-2 text-sm font-medium text-[#991B1B]"
          >
            {errorMsg}
          </div>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            variant="outline"
            disabled={submitting}
            onClick={() => onOpenChange(false)}
          >
            Keep booking
          </Button>
          <Button variant="danger" isLoading={submitting} onClick={handleCancel}>
            Confirm cancellation
          </Button>
        </div>
      </div>
    </Modal>
  );
}
