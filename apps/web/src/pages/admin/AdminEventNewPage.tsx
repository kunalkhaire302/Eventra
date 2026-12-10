import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useToast } from "../../components/ui/Toast.js";
import { EventForm, type EventFormSubmitPayload } from "../../features/admin/EventForm.js";
import { queryKeys } from "../../lib/queryKeys.js";
import { eventsService } from "../../services/eventsService.js";

export function AdminEventNewPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { pushToast } = useToast();

  const createMutation = useMutation({
    mutationFn: (payload: EventFormSubmitPayload) => eventsService.create(payload),
    onSuccess: (created) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.admin.events });
      void queryClient.invalidateQueries({ queryKey: queryKeys.events.all });
      pushToast({
        tone: "success",
        title: "Event created",
        description: `${created.eventCode} is now live for booking.`,
      });
      navigate("/admin/events");
    },
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to="/admin/events"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#22634D] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to events
      </Link>

      <div>
        <h1 className="font-display text-3xl font-extrabold text-[#14251F]">Create new event</h1>
        <p className="mt-1 text-sm text-[#65716D]">
          Publish a new upcoming event with unique event code and initial seat inventory.
        </p>
      </div>

      <EventForm
        mode="create"
        onSubmit={async (payload) => {
          await createMutation.mutateAsync(payload);
        }}
        onCancel={() => navigate("/admin/events")}
      />
    </div>
  );
}
