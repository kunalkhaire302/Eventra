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
      description="Cancelling releases your reserved seats back into public availability immediately."
    >
      <div className="space-y-4">
        <dl className="space-y-2 rounded-lg border border-[#E1E7E3] bg-[#F7F7F2] p-4 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-[#65716D]">Event</dt>
            <dd className="text-right font-semibold text-[#14251F]">
              {booking.event?.name ?? "Event"}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#65716D]">Booking reference</dt>
            <dd className="font-mono font-semibold text-[#14251F]">
              {booking.bookingReference}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#65716D]">Tickets released</dt>
            <dd className="font-semibold text-[#14251F] tabular-nums">{booking.tickets}</dd>
          </div>
        </dl>

        <p className="text-xs text-[#65716D]">
          Note: Because no online payment is processed in this application, cancellation updates your booking status to Cancelled and restores seat availability without a payment gateway refund.
        </p>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-lg border border-[#FECACA] bg-[#FEE2E2]/60 px-3 py-2 text-sm text-[#991B1B]"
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
