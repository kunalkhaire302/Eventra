import type {
  AdminOverviewMetrics,
  EventCategory,
  EventRecord,
  PaginationMeta,
} from "@eventra/shared";
import { apiRequest } from "../lib/api.js";
import type { EventSearchQueryParams } from "../lib/queryKeys.js";

export const eventsService = {
  async listUpcoming(signal?: AbortSignal): Promise<EventRecord[]> {
    const res = await apiRequest<{ events: EventRecord[] }>("/api/events", { signal });
    return res.data.events;
  },

  async search(
    filters: EventSearchQueryParams,
    signal?: AbortSignal,
  ): Promise<{ events: EventRecord[]; pagination: PaginationMeta }> {
    const params = new URLSearchParams();
    for (const [key, val] of Object.entries(filters)) {
      if (val !== undefined && val !== "" && val !== false) {
        params.set(key, String(val));
      }
    }
    const qs = params.toString();
    const res = await apiRequest<{ events: EventRecord[]; pagination: PaginationMeta }>(
      `/api/events/search${qs ? `?${qs}` : ""}`,
      { signal },
    );
    return res.data;
  },

  async getById(id: string, signal?: AbortSignal): Promise<EventRecord> {
    const res = await apiRequest<EventRecord>(`/api/events/${id}`, { signal });
    return res.data;
  },

  async adminOverview(
    signal?: AbortSignal,
  ): Promise<{ events: EventRecord[]; metrics: AdminOverviewMetrics }> {
    const res = await apiRequest<{ events: EventRecord[]; metrics: AdminOverviewMetrics }>(
      "/api/admin/events",
      { signal },
    );
    return res.data;
  },

  async create(input: {
    eventCode: string;
    name: string;
    description: string;
    venue: string;
    category: EventCategory;
    startsAt: string;
    ticketPriceMinor: number;
    totalSeats: number;
    imageUrl?: string | null;
  }): Promise<EventRecord> {
    const res = await apiRequest<EventRecord>("/api/events", {
      method: "POST",
      body: input,
    });
    return res.data;
  },

  async update(
    id: string,
    input: Partial<{
      eventCode: string;
      name: string;
      description: string;
      venue: string;
      category: EventCategory;
      startsAt: string;
      ticketPriceMinor: number;
      imageUrl: string | null;
    }>,
  ): Promise<EventRecord> {
    const res = await apiRequest<EventRecord>(`/api/events/${id}`, {
      method: "PUT",
      body: input,
    });
    return res.data;
  },

  async delete(id: string): Promise<void> {
    await apiRequest<{ deleted: boolean }>(`/api/events/${id}`, {
      method: "DELETE",
    });
  },

  async addSeats(id: string, seats: number): Promise<EventRecord> {
    const res = await apiRequest<EventRecord>(`/api/events/${id}/add-seats`, {
      method: "POST",
      body: { seats },
    });
    return res.data;
  },
};
