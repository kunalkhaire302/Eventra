import { SELF } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import {
  apiFetch,
  futureIso,
  getTestEnv,
  pastIso,
  resetDatabase,
  seedUser,
} from "../helpers/testDb.js";

describe("Security, Edge Cases & Database Trigger Integrity (D1 + Workers)", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  it("serves OpenAPI spec, handles malformed JSON safely, and sets Secure cookie on HTTPS", async () => {
    const openapiRes = await SELF.fetch("http://localhost:5173/api/openapi.json");
    expect(openapiRes.status).toBe(200);
    const spec = (await openapiRes.json()) as { openapi: string; paths: Record<string, unknown> };
    expect(spec.openapi).toBe("3.1.0");
    expect(spec.paths["/events/{id}/book"]).toBeDefined();

    const badJson = await SELF.fetch("http://localhost:5173/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: "http://localhost:5173",
      },
      body: "{ invalid-json",
    });
    expect(badJson.status).toBe(400);
    const badBody = (await badJson.json()) as { error: { code: string } };
    expect(badBody.error.code).toBe("VALIDATION_ERROR");

    const httpsReg = await SELF.fetch("http://localhost:5173/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: "http://localhost:5173",
        "X-Forwarded-Proto": "https",
      },
      body: JSON.stringify({
        name: "HTTPS User",
        email: "https@eventra.test",
        password: "Password123",
      }),
    });
    expect(httpsReg.status).toBe(201);
    expect(httpsReg.headers.get("set-cookie")).toContain("Secure");
    expect(httpsReg.headers.get("x-content-type-options")).toBe("nosniff");
    expect(httpsReg.headers.get("x-frame-options")).toBe("DENY");
  });

  it("supports Bearer token auth, owner booking retrieval, and handles nonexistent IDs cleanly", async () => {
    const admin = await seedUser({ name: "Admin", email: "admin@eventra.test", role: "ADMIN" });
    const user = await seedUser({ name: "User", email: "user@eventra.test", role: "USER" });

    // Create event via Bearer token (no cookie)
    const createRes = await apiFetch("/api/events", {
      method: "POST",
      token: admin.token,
      body: {
        eventCode: "BEARER-1",
        name: "Bearer Auth Conference",
        description: "Testing Bearer token authorization and edge cases.",
        venue: "Bengaluru",
        category: "CONFERENCE",
        startsAt: futureIso(10),
        ticketPriceMinor: 100000,
        totalSeats: 20,
      },
    });
    expect(createRes.status).toBe(201);
    const evt = ((await createRes.json()) as { data: { id: string } }).data;

    // Book using Bearer token
    const bookRes = await apiFetch(`/api/events/${evt.id}/book`, {
      method: "POST",
      token: user.token,
      body: { tickets: 2 },
    });
    expect(bookRes.status).toBe(201);
    const booking = ((await bookRes.json()) as { data: { id: string } }).data;

    // Owner retrieves single booking
    const getBooking = await apiFetch(`/api/bookings/${booking.id}`, { token: user.token });
    expect(getBooking.status).toBe(200);
    const bBody = (await getBooking.json()) as { data: { id: string; event: { eventCode: string } } };
    expect(bBody.data.event.eventCode).toBe("BEARER-1");

    // Nonexistent IDs return 404
    const missingEvent = await apiFetch("/api/events/missing-id", { token: user.token });
    expect(missingEvent.status).toBe(404);

    const missingBook = await apiFetch("/api/events/missing-id/book", {
      method: "POST",
      token: user.token,
      body: { tickets: 1 },
    });
    expect(missingBook.status).toBe(404);

    const missingGetBooking = await apiFetch("/api/bookings/missing-id", { token: user.token });
    expect(missingGetBooking.status).toBe(404);

    const missingCancel = await apiFetch("/api/bookings/missing-id/cancel", {
      method: "POST",
      token: user.token,
    });
    expect(missingCancel.status).toBe(404);

    const missingUpdate = await apiFetch("/api/events/missing-id", {
      method: "PUT",
      token: admin.token,
      body: { name: "Updated Name" },
    });
    expect(missingUpdate.status).toBe(404);

    const missingDelete = await apiFetch("/api/events/missing-id", {
      method: "DELETE",
      token: admin.token,
    });
    expect(missingDelete.status).toBe(404);

    const missingAddSeats = await apiFetch("/api/events/missing-id/add-seats", {
      method: "POST",
      token: admin.token,
      body: { seats: 10 },
    });
    expect(missingAddSeats.status).toBe(404);
  });

  it("covers search sorting, q/name queries, YYYY-MM-DD date boundaries, and add-seats edge bounds", async () => {
    const admin = await seedUser({ name: "Admin", email: "admin@eventra.test", role: "ADMIN" });
    const user = await seedUser({ name: "User", email: "user@eventra.test", role: "USER" });

    const evtRes = await apiFetch("/api/events", {
      method: "POST",
      cookie: admin.cookie,
      body: {
        eventCode: "EDGE-SRCH-1",
        name: "100% Pure Acoustic Live",
        description: "Testing LIKE wildcards, date-only search boundaries, and sorting.",
        venue: "Indiranagar_Hall",
        category: "CONCERT",
        startsAt: futureIso(5),
        ticketPriceMinor: 50000,
        totalSeats: 50,
      },
    });
    const evt = ((await evtRes.json()) as { data: { id: string } }).data;

    // Update multiple optional fields
    const patchRes = await apiFetch(`/api/events/${evt.id}`, {
      method: "PUT",
      cookie: admin.cookie,
      body: {
        description: "Updated description with full venue details and notes.",
        venue: "Indiranagar Acoustic Stage",
        category: "FESTIVAL",
        imageUrl: "/images/events/festival.svg",
      },
    });
    expect(patchRes.status).toBe(200);

    // Search with % wildcard literal and YYYY-MM-DD bounds
    const todayDate = new Date().toISOString().slice(0, 10);
    const farDate = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
    const searchRes = await apiFetch(
      `/api/events/search?q=100%25&name=Acoustic&startDate=${todayDate}&endDate=${farDate}&sort=price_desc`,
      { cookie: user.cookie },
    );
    expect(searchRes.status).toBe(200);
    const sBody = (await searchRes.json()) as {
      data: { events: Array<{ eventCode: string }>; pagination: { totalItems: number } };
    };
    expect(sBody.data.pagination.totalItems).toBe(1);

    // Empty search result pagination
    const emptySearch = await apiFetch("/api/events/search?q=NoSuchEventXYZ&sort=date_desc", {
      cookie: user.cookie,
    });
    expect(emptySearch.status).toBe(200);
    const eBody = (await emptySearch.json()) as {
      data: { pagination: { totalItems: number; totalPages: number } };
    };
    expect(eBody.data.pagination.totalItems).toBe(0);
    expect(eBody.data.pagination.totalPages).toBe(0);

    // Exceeding MAX_SEATS_CAPACITY on add-seats rejected
    const tooManySeats = await apiFetch(`/api/events/${evt.id}/add-seats`, {
      method: "POST",
      cookie: admin.cookie,
      body: { seats: 1_000_000 },
    });
    expect(tooManySeats.status).toBe(400);

    // Adding seats to started event rejected
    const { DB } = getTestEnv();
    const pastId = crypto.randomUUID();
    const nowIso = new Date().toISOString();
    await DB.prepare(
      `INSERT INTO events (id, event_code, name, description, venue, category, starts_at, ticket_price_minor, total_seats, available_seats, created_by, created_at, updated_at)
       VALUES (?1, 'PAST-SEATS', 'Past Seats Event', 'Event already started for add-seats check.', 'Goa', 'OTHER', ?2, 10000, 10, 5, ?3, ?4, ?4)`,
    )
      .bind(pastId, pastIso(2), admin.id, nowIso)
      .run();

    const addPast = await apiFetch(`/api/events/${pastId}/add-seats`, {
      method: "POST",
      cookie: admin.cookie,
      body: { seats: 10 },
    });
    expect(addPast.status).toBe(409);
  });

  it("enforces SQLite trigger guards even against direct SQL tampering attempts", async () => {
    const admin = await seedUser({ name: "Admin", email: "admin@eventra.test", role: "ADMIN" });
    const user = await seedUser({ name: "User", email: "user@eventra.test", role: "USER" });
    const { DB } = getTestEnv();

    const evtRes = await apiFetch("/api/events", {
      method: "POST",
      cookie: admin.cookie,
      body: {
        eventCode: "TRIG-1",
        name: "Trigger Guard Event",
        description: "Testing low-level SQLite triggers against tampering.",
        venue: "Mumbai",
        category: "SPORTS",
        startsAt: futureIso(5),
        ticketPriceMinor: 100000,
        totalSeats: 5,
      },
    });
    const evt = ((await evtRes.json()) as { data: { id: string } }).data;

    // Tampered unit price in direct INSERT must abort
    await expect(
      DB.prepare(
        `INSERT INTO bookings (id, booking_reference, user_id, event_id, tickets, unit_price_minor, total_price_minor, status, booked_at, created_at, updated_at)
         VALUES (?1, 'EVT-TAMPER', ?2, ?3, 1, 100, 100, 'CONFIRMED', ?4, ?4, ?4)`,
      )
        .bind(crypto.randomUUID(), user.id, evt.id, new Date().toISOString())
        .run(),
    ).rejects.toThrow(/ERR_PRICE_MISMATCH/);

    // Valid booking then attempt immutable ticket count update
    const bookRes = await apiFetch(`/api/events/${evt.id}/book`, {
      method: "POST",
      cookie: user.cookie,
      body: { tickets: 2 },
    });
    const booking = ((await bookRes.json()) as { data: { id: string } }).data;

    await expect(
      DB.prepare("UPDATE bookings SET tickets = 1 WHERE id = ?1").bind(booking.id).run(),
    ).rejects.toThrow(/ERR_IMMUTABLE_BOOKING_FIELD/);
  });
});
