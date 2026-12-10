import { beforeEach, describe, expect, it } from "vitest";
import {
  apiFetch,
  futureIso,
  getTestEnv,
  pastIso,
  resetDatabase,
  seedUser,
} from "../helpers/testDb.js";

describe("Ticket Booking & Cancellation integration (D1 + Workers)", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  async function createUpcomingEvent(
    adminCookie: string,
    overrides: Partial<{
      eventCode: string;
      ticketPriceMinor: number;
      totalSeats: number;
      startsAt: string;
    }> = {},
  ): Promise<{ id: string; eventCode: string; ticketPriceMinor: number; totalSeats: number }> {
    const res = await apiFetch("/api/events", {
      method: "POST",
      cookie: adminCookie,
      body: {
        eventCode: overrides.eventCode ?? "BOOK-01",
        name: "Booking Test Summit",
        description: "Integration test event for atomic booking and cancellation rules.",
        venue: "Bengaluru International Center",
        category: "CONFERENCE",
        startsAt: overrides.startsAt ?? futureIso(7),
        ticketPriceMinor: overrides.ticketPriceMinor ?? 150000,
        totalSeats: overrides.totalSeats ?? 10,
      },
    });
    expect(res.status).toBe(201);
    return ((await res.json()) as {
      data: { id: string; eventCode: string; ticketPriceMinor: number; totalSeats: number };
    }).data;
  }

  it("books tickets atomically, captures historical price, and allows exact remaining inventory", async () => {
    const admin = await seedUser({ name: "Admin", email: "admin@eventra.test", role: "ADMIN" });
    const alice = await seedUser({ name: "Alice", email: "alice@eventra.test", role: "USER" });
    const evt = await createUpcomingEvent(admin.cookie, { ticketPriceMinor: 150000, totalSeats: 5 });

    const book1 = await apiFetch(`/api/events/${evt.id}/book`, {
      method: "POST",
      cookie: alice.cookie,
      body: { tickets: 2 },
    });
    expect(book1.status).toBe(201);
    const b1Body = (await book1.json()) as {
      success: boolean;
      data: {
        id: string;
        bookingReference: string;
        tickets: number;
        unitPriceMinor: number;
        totalPriceMinor: number;
        status: string;
      };
    };
    expect(b1Body.success).toBe(true);
    expect(b1Body.data.bookingReference).toMatch(/^EVT-/);
    expect(b1Body.data.tickets).toBe(2);
    expect(b1Body.data.unitPriceMinor).toBe(150000);
    expect(b1Body.data.totalPriceMinor).toBe(300000);
    expect(b1Body.data.status).toBe("CONFIRMED");

    // Admin updates ticket price afterward; previous booking price must remain preserved
    const priceUpdate = await apiFetch(`/api/events/${evt.id}`, {
      method: "PUT",
      cookie: admin.cookie,
      body: { ticketPriceMinor: 250000 },
    });
    expect(priceUpdate.status).toBe(200);

    // Book exact remaining 3 seats at new price
    const book2 = await apiFetch(`/api/events/${evt.id}/book`, {
      method: "POST",
      cookie: alice.cookie,
      body: { tickets: 3 },
    });
    expect(book2.status).toBe(201);
    const b2Body = (await book2.json()) as {
      data: { unitPriceMinor: number; totalPriceMinor: number };
    };
    expect(b2Body.data.unitPriceMinor).toBe(250000);
    expect(b2Body.data.totalPriceMinor).toBe(750000);

    // Event is now sold out
    const soldOutAttempt = await apiFetch(`/api/events/${evt.id}/book`, {
      method: "POST",
      cookie: alice.cookie,
      body: { tickets: 1 },
    });
    expect(soldOutAttempt.status).toBe(409);

    // Historical bookings reflect preserved original prices
    const meBookings = await apiFetch("/api/bookings/me", { cookie: alice.cookie });
    expect(meBookings.status).toBe(200);
    expect(meBookings.headers.get("cache-control")).toContain("no-store");
    const meBody = (await meBookings.json()) as {
      data: { bookings: Array<{ id: string; unitPriceMinor: number; totalPriceMinor: number }> };
    };
    const oldBooking = meBody.data.bookings.find((b) => b.id === b1Body.data.id);
    expect(oldBooking?.unitPriceMinor).toBe(150000);
    expect(oldBooking?.totalPriceMinor).toBe(300000);
  });

  it("rejects invalid ticket quantities, past events, deleted events, and unauthorized requests", async () => {
    const admin = await seedUser({ name: "Admin", email: "admin@eventra.test", role: "ADMIN" });
    const user = await seedUser({ name: "User", email: "user@eventra.test", role: "USER" });
    const evt = await createUpcomingEvent(admin.cookie, { totalSeats: 4 });

    const unauth = await apiFetch(`/api/events/${evt.id}/book`, {
      method: "POST",
      body: { tickets: 1 },
    });
    expect(unauth.status).toBe(401);

    for (const bad of [{ tickets: 0 }, { tickets: -2 }, { tickets: 1.5 }, { tickets: "2" }, {}]) {
      const res = await apiFetch(`/api/events/${evt.id}/book`, {
        method: "POST",
        cookie: user.cookie,
        body: bad,
      });
      expect(res.status).toBe(400);
    }

    const overbook = await apiFetch(`/api/events/${evt.id}/book`, {
      method: "POST",
      cookie: user.cookie,
      body: { tickets: 5 },
    });
    expect(overbook.status).toBe(409);

    // Inventory unchanged
    const evtCheck = await apiFetch(`/api/events/${evt.id}`, { cookie: user.cookie });
    const evtData = ((await evtCheck.json()) as { data: { availableSeats: number } }).data;
    expect(evtData.availableSeats).toBe(4);

    // Past event cannot be booked
    const { DB } = getTestEnv();
    const pastId = crypto.randomUUID();
    const nowIso = new Date().toISOString();
    await DB.prepare(
      `INSERT INTO events (id, event_code, name, description, venue, category, starts_at, ticket_price_minor, total_seats, available_seats, created_by, created_at, updated_at)
       VALUES (?1, 'PAST-EVT-1', 'Past Concert', 'Past concert for booking guard test.', 'Pune', 'CONCERT', ?2, 50000, 10, 10, ?3, ?4, ?4)`,
    )
      .bind(pastId, pastIso(1), admin.id, nowIso)
      .run();

    const pastBook = await apiFetch(`/api/events/${pastId}/book`, {
      method: "POST",
      cookie: user.cookie,
      body: { tickets: 1 },
    });
    expect(pastBook.status).toBe(409);

    // Deleted event rejected
    await apiFetch(`/api/events/${evt.id}`, { method: "DELETE", cookie: admin.cookie });
    const deletedBook = await apiFetch(`/api/events/${evt.id}/book`, {
      method: "POST",
      cookie: user.cookie,
      body: { tickets: 1 },
    });
    expect(deletedBook.status).toBe(404);
  });

  it("enforces owner-only cancellation, before-start guard, duplicate-cancel prevention, and seat restoration", async () => {
    const admin = await seedUser({ name: "Admin", email: "admin@eventra.test", role: "ADMIN" });
    const alice = await seedUser({ name: "Alice", email: "alice@eventra.test", role: "USER" });
    const bob = await seedUser({ name: "Bob", email: "bob@eventra.test", role: "USER" });
    const evt = await createUpcomingEvent(admin.cookie, { totalSeats: 10 });

    const bookRes = await apiFetch(`/api/events/${evt.id}/book`, {
      method: "POST",
      cookie: alice.cookie,
      body: { tickets: 3 },
    });
    expect(bookRes.status).toBe(201);
    const booking = ((await bookRes.json()) as { data: { id: string } }).data;

    // Another user cannot cancel or view Alice's booking
    const bobView = await apiFetch(`/api/bookings/${booking.id}`, { cookie: bob.cookie });
    expect(bobView.status).toBe(403);

    const bobCancel = await apiFetch(`/api/bookings/${booking.id}/cancel`, {
      method: "POST",
      cookie: bob.cookie,
    });
    expect(bobCancel.status).toBe(403);

    // Admin who does not own the booking cannot cancel it
    const adminCancel = await apiFetch(`/api/bookings/${booking.id}/cancel`, {
      method: "POST",
      cookie: admin.cookie,
    });
    expect(adminCancel.status).toBe(403);

    // Owner cancels successfully
    const cancelRes = await apiFetch(`/api/bookings/${booking.id}/cancel`, {
      method: "POST",
      cookie: alice.cookie,
    });
    expect(cancelRes.status).toBe(200);
    const cancelBody = (await cancelRes.json()) as {
      data: { status: string; cancelledAt: string | null };
    };
    expect(cancelBody.data.status).toBe("CANCELLED");
    expect(cancelBody.data.cancelledAt).not.toBeNull();

    // Seats restored to 10
    const evtAfter = await apiFetch(`/api/events/${evt.id}`, { cookie: alice.cookie });
    expect(((await evtAfter.json()) as { data: { availableSeats: number } }).data.availableSeats).toBe(10);

    // Duplicate cancellation rejected and seats NOT restored twice
    const secondCancel = await apiFetch(`/api/bookings/${booking.id}/cancel`, {
      method: "POST",
      cookie: alice.cookie,
    });
    expect(secondCancel.status).toBe(409);

    const evtFinal = await apiFetch(`/api/events/${evt.id}`, { cookie: alice.cookie });
    expect(((await evtFinal.json()) as { data: { availableSeats: number } }).data.availableSeats).toBe(10);
  });

  it("prevents cancellation once the event has started", async () => {
    const admin = await seedUser({ name: "Admin", email: "admin@eventra.test", role: "ADMIN" });
    const alice = await seedUser({ name: "Alice", email: "alice@eventra.test", role: "USER" });
    const { DB } = getTestEnv();

    const evtId = crypto.randomUUID();
    const bookingId = crypto.randomUUID();
    const nowIso = new Date().toISOString();
    await DB.prepare(
      `INSERT INTO events (id, event_code, name, description, venue, category, starts_at, ticket_price_minor, total_seats, available_seats, created_by, created_at, updated_at)
       VALUES (?1, 'STARTED-1', 'Started Show', 'Show that already started before cancel attempt.', 'Mumbai', 'THEATRE', ?2, 100000, 10, 8, ?3, ?4, ?4)`,
    )
      .bind(evtId, pastIso(1), admin.id, nowIso)
      .run();

    // Insert historical confirmed booking made prior to event start
    await DB.prepare(
      `INSERT INTO bookings (id, booking_reference, user_id, event_id, tickets, unit_price_minor, total_price_minor, status, booked_at, created_at, updated_at)
       VALUES (?1, 'EVT-BK-OLD1', ?2, ?3, 2, 100000, 200000, 'CONFIRMED', ?4, ?4, ?4)`,
    )
      .bind(bookingId, alice.id, evtId, pastIso(5))
      .run();

    const cancelStarted = await apiFetch(`/api/bookings/${bookingId}/cancel`, {
      method: "POST",
      cookie: alice.cookie,
    });
    expect(cancelStarted.status).toBe(409);
  });
});
