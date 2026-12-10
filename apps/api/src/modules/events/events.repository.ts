import {
  ERROR_CODES,
  MAX_SEATS_CAPACITY,
  type AdminOverviewMetrics,
  type EventCategory,
  type EventRecord,
  type PaginationMeta,
} from "@eventra/shared";
import { AppError } from "../../errors/AppError.js";

interface RawEventRow {
  id: string;
  event_code: string;
  name: string;
  description: string;
  venue: string;
  category: EventCategory;
  starts_at: string;
  ticket_price_minor: number;
  total_seats: number;
  available_seats: number;
  image_url: string | null;
  created_by: string;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

function mapEventRow(row: RawEventRow): EventRecord {
  return {
    id: row.id,
    eventCode: row.event_code,
    name: row.name,
    description: row.description,
    venue: row.venue,
    category: row.category,
    startsAt: row.starts_at,
    ticketPriceMinor: row.ticket_price_minor,
    totalSeats: row.total_seats,
    availableSeats: row.available_seats,
    imageUrl: row.image_url,
    createdBy: row.created_by,
    deletedAt: row.deleted_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

const EVENT_COLUMNS = `
  id, event_code, name, description, venue, category, starts_at,
  ticket_price_minor, total_seats, available_seats, image_url,
  created_by, deleted_at, created_at, updated_at
`;

export interface SearchEventsFilters {
  q?: string;
  name?: string;
  venue?: string;
  category?: EventCategory;
  startDateIso?: string;
  endDateIso?: string;
  minPriceMinor?: number;
  maxPriceMinor?: number;
  availableOnly?: boolean;
  sort: "date_asc" | "date_desc" | "price_asc" | "price_desc";
  page: number;
  limit: number;
}

export class EventsRepository {
  constructor(private readonly db: D1Database) {}

  async findActiveById(id: string): Promise<EventRecord | null> {
    const row = await this.db
      .prepare(`SELECT ${EVENT_COLUMNS} FROM events WHERE id = ?1 AND deleted_at IS NULL`)
      .bind(id)
      .first<RawEventRow>();
    return row ? mapEventRow(row) : null;
  }

  async findUpcoming(nowIso: string): Promise<EventRecord[]> {
    const result = await this.db
      .prepare(
        `SELECT ${EVENT_COLUMNS}
         FROM events
         WHERE deleted_at IS NULL AND julianday(starts_at) > julianday(?1)
         ORDER BY starts_at ASC, id ASC`,
      )
      .bind(nowIso)
      .all<RawEventRow>();
    return result.results.map(mapEventRow);
  }

  async searchUpcoming(
    filters: SearchEventsFilters,
    nowIso: string,
  ): Promise<{ events: EventRecord[]; pagination: PaginationMeta }> {
    const conditions: string[] = [
      "deleted_at IS NULL",
      "julianday(starts_at) > julianday(?)",
    ];
    const params: unknown[] = [nowIso];

    if (filters.q) {
      const pattern = `%${escapeLike(filters.q.toLowerCase())}%`;
      conditions.push(
        "(LOWER(name) LIKE ? ESCAPE '\\' OR LOWER(venue) LIKE ? ESCAPE '\\' OR LOWER(event_code) LIKE ? ESCAPE '\\')",
      );
      params.push(pattern, pattern, pattern);
    }

    if (filters.name) {
      conditions.push("LOWER(name) LIKE ? ESCAPE '\\'");
      params.push(`%${escapeLike(filters.name.toLowerCase())}%`);
    }

    if (filters.venue) {
      conditions.push("LOWER(venue) LIKE ? ESCAPE '\\'");
      params.push(`%${escapeLike(filters.venue.toLowerCase())}%`);
    }

    if (filters.category) {
      conditions.push("category = ?");
      params.push(filters.category);
    }

    if (filters.startDateIso) {
      conditions.push("julianday(starts_at) >= julianday(?)");
      params.push(filters.startDateIso);
    }

    if (filters.endDateIso) {
      conditions.push("julianday(starts_at) <= julianday(?)");
      params.push(filters.endDateIso);
    }

    if (filters.minPriceMinor !== undefined) {
      conditions.push("ticket_price_minor >= ?");
      params.push(filters.minPriceMinor);
    }

    if (filters.maxPriceMinor !== undefined) {
      conditions.push("ticket_price_minor <= ?");
      params.push(filters.maxPriceMinor);
    }

    if (filters.availableOnly) {
      conditions.push("available_seats > 0");
    }

    const whereClause = conditions.join(" AND ");
    const orderByMap: Record<SearchEventsFilters["sort"], string> = {
      date_asc: "starts_at ASC, id ASC",
      date_desc: "starts_at DESC, id ASC",
      price_asc: "ticket_price_minor ASC, starts_at ASC, id ASC",
      price_desc: "ticket_price_minor DESC, starts_at ASC, id ASC",
    };
    const orderBy = orderByMap[filters.sort];
    const offset = (filters.page - 1) * filters.limit;

    const countStmt = this.db
      .prepare(`SELECT COUNT(*) AS total FROM events WHERE ${whereClause}`)
      .bind(...params);

    const rowsStmt = this.db
      .prepare(
        `SELECT ${EVENT_COLUMNS} FROM events WHERE ${whereClause} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
      )
      .bind(...params, filters.limit, offset);

    const [countResult, rowsResult] = await this.db.batch([countStmt, rowsStmt]);
    const totalItems = Number(
      (countResult?.results[0] as { total?: number } | undefined)?.total ?? 0,
    );
    const events = ((rowsResult?.results ?? []) as RawEventRow[]).map(mapEventRow);
    const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / filters.limit);

    return {
      events,
      pagination: {
        page: filters.page,
        limit: filters.limit,
        totalItems,
        totalPages,
      },
    };
  }

  async create(params: {
    id: string;
    eventCode: string;
    name: string;
    description: string;
    venue: string;
    category: EventCategory;
    startsAt: string;
    ticketPriceMinor: number;
    totalSeats: number;
    imageUrl: string | null;
    createdBy: string;
    nowIso: string;
  }): Promise<EventRecord> {
    try {
      const row = await this.db
        .prepare(
          `INSERT INTO events (
            id, event_code, name, description, venue, category, starts_at,
            ticket_price_minor, total_seats, available_seats, image_url,
            created_by, deleted_at, created_at, updated_at
          ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?9, ?10, ?11, NULL, ?12, ?12)
          RETURNING ${EVENT_COLUMNS}`,
        )
        .bind(
          params.id,
          params.eventCode,
          params.name,
          params.description,
          params.venue,
          params.category,
          params.startsAt,
          params.ticketPriceMinor,
          params.totalSeats,
          params.imageUrl,
          params.createdBy,
          params.nowIso,
        )
        .first<RawEventRow>();

      if (!row) {
        throw new Error("Failed to insert event record.");
      }
      return mapEventRow(row);
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes("UNIQUE constraint failed") && msg.includes("event_code")) {
        throw new AppError(
          409,
          ERROR_CODES.EVENT_CODE_ALREADY_EXISTS,
          `Event code '${params.eventCode}' is already in use.`,
        );
      }
      throw error;
    }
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
    nowIso: string,
  ): Promise<EventRecord> {
    const sets: string[] = [];
    const values: unknown[] = [];

    if (patch.eventCode !== undefined) {
      sets.push("event_code = ?");
      values.push(patch.eventCode);
    }
    if (patch.name !== undefined) {
      sets.push("name = ?");
      values.push(patch.name);
    }
    if (patch.description !== undefined) {
      sets.push("description = ?");
      values.push(patch.description);
    }
    if (patch.venue !== undefined) {
      sets.push("venue = ?");
      values.push(patch.venue);
    }
    if (patch.category !== undefined) {
      sets.push("category = ?");
      values.push(patch.category);
    }
    if (patch.startsAt !== undefined) {
      sets.push("starts_at = ?");
      values.push(patch.startsAt);
    }
    if (patch.ticketPriceMinor !== undefined) {
      sets.push("ticket_price_minor = ?");
      values.push(patch.ticketPriceMinor);
    }
    if (patch.imageUrl !== undefined) {
      sets.push("image_url = ?");
      values.push(patch.imageUrl);
    }

    sets.push("updated_at = ?");
    values.push(nowIso);
    values.push(id);

    try {
      const row = await this.db
        .prepare(
          `UPDATE events SET ${sets.join(", ")} WHERE id = ? AND deleted_at IS NULL RETURNING ${EVENT_COLUMNS}`,
        )
        .bind(...values)
        .first<RawEventRow>();

      if (!row) {
        throw new AppError(404, ERROR_CODES.NOT_FOUND, "Event not found.");
      }
      return mapEventRow(row);
    } catch (error) {
      if (error instanceof AppError) throw error;
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes("UNIQUE constraint failed") && msg.includes("event_code")) {
        throw new AppError(
          409,
          ERROR_CODES.EVENT_CODE_ALREADY_EXISTS,
          `Event code '${patch.eventCode}' is already in use.`,
        );
      }
      if (msg.includes("ERR_EVENT_PAST_RESCHEDULE")) {
        throw new AppError(
          409,
          ERROR_CODES.EVENT_PAST_RESCHEDULE,
          "Cannot reschedule an event with confirmed bookings into the past.",
        );
      }
      throw error;
    }
  }

  async softDelete(id: string, nowIso: string): Promise<void> {
    try {
      const result = await this.db
        .prepare(
          `UPDATE events SET deleted_at = ?1, updated_at = ?1 WHERE id = ?2 AND deleted_at IS NULL`,
        )
        .bind(nowIso, id)
        .run();

      if ((result.meta.changes ?? 0) === 0) {
        throw new AppError(404, ERROR_CODES.NOT_FOUND, "Event not found.");
      }
    } catch (error) {
      if (error instanceof AppError) throw error;
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes("ERR_EVENT_HAS_CONFIRMED_BOOKINGS")) {
        throw new AppError(
          409,
          ERROR_CODES.EVENT_HAS_CONFIRMED_BOOKINGS,
          "Cannot delete an event that has confirmed bookings.",
        );
      }
      throw error;
    }
  }

  async addSeats(id: string, seatsToAdd: number, nowIso: string): Promise<EventRecord> {
    const existing = await this.findActiveById(id);
    if (!existing) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, "Event not found.");
    }
    if (existing.totalSeats + seatsToAdd > MAX_SEATS_CAPACITY) {
      throw new AppError(
        400,
        ERROR_CODES.VALIDATION_ERROR,
        `Total capacity cannot exceed ${MAX_SEATS_CAPACITY} seats.`,
      );
    }

    const updated = await this.db
      .prepare(
        `UPDATE events
         SET total_seats = total_seats + ?1,
             available_seats = available_seats + ?1,
             updated_at = ?2
         WHERE id = ?3
           AND deleted_at IS NULL
           AND julianday(starts_at) > julianday(?2)
         RETURNING ${EVENT_COLUMNS}`,
      )
      .bind(seatsToAdd, nowIso, id)
      .first<RawEventRow>();

    if (!updated) {
      const current = await this.findActiveById(id);
      if (!current) {
        throw new AppError(404, ERROR_CODES.NOT_FOUND, "Event not found.");
      }
      throw new AppError(
        409,
        ERROR_CODES.EVENT_STARTED,
        "Cannot add seats to an event that has already started.",
      );
    }

    return mapEventRow(updated);
  }

  async getAdminOverview(nowIso: string): Promise<{
    events: EventRecord[];
    metrics: AdminOverviewMetrics;
  }> {
    const eventsStmt = this.db
      .prepare(
        `SELECT ${EVENT_COLUMNS}
         FROM events
         WHERE deleted_at IS NULL
         ORDER BY starts_at DESC, id ASC`,
      );

    const metricsStmt = this.db
      .prepare(
        `SELECT
           (SELECT COUNT(*) FROM events WHERE deleted_at IS NULL) AS totalEvents,
           (SELECT COUNT(*) FROM events WHERE deleted_at IS NULL AND julianday(starts_at) > julianday(?1)) AS upcomingEvents,
           (SELECT COUNT(*) FROM events WHERE deleted_at IS NULL AND julianday(starts_at) > julianday(?1) AND available_seats = 0) AS soldOutUpcomingEvents,
           (SELECT COALESCE(SUM(tickets), 0) FROM bookings WHERE status = 'CONFIRMED') AS confirmedTicketCount,
           (SELECT COALESCE(SUM(available_seats), 0) FROM events WHERE deleted_at IS NULL AND julianday(starts_at) > julianday(?1)) AS availableTicketInventory`,
      )
      .bind(nowIso);

    const [eventsRes, metricsRes] = await this.db.batch([eventsStmt, metricsStmt]);
    const events = ((eventsRes?.results ?? []) as RawEventRow[]).map(mapEventRow);
    const m = (metricsRes?.results[0] ?? {}) as Partial<AdminOverviewMetrics>;

    return {
      events,
      metrics: {
        totalEvents: Number(m.totalEvents ?? 0),
        upcomingEvents: Number(m.upcomingEvents ?? 0),
        soldOutUpcomingEvents: Number(m.soldOutUpcomingEvents ?? 0),
        confirmedTicketCount: Number(m.confirmedTicketCount ?? 0),
        availableTicketInventory: Number(m.availableTicketInventory ?? 0),
      },
    };
  }
}
