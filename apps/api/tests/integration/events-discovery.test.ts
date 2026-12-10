import { beforeEach, describe, expect, it } from "vitest";
import {
  apiFetch,
  futureIso,
  getTestEnv,
  pastIso,
  resetDatabase,
  seedUser,
} from "../helpers/testDb.js";

describe("Event Discovery & Server-Side Search (D1 + Workers)", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  async function seedCatalog(adminId: string) {
    const { DB } = getTestEnv();
    const nowIso = new Date().toISOString();
    const rows = [
      {
        id: crypto.randomUUID(),
        code: "CONF-BLR-1",
        name: "India Cloud Native Summit",
        desc: "Engineering conference on distributed edge systems.",
        venue: "BIEC Bengaluru",
        cat: "CONFERENCE",
        startsAt: futureIso(5),
        price: 199900,
        total: 100,
        avail: 40,
        deletedAt: null,
      },
      {
        id: crypto.randomUUID(),
        code: "CONC-MUM-1",
        name: "Monsoon Acoustic Night",
        desc: "Live indie music under the stars in Mumbai.",
        venue: "Mahalaxmi Lawns, Mumbai",
        cat: "CONCERT",
        startsAt: futureIso(12),
        price: 99900,
        total: 200,
        avail: 0, // Sold out
        deletedAt: null,
      },
      {
        id: crypto.randomUUID(),
        code: "SPRT-DEL-1",
        name: "Capital T20 Clash",
        desc: "Evening franchise cricket exhibition match.",
        venue: "Arun Jaitley Stadium, Delhi",
        cat: "SPORTS",
        startsAt: futureIso(20),
        price: 149900,
        total: 500,
        avail: 250,
        deletedAt: null,
      },
      {
        id: crypto.randomUUID(),
        code: "PAST-MUM-1",
        name: "Archived Jazz Evening",
        desc: "Already concluded event excluded from customer discovery.",
        venue: "NCPA Mumbai",
        cat: "CONCERT",
        startsAt: pastIso(6),
        price: 120000,
        total: 80,
        avail: 10,
        deletedAt: null,
      },
      {
        id: crypto.randomUUID(),
        code: "DEL-BLR-1",
        name: "Deleted Workshop",
        desc: "Soft-deleted workshop excluded from discovery.",
        venue: "Indiranagar, Bengaluru",
        cat: "WORKSHOP",
        startsAt: futureIso(8),
        price: 50000,
        total: 30,
        avail: 30,
        deletedAt: nowIso,
      },
    ];

    for (const r of rows) {
      await DB.prepare(
        `INSERT INTO events (id, event_code, name, description, venue, category, starts_at, ticket_price_minor, total_seats, available_seats, image_url, created_by, deleted_at, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, NULL, ?11, ?12, ?13, ?13)`,
      )
        .bind(
          r.id,
          r.code,
          r.name,
          r.desc,
          r.venue,
          r.cat,
          r.startsAt,
          r.price,
          r.total,
          r.avail,
          adminId,
          r.deletedAt,
          nowIso,
        )
        .run();
    }
  }

  it("lists only upcoming non-deleted events on GET /api/events for authenticated users", async () => {
    const admin = await seedUser({ name: "Admin", email: "admin@eventra.test", role: "ADMIN" });
    const user = await seedUser({ name: "User", email: "user@eventra.test", role: "USER" });
    await seedCatalog(admin.id);

    const unauth = await apiFetch("/api/events");
    expect(unauth.status).toBe(401);

    const res = await apiFetch("/api/events", { cookie: user.cookie });
    expect(res.status).toBe(200);
    const body = (await res.json()) as { data: { events: Array<{ eventCode: string }> } };
    expect(body.data.events.map((e) => e.eventCode)).toEqual([
      "CONF-BLR-1",
      "CONC-MUM-1",
      "SPRT-DEL-1",
    ]);
  });

  it("filters by q/name, venue, category, price range, date range, availableOnly, and sorts deterministically", async () => {
    const admin = await seedUser({ name: "Admin", email: "admin@eventra.test", role: "ADMIN" });
    const user = await seedUser({ name: "User", email: "user@eventra.test", role: "USER" });
    await seedCatalog(admin.id);

    // Search by venue case-insensitively
    const bengaluru = await apiFetch("/api/events/search?venue=bengaluru", { cookie: user.cookie });
    expect(bengaluru.status).toBe(200);
    const blrBody = (await bengaluru.json()) as {
      data: { events: Array<{ eventCode: string }>; pagination: { totalItems: number } };
    };
    expect(blrBody.data.pagination.totalItems).toBe(1);
    expect(blrBody.data.events[0]?.eventCode).toBe("CONF-BLR-1");

    // Combined filter: price 1000..2000 INR + availableOnly=true + sort=price_asc
    const filtered = await apiFetch(
      "/api/events/search?minPrice=1000&maxPrice=2000&availableOnly=true&sort=price_asc",
      { cookie: user.cookie },
    );
    expect(filtered.status).toBe(200);
    const fBody = (await filtered.json()) as {
      data: { events: Array<{ eventCode: string }> };
    };
    expect(fBody.data.events.map((e) => e.eventCode)).toEqual(["SPRT-DEL-1", "CONF-BLR-1"]);

    // Category + date range filter
    const start = futureIso(10);
    const end = futureIso(15);
    const catDate = await apiFetch(
      `/api/events/search?category=CONCERT&startDate=${encodeURIComponent(start)}&endDate=${encodeURIComponent(end)}`,
      { cookie: user.cookie },
    );
    expect(catDate.status).toBe(200);
    const cBody = (await catDate.json()) as { data: { events: Array<{ eventCode: string }> } };
    expect(cBody.data.events.map((e) => e.eventCode)).toEqual(["CONC-MUM-1"]);

    // Pagination
    const paged = await apiFetch("/api/events/search?page=2&limit=2", { cookie: user.cookie });
    expect(paged.status).toBe(200);
    const pBody = (await paged.json()) as {
      data: {
        events: Array<{ eventCode: string }>;
        pagination: { page: number; limit: number; totalItems: number; totalPages: number };
      };
    };
    expect(pBody.data.events.length).toBe(1);
    expect(pBody.data.pagination).toEqual({
      page: 2,
      limit: 2,
      totalItems: 3,
      totalPages: 2,
    });
  });

  it("rejects inverted price/date ranges and malformed query parameters", async () => {
    const user = await seedUser({ name: "User", email: "user@eventra.test", role: "USER" });

    const invertedPrice = await apiFetch("/api/events/search?minPrice=2000&maxPrice=500", {
      cookie: user.cookie,
    });
    expect(invertedPrice.status).toBe(400);

    const invertedDate = await apiFetch(
      `/api/events/search?startDate=${encodeURIComponent(futureIso(15))}&endDate=${encodeURIComponent(futureIso(5))}`,
      { cookie: user.cookie },
    );
    expect(invertedDate.status).toBe(400);

    const badPrice = await apiFetch("/api/events/search?minPrice=abc", { cookie: user.cookie });
    expect(badPrice.status).toBe(400);
  });
});
