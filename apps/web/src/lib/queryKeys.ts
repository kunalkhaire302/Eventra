export interface EventSearchQueryParams {
  q?: string;
  category?: string;
  venue?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: string;
  maxPrice?: string;
  availableOnly?: boolean;
  sort?: "date_asc" | "date_desc" | "price_asc" | "price_desc";
  page?: number;
  limit?: number;
}

export const queryKeys = {
  auth: {
    me: ["auth", "me"] as const,
  },
  events: {
    all: ["events"] as const,
    upcoming: ["events", "upcoming"] as const,
    search: (filters: EventSearchQueryParams) => ["events", "search", filters] as const,
    detail: (id: string) => ["events", "detail", id] as const,
  },
  bookings: {
    all: ["bookings"] as const,
    me: ["bookings", "me"] as const,
    detail: (id: string) => ["bookings", "detail", id] as const,
  },
  admin: {
    all: ["admin"] as const,
    events: ["admin", "events"] as const,
  },
};
