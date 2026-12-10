import { beforeEach, describe, expect, it } from "vitest";
import {
  apiFetch,
  futureIso,
  getTestEnv,
  pastIso,
  resetDatabase,
  seedUser,
} from "../helpers/testDb.js";

describe("Admin Event Management & Seat Inventory (D1 + Workers)", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  it("allows ADMIN to create an event and normalizes eventCode with full seat inventory", async () => {
    const admin = await seedUser({ name: "Admin", email: "admin@eventra.test", role: "ADMIN" });

    const res = await apiFetch("/api/events", {
      method: "POST",
      cookie: admin.cookie,
      body: {
        eventCode: "  blr-tech-2027  ",
        name: "Bengaluru Systems Summit",
        description: "Deep dive into distributed databases and edge engineering.",
        venue: "KTPO Convention Center, Bengaluru",
        category: "CONFERENCE",
        startsAt: futureIso(14),
        ticketPriceMinor: 249900,
        totalSeats: 120,
        imageUrl: "/images/events/conference.svg",
      },
    });

    expect(res.status).toBe(201);
    const body = (await res.json()) as {
      success: boolean;
      data: {
        id: string;
        eventCode: string;
        totalSeats: number;
        availableSeats: number;
        ticketPriceMinor: number;
      };
    };
    expect(body.success).toBe(true);
    expect(body.data.eventCode).toBe("BLR-TECH-2027");
    expect(body.data.totalSeats).toBe(120);
    expect(body.data.availableSeats).toBe(120);
    expect(body.data.ticketPriceMinor).toBe(249900);
  });

  it("rejects ordinary USER event creation and enforces unique normalized event codes", async () => {
    const admin = await seedUser({ name: "Admin", email: "admin@eventra.test", role: "ADMIN" });
    const user = await seedUser({ name: "User", email: "user@eventra.test", role: "USER" });

    const userAttempt = await apiFetch("/api/events", {
      method: "POST",
      cookie: user.cookie,
      body: {
        eventCode: "USR-01",
        name: "Unauthorized Event",
        description: "Should fail with 403 forbidden for standard users.",
        venue: "Mumbai",
        category: "CONCERT",
        startsAt: futureIso(10),
        ticketPriceMinor: 50000,
        totalSeats: 50,
      },
    });
    expect(userAttempt.status).toBe(403);

    const first = await apiFetch("/api/events", {
      method: "POST",
      cookie: admin.cookie,
      body: {
        eventCode: "IND-CONF-01",
        name: "First Event",
        description: "A valid conference event with enough description length.",
        venue: "Delhi",
        category: "CONFERENCE",
        startsAt: futureIso(10),
        ticketPriceMinor: 100000,
        totalSeats: 50,
      },
    });
    expect(first.status).toBe(201);

    const duplicate = await apiFetch("/api/events", {
      method: "POST",
      cookie: admin.cookie,
      body: {
        eventCode: " ind-conf-01 ",
        name: "Duplicate Code Event",
        description: "Should be rejected due to normalized duplicate event code.",
        venue: "Pune",
        category: "CONFERENCE",
        startsAt: futureIso(12),
        ticketPriceMinor: 100000,
        totalSeats: 50,
      },
    });
    expect(duplicate.status).toBe(409);
    const dupBody = (await duplicate.json()) as { error: { code: string } };
    expect(dupBody.error.code).toBe("EVENT_CODE_ALREADY_EXISTS");
  });

  it("rejects invalid event dates, negative prices, and invalid capacities on create", async () => {
    const admin = await seedUser({ name: "Admin", email: "admin@eventra.test", role: "ADMIN" });

    const pastEvent = await apiFetch("/api/events", {
      method: "POST",
      cookie: admin.cookie,
      body: {
        eventCode: "PAST-01",
        name: "Past Event",
        description: "Cannot create an event whose start time is in the past.",
        venue: "Jaipur",
        category: "WORKSHOP",
        startsAt: pastIso(2),
        ticketPriceMinor: 50000,
        totalSeats: 20,
      },
    });
    expect(pastEvent.status).toBe(400);

    const negativePrice = await apiFetch("/api/events", {
      method: "POST",
      cookie: admin.cookie,
      body: {
        eventCode: "NEG-01",
        name: "Negative Price",
        description: "Negative ticket price should be rejected cleanly.",
        venue: "Goa",
        category: "FESTIVAL",
        startsAt: futureIso(5),
        ticketPriceMinor: -100,
        totalSeats: 20,
      },
    });
    expect(negativePrice.status).toBe(400);

    const badSeats = await apiFetch("/api/events", {
      method: "POST",
      cookie: admin.cookie,
      body: {
        eventCode: "ZERO-01",
        name: "Zero Seats",
        description: "Zero or fractional seat counts should be rejected cleanly.",
        venue: "Goa",
        category: "FESTIVAL",
        startsAt: futureIso(5),
        ticketPriceMinor: 10000,
        totalSeats: 0,
      },
    });
    expect(badSeats.status).toBe(400);
  });

  it("updates events, enforces unique code on rename, allows keeping own code, and guards past reschedule", async () => {
    const admin = await seedUser({ name: "Admin", email: "admin@eventra.test", role: "ADMIN" });
    const user = await seedUser({ name: "Customer", email: "cust@eventra.test", role: "USER" });

    const createA = await apiFetch("/api/events", {
      method: "POST",
      cookie: admin.cookie,
      body: {
        eventCode: "EVT-A",
        name: "Event Alpha",
        description: "Original description for Event Alpha showcase.",
        venue: "Mumbai",
        category: "CONCERT",
        startsAt: futureIso(10),
        ticketPriceMinor: 150000,
        totalSeats: 100,
      },
    });
    const eventA = ((await createA.json()) as { data: { id: string } }).data;

    await apiFetch("/api/events", {
      method: "POST",
      cookie: admin.cookie,
      body: {
        eventCode: "EVT-B",
        name: "Event Beta",
        description: "Original description for Event Beta showcase.",
        venue: "Delhi",
        category: "SPORTS",
        startsAt: futureIso(15),
        ticketPriceMinor: 200000,
        totalSeats: 100,
      },
    });

    // Updating event to its own code succeeds
    const sameCodeUpdate = await apiFetch(`/api/events/${eventA.id}`, {
      method: "PUT",
      cookie: admin.cookie,
      body: {
        eventCode: "evt-a",
        name: "Event Alpha Updated",
        ticketPriceMinor: 180000,
      },
    });
    expect(sameCodeUpdate.status).toBe(200);
    const updatedBody = (await sameCodeUpdate.json()) as {
      data: { name: string; ticketPriceMinor: number };
    };
    expect(updatedBody.data.name).toBe("Event Alpha Updated");
    expect(updatedBody.data.ticketPriceMinor).toBe(180000);

    // Updating to another event's code fails with 409
    const conflictCodeUpdate = await apiFetch(`/api/events/${eventA.id}`, {
      method: "PUT",
      cookie: admin.cookie,
      body: { eventCode: "EVT-B" },
    });
    expect(conflictCodeUpdate.status).toBe(409);

    // Direct modification of availableSeats rejected
    const directSeatsUpdate = await apiFetch(`/api/events/${eventA.id}`, {
      method: "PUT",
      cookie: admin.cookie,
      body: { availableSeats: 999 },
    });
    expect(directSeatsUpdate.status).toBe(400);

    // Seed a confirmed booking directly, then verify rescheduling into past is rejected
    const { DB } = getTestEnv();
    const nowIso = new Date().toISOString();
    await DB.prepare(
      `INSERT INTO bookings (id, booking_reference, user_id, event_id, tickets, unit_price_minor, total_price_minor, status, booked_at, created_at, updated_at)
       VALUES (?1, 'EVT-BK-TEST1', ?2, ?3, 2, 180000, 360000, 'CONFIRMED', ?4, ?4, ?4)`,
    )
      .bind(crypto.randomUUID(), user.id, eventA.id, nowIso)
      .run();

    const pastReschedule = await apiFetch(`/api/events/${eventA.id}`, {
      method: "PUT",
      cookie: admin.cookie,
      body: { startsAt: pastIso(1) },
    });
    expect(pastReschedule.status).toBe(409);
  });

  it("enforces safe deletion policy (rejects with confirmed bookings, soft-deletes otherwise)", async () => {
    const admin = await seedUser({ name: "Admin", email: "admin@eventra.test", role: "ADMIN" });
    const user = await seedUser({ name: "Customer", email: "cust@eventra.test", role: "USER" });

    const createRes = await apiFetch("/api/events", {
      method: "POST",
      cookie: admin.cookie,
      body: {
        eventCode: "DEL-01",
        name: "Deletable Event",
        description: "Testing safe deletion policy with confirmed vs cancelled bookings.",
        venue: "Chennai",
        category: "THEATRE",
        startsAt: futureIso(8),
        ticketPriceMinor: 80000,
        totalSeats: 40,
      },
    });
    const evt = ((await createRes.json()) as { data: { id: string } }).data;

    const { DB } = getTestEnv();
    const bookingId = crypto.randomUUID();
    const nowIso = new Date().toISOString();
    await DB.prepare(
      `INSERT INTO bookings (id, booking_reference, user_id, event_id, tickets, unit_price_minor, total_price_minor, status, booked_at, created_at, updated_at)
       VALUES (?1, 'EVT-BK-DEL1', ?2, ?3, 2, 80000, 160000, 'CONFIRMED', ?4, ?4, ?4)`,
    )
      .bind(bookingId, user.id, evt.id, nowIso)
      .run();

    const blockedDelete = await apiFetch(`/api/events/${evt.id}`, {
      method: "DELETE",
      cookie: admin.cookie,
    });
    expect(blockedDelete.status).toBe(409);

    // Cancel the booking in DB, then deletion succeeds via soft delete
    await DB.prepare(
      "UPDATE bookings SET status = 'CANCELLED', cancelled_at = ?1, updated_at = ?1 WHERE id = ?2",
    )
      .bind(new Date().toISOString(), bookingId)
      .run();

    const allowedDelete = await apiFetch(`/api/events/${evt.id}`, {
      method: "DELETE",
      cookie: admin.cookie,
    });
    expect(allowedDelete.status).toBe(200);

    const getDeleted = await apiFetch(`/api/events/${evt.id}`, { cookie: user.cookie });
    expect(getDeleted.status).toBe(404);

    // Cancelled historical booking still exists in DB
    const keptBooking = await DB.prepare("SELECT status FROM bookings WHERE id = ?1")
      .bind(bookingId)
      .first<{ status: string }>();
    expect(keptBooking?.status).toBe("CANCELLED");
  });

  it("atomically adds seats via POST /api/events/:id/add-seats and validates inputs", async () => {
    const admin = await seedUser({ name: "Admin", email: "admin@eventra.test", role: "ADMIN" });
    const user = await seedUser({ name: "User", email: "user@eventra.test", role: "USER" });

    const createRes = await apiFetch("/api/events", {
      method: "POST",
      cookie: admin.cookie,
      body: {
        eventCode: "SEATS-01",
        name: "Expandable Concert",
        description: "Concert venue where extra balcony seats can be opened.",
        venue: "Hyderabad",
        category: "CONCERT",
        startsAt: futureIso(10),
        ticketPriceMinor: 120000,
        totalSeats: 100,
      },
    });
    const evt = ((await createRes.json()) as { data: { id: string } }).data;

    // Non-admin rejected
    const forbidden = await apiFetch(`/api/events/${evt.id}/add-seats`, {
      method: "POST",
      cookie: user.cookie,
      body: { seats: 25 },
    });
    expect(forbidden.status).toBe(403);

    // Invalid quantities rejected
    for (const invalid of [0, -10, 1.5, "50"]) {
      const bad = await apiFetch(`/api/events/${evt.id}/add-seats`, {
        method: "POST",
        cookie: admin.cookie,
        body: { seats: invalid },
      });
      expect(bad.status).toBe(400);
    }

    // Valid seat addition
    const addRes = await apiFetch(`/api/events/${evt.id}/add-seats`, {
      method: "POST",
      cookie: admin.cookie,
      body: { seats: 50 },
    });
    expect(addRes.status).toBe(200);
    const addBody = (await addRes.json()) as {
      data: { totalSeats: number; availableSeats: number };
    };
    expect(addBody.data.totalSeats).toBe(150);
    expect(addBody.data.availableSeats).toBe(150);

    // Admin overview includes event and real metrics
    const adminList = await apiFetch("/api/admin/events", { cookie: admin.cookie });
    expect(adminList.status).toBe(200);
    const adminBody = (await adminList.json()) as {
      data: {
        events: Array<{ id: string }>;
        metrics: { totalEvents: number; upcomingEvents: number; availableTicketInventory: number };
      };
    };
    expect(adminBody.data.metrics.totalEvents).toBe(1);
    expect(adminBody.data.metrics.upcomingEvents).toBe(1);
    expect(adminBody.data.metrics.availableTicketInventory).toBe(150);
  });
});
