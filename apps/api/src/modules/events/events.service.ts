import {
  ERROR_CODES,
  type AdminOverviewMetrics,
  type EventCategory,
  type EventRecord,
  type PaginationMeta,
} from "@eventra/shared";
import { AppError } from "../../errors/AppError.js";
import { EventsRepository, type SearchEventsFilters } from "./events.repository.js";

function normalizeDateBoundary(raw: string | undefined, endOfDay: boolean): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return endOfDay ? `${trimmed}T23:59:59.999Z` : `${trimmed}T00:00:00.000Z`;
  }
  return new Date(trimmed).toISOString();
}

export class EventsService {
  constructor(private readonly repo: EventsRepository) {}

  async listUpcoming(): Promise<EventRecord[]> {
    return this.repo.findUpcoming(new Date().toISOString());
  }

  async searchUpcoming(query: {
    q?: string;
    name?: string;
    venue?: string;
    category?: EventCategory;
    startDate?: string;
    endDate?: string;
    minPrice?: number;
    maxPrice?: number;
    availableOnly?: boolean;
    sort: "date_asc" | "date_desc" | "price_asc" | "price_desc";
    page: number;
    limit: number;
  }): Promise<{ events: EventRecord[]; pagination: PaginationMeta }> {
    const startDateIso = normalizeDateBoundary(query.startDate, false);
    const endDateIso = normalizeDateBoundary(query.endDate, true);

    const filters: SearchEventsFilters = {
      q: query.q,
      name: query.name,
      venue: query.venue,
      category: query.category,
      startDateIso,
      endDateIso,
      minPriceMinor: query.minPrice !== undefined ? Math.round(query.minPrice * 100) : undefined,
      maxPriceMinor: query.maxPrice !== undefined ? Math.round(query.maxPrice * 100) : undefined,
      availableOnly: query.availableOnly,
      sort: query.sort,
      page: query.page,
      limit: query.limit,
    };

    return this.repo.searchUpcoming(filters, new Date().toISOString());
  }

  async getById(id: string): Promise<EventRecord> {
    const event = await this.repo.findActiveById(id);
    if (!event) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, "Event not found.");
    }
    return event;
  }

  async create(
    input: {
      eventCode: string;
      name: string;
      description: string;
      venue: string;
      category: EventCategory;
      startsAt: string;
      ticketPriceMinor: number;
      totalSeats: number;
      imageUrl?: string | null;
    },
    adminId: string,
  ): Promise<EventRecord> {
    const nowMs = Date.now();
    if (Date.parse(input.startsAt) <= nowMs) {
      throw new AppError(
        400,
        ERROR_CODES.VALIDATION_ERROR,
        "Event start time must be in the future.",
      );
    }

    return this.repo.create({
      id: crypto.randomUUID(),
      eventCode: input.eventCode,
      name: input.name,
      description: input.description,
      venue: input.venue,
      category: input.category,
      startsAt: input.startsAt,
      ticketPriceMinor: input.ticketPriceMinor,
      totalSeats: input.totalSeats,
      imageUrl: input.imageUrl ?? null,
      createdBy: adminId,
      nowIso: new Date(nowMs).toISOString(),
    });
  }

  async update(
    id: string,
    patch: Partial<{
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
    return this.repo.update(id, patch, new Date().toISOString());
  }

  async delete(id: string): Promise<void> {
    await this.repo.softDelete(id, new Date().toISOString());
  }

  async addSeats(id: string, seats: number): Promise<EventRecord> {
    return this.repo.addSeats(id, seats, new Date().toISOString());
  }

  async getAdminOverview(): Promise<{
    events: EventRecord[];
    metrics: AdminOverviewMetrics;
  }> {
    return this.repo.getAdminOverview(new Date().toISOString());
  }
}
