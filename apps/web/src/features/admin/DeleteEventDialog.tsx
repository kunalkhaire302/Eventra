import type { EventRecord } from "@eventra/shared";
import { AlertTriangle } from "lucide-react";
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
        <p className="text-sm leading-relaxed text-[var(--color-fg-muted)]">
          Eligibility policy: Events with confirmed reservations cannot be deleted so customer price snapshots remain intact. Eligible unbooked events are soft-deleted from public discovery.
        </p>

        {confirmedCount > 0 && (
          <div className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] px-3.5 py-3 text-xs text-[var(--color-warning-fg)]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              This event currently has {confirmedCount} confirmed ticket
              {confirmedCount === 1 ? "" : "s"} reserved, so deletion will be blocked by server policy.
            </span>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="rounded-[var(--radius-md)] border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] px-3.5 py-2.5 text-sm font-medium text-[var(--color-danger-fg)]"
          >
            {errorMsg}
          </div>
        )}

        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <Button variant="outline" disabled={submitting} onClick={() => onOpenChange(false)}>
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
