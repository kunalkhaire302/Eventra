import type { EventRecord } from "@eventra/shared";
import { useState } from "react";
import { Button } from "../../components/ui/Button.js";
import { Modal } from "../../components/ui/Modal.js";
import { ApiClientError } from "../../lib/api.js";

export function DeleteEventDialog({
  event,
  open,
  onOpenChange,
  onConfirm,
}: {
  event: EventRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (eventId: string) => Promise<void>;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!event) return null;

  const confirmedCount = event.totalSeats - event.availableSeats;

  const handleDelete = async () => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      await onConfirm(event.id);
      onOpenChange(false);
    } catch (error) {
      setErrorMsg(
        error instanceof ApiClientError ? error.message : "Failed to delete event.",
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
      title="Delete event"
      description={`${event.eventCode} — ${event.name}`}
    >
      <div className="space-y-4">
        <p className="text-sm text-[#65716D]">
          Events with confirmed bookings cannot be deleted to preserve customer reservation history. Eligible events are soft-deleted and removed from customer discovery.
        </p>

        {confirmedCount > 0 && (
          <div className="rounded-lg border border-[#FDE68A] bg-[#FEF3C7]/60 px-3.5 py-2.5 text-xs text-[#92400E]">
            This event currently has {confirmedCount} confirmed ticket
            {confirmedCount === 1 ? "" : "s"} reserved, so deletion will be blocked by the server policy.
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="rounded-lg border border-[#FECACA] bg-[#FEE2E2]/60 px-3.5 py-2.5 text-sm text-[#991B1B]"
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
            Keep event
          </Button>
          <Button variant="danger" isLoading={submitting} onClick={handleDelete}>
            Confirm deletion
          </Button>
        </div>
      </div>
    </Modal>
  );
}
