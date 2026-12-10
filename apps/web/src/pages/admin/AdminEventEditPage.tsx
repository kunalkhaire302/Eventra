import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "../../components/ui/Button.js";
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

  const { data: event, isLoading, isError, error } = useQuery({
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
    return <Skeleton className="h-96 w-full rounded-xl" />;
  }

  if (isError || !event) {
    return (
      <div className="rounded-xl border border-[#E1E7E3] bg-white p-8 text-center">
        <h1 className="font-display text-xl font-bold text-[#14251F]">Event not found</h1>
        <p className="mt-1 text-sm text-[#65716D]">
          {error instanceof Error ? error.message : "Could not load event details."}
        </p>
        <Link to="/admin/events" className="mt-4 inline-block">
          <Button>Back to events</Button>
        </Link>
      </div>
    );
  }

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
        <h1 className="font-display text-3xl font-extrabold text-[#14251F]">
          Edit event: {event.eventCode}
        </h1>
        <p className="mt-1 text-sm text-[#65716D]">
          Update event details while preserving historical booking prices and confirmed reservations.
        </p>
      </div>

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
