import {
  ERROR_CODES,
  type BookingRecord,
  type BookingStatus,
  type EventCategory,
} from "@eventra/shared";
import { AppError } from "../../errors/AppError.js";

interface RawBookingRow {
  id: string;
  booking_reference: string;
  user_id: string;
  event_id: string;
  tickets: number;
  unit_price_minor: number;
  total_price_minor: number;
  status: BookingStatus;
  booked_at: string;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;
}

interface RawBookingWithEventRow extends RawBookingRow {
  event_code: string;
  event_name: string;
  event_venue: string;
  event_category: EventCategory;
  event_starts_at: string;
  event_image_url: string | null;
  event_deleted_at: string | null;
}

function mapBookingRow(row: RawBookingRow): BookingRecord {
  return {
    id: row.id,
    bookingReference: row.booking_reference,
    userId: row.user_id,
    eventId: row.event_id,
    tickets: row.tickets,
    unitPriceMinor: row.unit_price_minor,
    totalPriceMinor: row.total_price_minor,
    status: row.status,
    bookedAt: row.booked_at,
    cancelledAt: row.cancelled_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapBookingWithEventRow(row: RawBookingWithEventRow): BookingRecord {
  return {
    ...mapBookingRow(row),
    event: {
      id: row.event_id,
      eventCode: row.event_code,
      name: row.event_name,
      venue: row.event_venue,
      category: row.event_category,
      startsAt: row.event_starts_at,
      imageUrl: row.event_image_url,
      deletedAt: row.event_deleted_at,
    },
  };
}

function generateBookingReference(): string {
  const token = crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
  return `EVT-${token}`;
}

export class BookingsRepository {
  constructor(private readonly db: D1Database) {}

  async bookTickets(params: {
    userId: string;
    eventId: string;
    tickets: number;
    nowIso: string;
  }): Promise<BookingRecord> {
    const bookingId = crypto.randomUUID();
    const bookingRef = generateBookingReference();

    try {
      const inserted = await this.db
        .prepare(
          `INSERT INTO bookings (
            id, booking_reference, user_id, event_id, tickets,
            unit_price_minor, total_price_minor, status,
            booked_at, cancelled_at, created_at, updated_at
          )
          SELECT
            ?1, ?2, ?3, e.id, ?4,
            e.ticket_price_minor, e.ticket_price_minor * ?4, 'CONFIRMED',
            ?5, NULL, ?5, ?5
          FROM events e
          WHERE e.id = ?6
            AND e.deleted_at IS NULL
            AND julianday(e.starts_at) > julianday(?5)
            AND e.available_seats >= ?4
          RETURNING
            id, booking_reference, user_id, event_id, tickets,
            unit_price_minor, total_price_minor, status,
            booked_at, cancelled_at, created_at, updated_at`,
        )
        .bind(bookingId, bookingRef, params.userId, params.tickets, params.nowIso, params.eventId)
        .first<RawBookingRow>();

      if (inserted) {
        return mapBookingRow(inserted);
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes("ERR_EVENT_STARTED")) {
        throw new AppError(
          409,
          ERROR_CODES.EVENT_STARTED,
          "This event has already started and can no longer be booked.",
        );
      }
      if (msg.includes("ERR_SOLD_OUT")) {
        throw new AppError(409, ERROR_CODES.SOLD_OUT, "This event is sold out.");
      }
      if (msg.includes("ERR_INSUFFICIENT_SEATS")) {
        throw new AppError(
          409,
          ERROR_CODES.INSUFFICIENT_SEATS,
          "Not enough seats are available for this booking.",
        );
      }
      if (msg.includes("ERR_EVENT_DELETED") || msg.includes("ERR_EVENT_NOT_FOUND")) {
        throw new AppError(404, ERROR_CODES.NOT_FOUND, "Event not found.");
      }
      throw error;
    }

    // Diagnose why the atomic INSERT ... SELECT matched 0 rows
    const eventState = await this.db
      .prepare("SELECT id, deleted_at, starts_at, available_seats FROM events WHERE id = ?1")
      .bind(params.eventId)
      .first<{
        id: string;
        deleted_at: string | null;
        starts_at: string;
        available_seats: number;
      }>();

    if (!eventState || eventState.deleted_at !== null) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, "Event not found.");
    }
    if (Date.parse(eventState.starts_at) <= Date.parse(params.nowIso)) {
      throw new AppError(
        409,
        ERROR_CODES.EVENT_STARTED,
        "This event has already started and can no longer be booked.",
      );
    }
    if (eventState.available_seats <= 0) {
      throw new AppError(409, ERROR_CODES.SOLD_OUT, "This event is sold out.");
    }
    throw new AppError(
      409,
      ERROR_CODES.INSUFFICIENT_SEATS,
      `Only ${eventState.available_seats} seat${eventState.available_seats === 1 ? " is" : "s are"} currently available.`,
    );
  }

  async findByUserId(userId: string): Promise<BookingRecord[]> {
    const result = await this.db
      .prepare(
        `SELECT
           b.id, b.booking_reference, b.user_id, b.event_id, b.tickets,
           b.unit_price_minor, b.total_price_minor, b.status,
           b.booked_at, b.cancelled_at, b.created_at, b.updated_at,
           e.event_code, e.name AS event_name, e.venue AS event_venue,
           e.category AS event_category, e.starts_at AS event_starts_at,
           e.image_url AS event_image_url, e.deleted_at AS event_deleted_at
         FROM bookings b
         INNER JOIN events e ON e.id = b.event_id
         WHERE b.user_id = ?1
         ORDER BY b.booked_at DESC, b.id ASC`,
      )
      .bind(userId)
      .all<RawBookingWithEventRow>();

    return result.results.map(mapBookingWithEventRow);
  }

  async findByIdWithEvent(bookingId: string): Promise<BookingRecord | null> {
    const row = await this.db
      .prepare(
        `SELECT
           b.id, b.booking_reference, b.user_id, b.event_id, b.tickets,
           b.unit_price_minor, b.total_price_minor, b.status,
           b.booked_at, b.cancelled_at, b.created_at, b.updated_at,
           e.event_code, e.name AS event_name, e.venue AS event_venue,
           e.category AS event_category, e.starts_at AS event_starts_at,
           e.image_url AS event_image_url, e.deleted_at AS event_deleted_at
         FROM bookings b
         INNER JOIN events e ON e.id = b.event_id
         WHERE b.id = ?1`,
      )
      .bind(bookingId)
      .first<RawBookingWithEventRow>();

    return row ? mapBookingWithEventRow(row) : null;
  }

  async cancelBooking(params: {
    bookingId: string;
    userId: string;
    nowIso: string;
  }): Promise<BookingRecord> {
    try {
      const updated = await this.db
        .prepare(
          `UPDATE bookings
           SET status = 'CANCELLED',
               cancelled_at = ?1,
               updated_at = ?1
           WHERE id = ?2
             AND user_id = ?3
             AND status = 'CONFIRMED'
             AND EXISTS (
               SELECT 1 FROM events e
               WHERE e.id = bookings.event_id
                 AND julianday(e.starts_at) > julianday(?1)
             )
           RETURNING
             id, booking_reference, user_id, event_id, tickets,
             unit_price_minor, total_price_minor, status,
             booked_at, cancelled_at, created_at, updated_at`,
        )
        .bind(params.nowIso, params.bookingId, params.userId)
        .first<RawBookingRow>();

      if (updated) {
        return mapBookingRow(updated);
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes("ERR_ALREADY_CANCELLED")) {
        throw new AppError(
          409,
          ERROR_CODES.ALREADY_CANCELLED,
          "This booking has already been cancelled.",
        );
      }
      if (msg.includes("ERR_EVENT_STARTED")) {
        throw new AppError(
          409,
          ERROR_CODES.EVENT_STARTED,
          "Bookings cannot be cancelled after the event has started.",
        );
      }
      throw error;
    }

    const current = await this.db
      .prepare(
        `SELECT b.id, b.user_id, b.status, e.starts_at
         FROM bookings b
         INNER JOIN events e ON e.id = b.event_id
         WHERE b.id = ?1`,
      )
      .bind(params.bookingId)
      .first<{ id: string; user_id: string; status: BookingStatus; starts_at: string }>();

    if (!current) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, "Booking not found.");
    }
    if (current.user_id !== params.userId) {
      throw new AppError(
        403,
        ERROR_CODES.FORBIDDEN,
        "Only the user who created this booking can cancel it.",
      );
    }
    if (current.status === "CANCELLED") {
      throw new AppError(
        409,
        ERROR_CODES.ALREADY_CANCELLED,
        "This booking has already been cancelled.",
      );
    }
    if (Date.parse(current.starts_at) <= Date.parse(params.nowIso)) {
      throw new AppError(
        409,
        ERROR_CODES.EVENT_STARTED,
        "Bookings cannot be cancelled after the event has started.",
      );
    }

    throw new AppError(409, ERROR_CODES.ALREADY_CANCELLED, "Unable to cancel booking.");
  }
}
