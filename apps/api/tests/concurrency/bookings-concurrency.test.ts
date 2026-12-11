import { beforeEach, describe, expect, it } from "vitest";
import { apiFetch, futureIso, getTestEnv, resetDatabase, seedUser } from "../helpers/testDb.js";

async function assertInventoryInvariant(eventId: string): Promise<void> {
  const { DB } = getTestEnv();
  const evt = await DB.prepare("SELECT total_seats, available_seats FROM events WHERE id = ?1")
    .bind(eventId)
    .first<{ total_seats: number; available_seats: number }>();
  expect(evt).not.toBeNull();
  const sumRow = await DB.prepare(
    "SELECT COALESCE(SUM(tickets), 0) AS confirmed FROM bookings WHERE event_id = ?1 AND status = 'CONFIRMED'",
  )
    .bind(eventId)
    .first<{ confirmed: number }>();

  const confirmed = Number(sumRow?.confirmed ?? 0);
  expect(evt!.available_seats).toBeGreaterThanOrEqual(0);
  expect(evt!.available_seats).toBeLessThanOrEqual(evt!.total_seats);
  expect(evt!.total_seats).toBe(evt!.available_seats + confirmed);
}

describe("Concurrency & Database Invariant Tests (D1 + Workers)", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  it("handles last-seat competition: 20 simultaneous bookings for 1 seat -> exactly 1 succeeds", async () => {
    const admin = await seedUser({ name: "Admin", email: "admin@eventra.test", role: "ADMIN" });
    const users = await Promise.all(
      Array.from({ length: 20 }, (_, i) =>
        seedUser({ name: `User ${i}`, email: `user${i}@eventra.test`, role: "USER" }),
      ),
    );

    const evtRes = await apiFetch("/api/events", {
      method: "POST",
      cookie: admin.cookie,
      body: {
        eventCode: "LAST-SEAT",
        name: "Last Seat Concert",
        description: "Concurrency test with exactly one seat available.",
        venue: "Mumbai",
        category: "CONCERT",
        startsAt: futureIso(5),
        ticketPriceMinor: 100000,
        totalSeats: 1,
      },
    });
    const evt = ((await evtRes.json()) as { data: { id: string } }).data;

    const results = await Promise.all(
      users.map((u) =>
        apiFetch(`/api/events/${evt.id}/book`, {
          method: "POST",
          cookie: u.cookie,
          body: { tickets: 1 },
        }),
      ),
    );

    const created = results.filter((r) => r.status === 201);
    const rejected = results.filter((r) => r.status === 409);
    expect(created.length).toBe(1);
    expect(rejected.length).toBe(19);
    await assertInventoryInvariant(evt.id);
  }, 15_000);

  it("handles multi-ticket competition: 5 seats, simultaneous requests for 4 tickets -> only 1 succeeds", async () => {
    const admin = await seedUser({ name: "Admin", email: "admin@eventra.test", role: "ADMIN" });
    const users = await Promise.all(
      Array.from({ length: 5 }, (_, i) =>
        seedUser({ name: `Multi ${i}`, email: `multi${i}@eventra.test`, role: "USER" }),
      ),
    );

    const evtRes = await apiFetch("/api/events", {
      method: "POST",
      cookie: admin.cookie,
      body: {
        eventCode: "MULTI-5",
        name: "Five Seat Workshop",
        description: "Testing multi-ticket concurrency protection.",
        venue: "Bengaluru",
        category: "WORKSHOP",
        startsAt: futureIso(5),
        ticketPriceMinor: 50000,
        totalSeats: 5,
      },
    });
    const evt = ((await evtRes.json()) as { data: { id: string } }).data;

    const results = await Promise.all(
      users.map((u) =>
        apiFetch(`/api/events/${evt.id}/book`, {
          method: "POST",
          cookie: u.cookie,
          body: { tickets: 4 },
        }),
      ),
    );

    expect(results.filter((r) => r.status === 201).length).toBe(1);
    expect(results.filter((r) => r.status === 409).length).toBe(4);
    await assertInventoryInvariant(evt.id);
  });

  it("prevents double inventory restoration under concurrent cancellations", async () => {
    const admin = await seedUser({ name: "Admin", email: "admin@eventra.test", role: "ADMIN" });
    const user = await seedUser({ name: "Alice", email: "alice@eventra.test", role: "USER" });

    const evtRes = await apiFetch("/api/events", {
      method: "POST",
      cookie: admin.cookie,
      body: {
        eventCode: "CANCEL-RACE",
        name: "Concurrent Cancel Event",
        description: "Testing concurrent duplicate cancellation protection.",
        venue: "Delhi",
        category: "THEATRE",
        startsAt: futureIso(5),
        ticketPriceMinor: 75000,
        totalSeats: 10,
      },
    });
    const evt = ((await evtRes.json()) as { data: { id: string } }).data;

    const bookRes = await apiFetch(`/api/events/${evt.id}/book`, {
      method: "POST",
      cookie: user.cookie,
      body: { tickets: 3 },
    });
    const booking = ((await bookRes.json()) as { data: { id: string } }).data;

    const cancelAttempts = await Promise.all(
      Array.from({ length: 10 }, () =>
        apiFetch(`/api/bookings/${booking.id}/cancel`, {
          method: "POST",
          cookie: user.cookie,
        }),
      ),
    );

    expect(cancelAttempts.filter((r) => r.status === 200).length).toBe(1);
    expect(cancelAttempts.filter((r) => r.status === 409).length).toBe(9);
    await assertInventoryInvariant(evt.id);
  });

  it("preserves invariants during overlapping booking, cancellation, add-seats, price update, and deletion", async () => {
    const admin = await seedUser({ name: "Admin", email: "admin@eventra.test", role: "ADMIN" });
    const u1 = await seedUser({ name: "U1", email: "u1@eventra.test", role: "USER" });
    const u2 = await seedUser({ name: "U2", email: "u2@eventra.test", role: "USER" });

    const evtRes = await apiFetch("/api/events", {
      method: "POST",
      cookie: admin.cookie,
      body: {
        eventCode: "MIX-RACE",
        name: "Mixed Concurrency Event",
        description: "Simultaneous booking, cancellation, add-seats, and price update.",
        venue: "Hyderabad",
        category: "CONFERENCE",
        startsAt: futureIso(5),
        ticketPriceMinor: 100000,
        totalSeats: 10,
      },
    });
    const evt = ((await evtRes.json()) as { data: { id: string } }).data;

    const initialBook = await apiFetch(`/api/events/${evt.id}/book`, {
      method: "POST",
      cookie: u1.cookie,
      body: { tickets: 3 },
    });
    const b1 = ((await initialBook.json()) as { data: { id: string } }).data;

    // Concurrent: cancel b1, book for u2, add 5 seats, update price, attempt delete
    await Promise.all([
      apiFetch(`/api/bookings/${b1.id}/cancel`, { method: "POST", cookie: u1.cookie }),
      apiFetch(`/api/events/${evt.id}/book`, {
        method: "POST",
        cookie: u2.cookie,
        body: { tickets: 4 },
      }),
      apiFetch(`/api/events/${evt.id}/add-seats`, {
        method: "POST",
        cookie: admin.cookie,
        body: { seats: 5 },
      }),
      apiFetch(`/api/events/${evt.id}`, {
        method: "PUT",
        cookie: admin.cookie,
        body: { ticketPriceMinor: 150000 },
      }),
      apiFetch(`/api/events/${evt.id}`, { method: "DELETE", cookie: admin.cookie }),
    ]);

    await assertInventoryInvariant(evt.id);

    // Concurrent duplicate event code creation
    const dupEventAttempts = await Promise.all(
      Array.from({ length: 5 }, (_, i) =>
        apiFetch("/api/events", {
          method: "POST",
          cookie: admin.cookie,
          body: {
            eventCode: "RACE-CODE-1",
            name: `Race Event ${i}`,
            description: "Testing unique event code under parallel requests.",
            venue: "Pune",
            category: "SPORTS",
            startsAt: futureIso(6),
            ticketPriceMinor: 50000,
            totalSeats: 20,
          },
        }),
      ),
    );
    expect(dupEventAttempts.filter((r) => r.status === 201).length).toBe(1);
    expect(dupEventAttempts.filter((r) => r.status === 409).length).toBe(4);

    // Concurrent duplicate user registration
    const dupRegAttempts = await Promise.all(
      Array.from({ length: 5 }, (_, i) =>
        apiFetch("/api/auth/register", {
          method: "POST",
          body: {
            name: `Dup ${i}`,
            email: "race.user@eventra.test",
            password: "Password123",
          },
        }),
      ),
    );
    expect(dupRegAttempts.filter((r) => r.status === 201).length).toBe(1);
    expect(dupRegAttempts.filter((r) => r.status === 409).length).toBe(4);
  });
});
