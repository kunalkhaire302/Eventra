import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { ErrorState } from "../../components/ui/Feedback.js";
import { PageHeader } from "../../components/ui/Navigation.js";
import { Skeleton } from "../../components/ui/Skeleton.js";
import { useToast } from "../../components/ui/Toast.js";
import { EventForm, type EventFormSubmitPayload } from "../../features/admin/EventForm.js";
import { queryKeys } from "../../lib/queryKeys.js";
import { eventsService } from "../../services/eventsService.js";

export function AdminEventEditPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { pushToast } = useToast();

  const { data: event, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.events.detail(id),
    queryFn: ({ signal }) => eventsService.getById(id, signal),
    enabled: Boolean(id),
  });

  const updateMutation = useMutation({
    mutationFn: (payload: EventFormSubmitPayload) =>
      eventsService.update(id, {
        eventCode: payload.eventCode,
        name: payload.name,
        description: payload.description,
        venue: payload.venue,
        category: payload.category,
        startsAt: payload.startsAt,
        ticketPriceMinor: payload.ticketPriceMinor,
        imageUrl: payload.imageUrl,
      }),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.admin.events });
      void queryClient.invalidateQueries({ queryKey: queryKeys.events.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.events.detail(id) });
      pushToast({
        tone: "success",
        title: "Event updated",
        description: `${updated.eventCode} changes saved.`,
      });
      navigate("/admin/events");
    },
  });

  if (isLoading) {
    return <Skeleton className="h-96 w-full" />;
  }

  if (isError || !event) {
    return (
      <ErrorState
        title="Event not found"
        message={error instanceof Error ? error.message : "Could not load event details."}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Experience Builder · Edit"
        title={`Edit event: ${event.eventCode}`}
        description="Update schedule, venue, or pricing while preserving confirmed bookings and historical unit prices."
        breadcrumbs={[
          { label: "Eventra Studio", to: "/admin" },
          { label: "Manage events", to: "/admin/events" },
          { label: event.eventCode },
        ]}
      />

      <EventForm
        mode="edit"
        initialEvent={event}
        onSubmit={async (payload) => {
          await updateMutation.mutateAsync(payload);
        }}
        onCancel={() => navigate("/admin/events")}
      />
    </div>
  );
}
