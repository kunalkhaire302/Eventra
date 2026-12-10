import { webcrypto } from "node:crypto";

const PBKDF2_ITERATIONS = 100_000;

function toBase64(bytes) {
  return Buffer.from(bytes).toString("base64");
}

async function hashPassword(password) {
  const salt = new Uint8Array(16);
  webcrypto.getRandomValues(salt);
  const keyMaterial = await webcrypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const derived = await webcrypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: PBKDF2_ITERATIONS },
    keyMaterial,
    256,
  );
  return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${toBase64(salt)}$${toBase64(new Uint8Array(derived))}`;
}

function sqlStr(value) {
  if (value === null || value === undefined) return "NULL";
  return `'${String(value).replace(/'/g, "''")}'`;
}

function daysFromNowIso(days, hourUtc = 13) {
  const d = new Date(Date.now() + days * 86_400_000);
  d.setUTCHours(hourUtc, 30, 0, 0);
  return d.toISOString();
}

export async function buildSeedStatements(options = {}) {
  const adminEmail = (options.adminEmail || process.env.ADMIN_SEED_EMAIL || "admin@eventra.local")
    .trim()
    .toLowerCase();
  const adminPassword = options.adminPassword || process.env.ADMIN_SEED_PASSWORD || "AdminPass123!";
  const adminName = options.adminName || process.env.ADMIN_SEED_NAME || "Eventra Admin";

  const userEmail = (options.userEmail || process.env.DEMO_USER_EMAIL || "alex@eventra.local")
    .trim()
    .toLowerCase();
  const userPassword = options.userPassword || process.env.DEMO_USER_PASSWORD || "UserPass123!";
  const userName = options.userName || process.env.DEMO_USER_NAME || "Alex Mercer";

  const includeDemoUser = options.includeDemoUser !== false;

  const adminId = "00000000-0000-4000-8000-000000000001";
  const userId = "00000000-0000-4000-8000-000000000002";
  const nowIso = new Date().toISOString();
  const pastBookedIso = new Date(Date.now() - 10 * 86_400_000).toISOString();

  const adminHash = await hashPassword(adminPassword);
  const userHash = await hashPassword(userPassword);

  const stmts = [];

  stmts.push(`
    INSERT INTO users (id, name, email, password_hash, role, created_at, updated_at)
    VALUES (${sqlStr(adminId)}, ${sqlStr(adminName)}, ${sqlStr(adminEmail)}, ${sqlStr(adminHash)}, 'ADMIN', ${sqlStr(nowIso)}, ${sqlStr(nowIso)})
    ON CONFLICT(email) DO UPDATE SET
      name = excluded.name,
      password_hash = excluded.password_hash,
      role = 'ADMIN',
      updated_at = excluded.updated_at;
  `);

  if (includeDemoUser) {
    stmts.push(`
      INSERT INTO users (id, name, email, password_hash, role, created_at, updated_at)
      VALUES (${sqlStr(userId)}, ${sqlStr(userName)}, ${sqlStr(userEmail)}, ${sqlStr(userHash)}, 'USER', ${sqlStr(nowIso)}, ${sqlStr(nowIso)})
      ON CONFLICT(email) DO UPDATE SET
        name = excluded.name,
        password_hash = excluded.password_hash,
        role = 'USER',
        updated_at = excluded.updated_at;
    `);
  }

  const events = [
    {
      id: "10000000-0000-4000-8000-000000000001",
      code: "EVT-CONF-BLR27",
      name: "India Edge & Cloud Systems Summit",
      desc: "Two-day engineering conference covering distributed SQL, WebAssembly runtimes, and resilient API design with live architecture clinics.",
      venue: "KTPO Convention Center, Whitefield, Bengaluru",
      category: "CONFERENCE",
      startsAt: daysFromNowIso(12, 4),
      priceMinor: 249900,
      totalSeats: 180,
      availableSeats: 180,
      imageUrl: "/images/events/technology/india-edge-cloud-summit.webp",
    },
    {
      id: "10000000-0000-4000-8000-000000000002",
      code: "EVT-CONC-MUM27",
      name: "Monsoon Acoustic Sessions Live",
      desc: "An open-air evening concert featuring indie acoustic ensembles, brass arrangements, and curated sound design.",
      venue: "Mahalaxmi Lawns, Mumbai",
      category: "CONCERT",
      startsAt: daysFromNowIso(7, 13),
      priceMinor: 149900,
      totalSeats: 80,
      availableSeats: 80,
      imageUrl: "/images/events/music/monsoon-acoustic-sessions.webp",
    },
    {
      id: "10000000-0000-4000-8000-000000000003",
      code: "EVT-SPRT-DEL27",
      name: "Capital T20 Floodlight Clash",
      desc: "High-intensity evening franchise cricket exhibition under floodlights with full stadium hospitality zones.",
      venue: "Arun Jaitley Stadium, New Delhi",
      category: "SPORTS",
      startsAt: daysFromNowIso(18, 14),
      priceMinor: 179900,
      totalSeats: 250,
      availableSeats: 250,
      imageUrl: "/images/events/sports/capital-t20-floodlight-clash.webp",
    },
    {
      id: "10000000-0000-4000-8000-000000000004",
      code: "EVT-THTR-CHN27",
      name: "The Glass Veranda — Stage Play",
      desc: "Critically acclaimed contemporary theatre production exploring memory, craft, and urban life in three acts.",
      venue: "Museum Theatre, Egmore, Chennai",
      category: "THEATRE",
      startsAt: daysFromNowIso(5, 13),
      priceMinor: 89900,
      totalSeats: 5,
      availableSeats: 5,
      imageUrl: "/images/events/entertainment/the-glass-veranda-play.webp",
    },
    {
      id: "10000000-0000-4000-8000-000000000005",
      code: "EVT-WKSH-HYD27",
      name: "Zero-Downtime TypeScript TDD Workshop",
      desc: "Hands-on full-day practitioner workshop on Red-Green-Refactor workflows, database invariants, and Playwright verification.",
      venue: "T-Hub Phase 2, Madhapur, Hyderabad",
      category: "WORKSHOP",
      startsAt: daysFromNowIso(9, 4),
      priceMinor: 129900,
      totalSeats: 2,
      availableSeats: 2,
      imageUrl: "/images/events/workshops/typescript-tdd-workshop.webp",
    },
    {
      id: "10000000-0000-4000-8000-000000000006",
      code: "EVT-FEST-PUN27",
      name: "Deccan Crafts & Culinary Festival",
      desc: "Weekend celebration of regional artisans, independent bookbinders, specialty coffee roasters, and evening folk performances.",
      venue: "Balgandharva Grounds, Pune",
      category: "FESTIVAL",
      startsAt: daysFromNowIso(24, 5),
      priceMinor: 49900,
      totalSeats: 300,
      availableSeats: 300,
      imageUrl: "/images/events/culture/deccan-crafts-culinary-festival.webp",
    },
    {
      id: "10000000-0000-4000-8000-000000000007",
      code: "EVT-PAST-BLR26",
      name: "Winter Symphony Retrospective (Past Demo)",
      desc: "Completed past-date concert seeded for administrator history and past-booking verification.",
      venue: "Chowdiah Memorial Hall, Bengaluru",
      category: "CONCERT",
      startsAt: daysFromNowIso(-5, 13),
      priceMinor: 119900,
      totalSeats: 60,
      availableSeats: 60,
      imageUrl: "/images/events/music/winter-symphony-retrospective.webp",
    },
  ];

  for (const e of events) {
    stmts.push(`
      INSERT INTO events (
        id, event_code, name, description, venue, category, starts_at,
        ticket_price_minor, total_seats, available_seats, image_url,
        created_by, deleted_at, created_at, updated_at
      )
      SELECT
        ${sqlStr(e.id)}, ${sqlStr(e.code)}, ${sqlStr(e.name)}, ${sqlStr(e.desc)},
        ${sqlStr(e.venue)}, ${sqlStr(e.category)}, ${sqlStr(e.startsAt)},
        ${e.priceMinor}, ${e.totalSeats}, ${e.availableSeats}, ${sqlStr(e.imageUrl)},
        ${sqlStr(adminId)}, NULL, ${sqlStr(nowIso)}, ${sqlStr(nowIso)}
      WHERE NOT EXISTS (SELECT 1 FROM events WHERE id = ${sqlStr(e.id)} OR event_code = ${sqlStr(e.code)});
    `);
    // Upgrade legacy SVG seed image URLs cleanly without altering bookings, seats, or custom URLs
    stmts.push(`
      UPDATE events
      SET image_url = ${sqlStr(e.imageUrl)}, updated_at = ${sqlStr(nowIso)}
      WHERE id = ${sqlStr(e.id)}
        AND (image_url IS NULL OR image_url LIKE '/images/events/%.svg');
    `);
  }

  if (includeDemoUser) {
    // 1) Confirmed booking on EVT-CONF-BLR27 (2 tickets)
    stmts.push(`
      INSERT INTO bookings (
        id, booking_reference, user_id, event_id, tickets,
        unit_price_minor, total_price_minor, status,
        booked_at, cancelled_at, created_at, updated_at
      )
      SELECT
        '20000000-0000-4000-8000-000000000001', 'EVT-SEED001', ${sqlStr(userId)},
        '10000000-0000-4000-8000-000000000001', 2, 249900, 499800, 'CONFIRMED',
        ${sqlStr(nowIso)}, NULL, ${sqlStr(nowIso)}, ${sqlStr(nowIso)}
      WHERE NOT EXISTS (SELECT 1 FROM bookings WHERE id = '20000000-0000-4000-8000-000000000001');
    `);

    // 2) Confirmed booking selling out EVT-WKSH-HYD27 (all 2 seats)
    stmts.push(`
      INSERT INTO bookings (
        id, booking_reference, user_id, event_id, tickets,
        unit_price_minor, total_price_minor, status,
        booked_at, cancelled_at, created_at, updated_at
      )
      SELECT
        '20000000-0000-4000-8000-000000000002', 'EVT-SEED002', ${sqlStr(userId)},
        '10000000-0000-4000-8000-000000000005', 2, 129900, 259800, 'CONFIRMED',
        ${sqlStr(nowIso)}, NULL, ${sqlStr(nowIso)}, ${sqlStr(nowIso)}
      WHERE NOT EXISTS (SELECT 1 FROM bookings WHERE id = '20000000-0000-4000-8000-000000000002');
    `);

    // 3) Confirmed then cancelled booking on EVT-CONC-MUM27
    stmts.push(`
      INSERT INTO bookings (
        id, booking_reference, user_id, event_id, tickets,
        unit_price_minor, total_price_minor, status,
        booked_at, cancelled_at, created_at, updated_at
      )
      SELECT
        '20000000-0000-4000-8000-000000000003', 'EVT-SEED003', ${sqlStr(userId)},
        '10000000-0000-4000-8000-000000000002', 3, 149900, 449700, 'CONFIRMED',
        ${sqlStr(nowIso)}, NULL, ${sqlStr(nowIso)}, ${sqlStr(nowIso)}
      WHERE NOT EXISTS (SELECT 1 FROM bookings WHERE id = '20000000-0000-4000-8000-000000000003');
    `);
    stmts.push(`
      UPDATE bookings
      SET status = 'CANCELLED', cancelled_at = ${sqlStr(nowIso)}, updated_at = ${sqlStr(nowIso)}
      WHERE id = '20000000-0000-4000-8000-000000000003' AND status = 'CONFIRMED';
    `);

    // 4) Nearly sold-out event EVT-THTR-CHN27 (book 2 of 5 -> 3 left)
    stmts.push(`
      INSERT INTO bookings (
        id, booking_reference, user_id, event_id, tickets,
        unit_price_minor, total_price_minor, status,
        booked_at, cancelled_at, created_at, updated_at
      )
      SELECT
        '20000000-0000-4000-8000-000000000004', 'EVT-SEED004', ${sqlStr(userId)},
        '10000000-0000-4000-8000-000000000004', 2, 89900, 179800, 'CONFIRMED',
        ${sqlStr(nowIso)}, NULL, ${sqlStr(nowIso)}, ${sqlStr(nowIso)}
      WHERE NOT EXISTS (SELECT 1 FROM bookings WHERE id = '20000000-0000-4000-8000-000000000004');
    `);

    // 5) Historical confirmed booking on past event (booked_at < starts_at)
    stmts.push(`
      INSERT INTO bookings (
        id, booking_reference, user_id, event_id, tickets,
        unit_price_minor, total_price_minor, status,
        booked_at, cancelled_at, created_at, updated_at
      )
      SELECT
        '20000000-0000-4000-8000-000000000005', 'EVT-SEED005', ${sqlStr(userId)},
        '10000000-0000-4000-8000-000000000007', 2, 119900, 239800, 'CONFIRMED',
        ${sqlStr(pastBookedIso)}, NULL, ${sqlStr(pastBookedIso)}, ${sqlStr(pastBookedIso)}
      WHERE NOT EXISTS (SELECT 1 FROM bookings WHERE id = '20000000-0000-4000-8000-000000000005');
    `);
  }

  return stmts.map((s) => s.trim()).join("\n");
}
