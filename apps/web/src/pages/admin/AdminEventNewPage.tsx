import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../../components/ui/Navigation.js";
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
    <div className="space-y-8">
      <PageHeader
        eyebrow="Experience Builder · Create"
        title="Create new event"
        description="Author an upcoming experience with unique code, schedule, pricing, and initial capacity."
        breadcrumbs={[
          { label: "Eventra Studio", to: "/admin" },
          { label: "Manage events", to: "/admin/events" },
          { label: "Create event" },
        ]}
      />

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
