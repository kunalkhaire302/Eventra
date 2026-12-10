/**
 * Executes parallel HTTP concurrency scenarios against a live Eventra server
 * (staging Worker or local `wrangler dev`). Never run destructive load tests
 * against production.
 *
 * Usage:
 *   BASE_URL=https://eventra-staging.kunalkhaire302.workers.dev node scripts/verify-staging-concurrency.mjs
 */

const BASE_URL = (process.env.BASE_URL || "http://127.0.0.1:8787").replace(/\/$/, "");
const ORIGIN = new URL(BASE_URL).origin;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@eventra.local";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "AdminPass123!";
const RUN_ID = Date.now().toString(36).toUpperCase();

function extractSessionCookie(res) {
  const setCookie = res.headers.get("set-cookie");
  if (!setCookie) return null;
  const match = setCookie.match(/eventra_session=([^;]+)/);
  return match ? `eventra_session=${match[1]}` : null;
}

async function apiRequest(path, { method = "GET", body, cookie } = {}) {
  const headers = {
    "Content-Type": "application/json",
    "X-Requested-With": "Eventra",
    Origin: ORIGIN,
  };
  if (cookie) {
    headers.Cookie = cookie;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }

  return {
    status: response.status,
    json,
    cookie: extractSessionCookie(response) ?? cookie ?? null,
  };
}

function assertCondition(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function registerCustomer(suffix) {
  const email = `conc.${RUN_ID.toLowerCase()}.${suffix}@eventra.test`;
  const res = await apiRequest("/api/auth/register", {
    method: "POST",
    body: {
      name: `Concurrency User ${suffix}`,
      email,
      password: "ConcUser123!",
    },
  });
  assertCondition(
    res.status === 201 && res.cookie,
    `Expected customer registration 201 + cookie for ${email}, got ${res.status}`,
  );
  return { email, cookie: res.cookie, user: res.json.data.user };
}

async function createTempEvent(adminCookie, suffix, totalSeats, ticketPriceMinor = 150000) {
  const startsAt = new Date(Date.now() + 14 * 86_400_000).toISOString();
  const res = await apiRequest("/api/events", {
    method: "POST",
    cookie: adminCookie,
    body: {
      eventCode: `CONC-${RUN_ID}-${suffix}`,
      name: `Concurrency Test ${suffix}`,
      description: "Automated concurrency test event verifying D1 atomic invariants.",
      venue: "Staging QA Hall, Bengaluru",
      category: "CONFERENCE",
      startsAt,
      ticketPriceMinor,
      totalSeats,
    },
  });
  assertCondition(
    res.status === 201,
    `Expected create event 201 for ${suffix}, got ${res.status}: ${JSON.stringify(res.json)}`,
  );
  return res.json.data;
}

async function main() {
  const report = {
    baseUrl: BASE_URL,
    executedAt: new Date().toISOString(),
    scenarios: {},
  };

  // 0. Health & Readiness
  const health = await apiRequest("/api/health");
  const ready = await apiRequest("/api/ready");
  assertCondition(health.status === 200, `Health returned ${health.status}`);
  assertCondition(ready.status === 200, `Ready returned ${ready.status}`);

  // Login admin
  const adminLogin = await apiRequest("/api/auth/login", {
    method: "POST",
    body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
  });
  assertCondition(
    adminLogin.status === 200 && adminLogin.cookie,
    `Admin login failed (${adminLogin.status})`,
  );
  const adminCookie = adminLogin.cookie;

  // Create isolated customer sessions (keep total auth requests well below 10/min rate limit)
  const users = [];
  for (let i = 0; i < 4; i += 1) {
    users.push(await registerCustomer(`u${i + 1}`));
  }

  // Scenario 1: Last-seat competition (20 parallel bookings for 1 seat)
  const lastSeatEvt = await createTempEvent(adminCookie, "LAST1", 1);
  const lastSeatReqs = Array.from({ length: 20 }, (_, i) =>
    apiRequest(`/api/events/${lastSeatEvt.id}/book`, {
      method: "POST",
      cookie: users[i % users.length].cookie,
      body: { tickets: 1 },
    }),
  );
  const lastSeatRes = await Promise.all(lastSeatReqs);
  const lastSeatSuccess = lastSeatRes.filter((r) => r.status === 201);
  const lastSeatRejects = lastSeatRes.filter((r) => r.status === 409);
  const lastSeatCheck = await apiRequest(`/api/events/${lastSeatEvt.id}`, {
    cookie: adminCookie,
  });
  assertCondition(
    lastSeatSuccess.length === 1,
    `Last-seat expected 1 winner, got ${lastSeatSuccess.length}`,
  );
  assertCondition(
    lastSeatRejects.length === 19,
    `Last-seat expected 19 conflicts, got ${lastSeatRejects.length}`,
  );
  assertCondition(
    lastSeatCheck.json.data.availableSeats === 0,
    `Last-seat availableSeats expected 0, got ${lastSeatCheck.json.data.availableSeats}`,
  );
  report.scenarios.lastSeatCompetition = {
    attempts: 20,
    succeeded: lastSeatSuccess.length,
    rejected409: lastSeatRejects.length,
    remainingSeats: lastSeatCheck.json.data.availableSeats,
    passed: true,
  };

  // Scenario 2: Multi-ticket competition (5 seats; two concurrent 4-ticket requests)
  const multiEvt = await createTempEvent(adminCookie, "MULTI5", 5);
  const multiRes = await Promise.all([
    apiRequest(`/api/events/${multiEvt.id}/book`, {
      method: "POST",
      cookie: users[0].cookie,
      body: { tickets: 4 },
    }),
    apiRequest(`/api/events/${multiEvt.id}/book`, {
      method: "POST",
      cookie: users[1].cookie,
      body: { tickets: 4 },
    }),
  ]);
  const multiWins = multiRes.filter((r) => r.status === 201).length;
  const multiFails = multiRes.filter((r) => r.status === 409).length;
  const multiCheck = await apiRequest(`/api/events/${multiEvt.id}`, {
    cookie: adminCookie,
  });
  assertCondition(multiWins === 1 && multiFails === 1, `Multi-ticket wins=${multiWins} fails=${multiFails}`);
  assertCondition(
    multiCheck.json.data.availableSeats === 1,
    `Multi-ticket remaining seats expected 1, got ${multiCheck.json.data.availableSeats}`,
  );
  report.scenarios.multiTicketCompetition = {
    succeeded: multiWins,
    rejected409: multiFails,
    remainingSeats: multiCheck.json.data.availableSeats,
    passed: true,
  };

  // Scenario 3: Duplicate concurrent cancellation (5 parallel cancels on 1 confirmed booking)
  const dupCancelEvt = await createTempEvent(adminCookie, "CANCEL5", 10);
  const bookForCancel = await apiRequest(`/api/events/${dupCancelEvt.id}/book`, {
    method: "POST",
    cookie: users[2].cookie,
    body: { tickets: 3 },
  });
  assertCondition(bookForCancel.status === 201, "Booking before duplicate cancel failed");
  const bookingId = bookForCancel.json.data.id;
  const cancelReqs = Array.from({ length: 5 }, () =>
    apiRequest(`/api/bookings/${bookingId}/cancel`, {
      method: "POST",
      cookie: users[2].cookie,
    }),
  );
  const cancelRes = await Promise.all(cancelReqs);
  const cancelWins = cancelRes.filter((r) => r.status === 200).length;
  const cancelConflicts = cancelRes.filter((r) => r.status === 409).length;
  const dupCancelCheck = await apiRequest(`/api/events/${dupCancelEvt.id}`, {
    cookie: adminCookie,
  });
  assertCondition(cancelWins === 1, `Duplicate cancel wins expected 1, got ${cancelWins}`);
  assertCondition(cancelConflicts === 4, `Duplicate cancel 409 expected 4, got ${cancelConflicts}`);
  assertCondition(
    dupCancelCheck.json.data.availableSeats === 10,
    `Duplicate cancel seats expected 10, got ${dupCancelCheck.json.data.availableSeats}`,
  );
  report.scenarios.duplicateCancellation = {
    attempts: 5,
    succeeded: cancelWins,
    rejected409: cancelConflicts,
    restoredSeats: dupCancelCheck.json.data.availableSeats,
    passed: true,
  };

  // Scenario 4: Booking + Add-Seats overlap + Price Update snapshot preservation
  const addSeatsEvt = await createTempEvent(adminCookie, "ADDSEAT", 10, 100000);
  const [bookDuringUpdate, addSeatsRes, priceUpdateRes] = await Promise.all([
    apiRequest(`/api/events/${addSeatsEvt.id}/book`, {
      method: "POST",
      cookie: users[3].cookie,
      body: { tickets: 2 },
    }),
    apiRequest(`/api/events/${addSeatsEvt.id}/add-seats`, {
      method: "POST",
      cookie: adminCookie,
      body: { seats: 5 },
    }),
    apiRequest(`/api/events/${addSeatsEvt.id}`, {
      method: "PUT",
      cookie: adminCookie,
      body: { ticketPriceMinor: 125000 },
    }),
  ]);
  assertCondition(bookDuringUpdate.status === 201, "Concurrent book during add-seats failed");
  assertCondition(addSeatsRes.status === 200, "Concurrent add-seats failed");
  assertCondition(priceUpdateRes.status === 200, "Concurrent price update failed");
  const afterOverlap = await apiRequest(`/api/events/${addSeatsEvt.id}`, {
    cookie: adminCookie,
  });
  assertCondition(
    afterOverlap.json.data.totalSeats === 15 && afterOverlap.json.data.availableSeats === 13,
    `Expected total=15 available=13, got ${afterOverlap.json.data.totalSeats}/${afterOverlap.json.data.availableSeats}`,
  );
  report.scenarios.bookingAddSeatsAndPriceOverlap = {
    totalSeats: afterOverlap.json.data.totalSeats,
    availableSeats: afterOverlap.json.data.availableSeats,
    bookingUnitPriceMinor: bookDuringUpdate.json.data.unitPriceMinor,
    updatedEventPriceMinor: afterOverlap.json.data.ticketPriceMinor,
    passed: true,
  };

  // Scenario 5: Booking vs Soft-Delete race
  const deleteRaceEvt = await createTempEvent(adminCookie, "DELRACE", 5);
  const [raceBook, raceDel] = await Promise.all([
    apiRequest(`/api/events/${deleteRaceEvt.id}/book`, {
      method: "POST",
      cookie: users[0].cookie,
      body: { tickets: 1 },
    }),
    apiRequest(`/api/events/${deleteRaceEvt.id}`, {
      method: "DELETE",
      cookie: adminCookie,
    }),
  ]);
  const raceCheck = await apiRequest(`/api/admin/events`, { cookie: adminCookie });
  const stillExists = raceCheck.json.data.events.find((e) => e.id === deleteRaceEvt.id);
  const invariantHolds =
    (raceDel.status === 200 && raceBook.status !== 201 && !stillExists) ||
    (raceBook.status === 201 && raceDel.status === 409 && stillExists?.availableSeats === 4);
  assertCondition(invariantHolds, `Delete vs booking invariant violated: book=${raceBook.status}, del=${raceDel.status}`);
  report.scenarios.bookingVsDeletion = {
    bookStatus: raceBook.status,
    deleteStatus: raceDel.status,
    passed: true,
  };

  // Scenario 6: Concurrent duplicate event-code creation
  const dupCode = `CONC-${RUN_ID}-DUPCODE`;
  const dupEvtPayload = {
    eventCode: dupCode,
    name: "Concurrent Event Code Check",
    description: "Validates unique eventCode DB constraint under parallel creates.",
    venue: "QA Auditorium",
    category: "WORKSHOP",
    startsAt: new Date(Date.now() + 20 * 86_400_000).toISOString(),
    ticketPriceMinor: 50000,
    totalSeats: 20,
  };
  const dupEvtRes = await Promise.all([
    apiRequest("/api/events", { method: "POST", cookie: adminCookie, body: dupEvtPayload }),
    apiRequest("/api/events", {
      method: "POST",
      cookie: adminCookie,
      body: { ...dupEvtPayload, eventCode: dupCode.toLowerCase() },
    }),
  ]);
  const dupEvtWins = dupEvtRes.filter((r) => r.status === 201);
  const dupEvtRejects = dupEvtRes.filter((r) => r.status === 409);
  assertCondition(dupEvtWins.length === 1 && dupEvtRejects.length === 1, "Duplicate event code race failed");
  report.scenarios.concurrentDuplicateEventCode = {
    created: dupEvtWins.length,
    rejected409: dupEvtRejects.length,
    passed: true,
  };

  // Scenario 7: Concurrent duplicate email registration
  const dupEmail = `conc.dup.${RUN_ID.toLowerCase()}@eventra.test`;
  const dupRegRes = await Promise.all([
    apiRequest("/api/auth/register", {
      method: "POST",
      body: { name: "Dup User One", email: dupEmail, password: "DupPassword123!" },
    }),
    apiRequest("/api/auth/register", {
      method: "POST",
      body: { name: "Dup User Two", email: dupEmail.toUpperCase(), password: "DupPassword123!" },
    }),
  ]);
  const dupRegWins = dupRegRes.filter((r) => r.status === 201).length;
  const dupRegFails = dupRegRes.filter((r) => r.status === 409).length;
  assertCondition(dupRegWins === 1 && dupRegFails === 1, "Concurrent duplicate email registration failed");
  report.scenarios.concurrentDuplicateEmail = {
    created: dupRegWins,
    rejected409: dupRegFails,
    passed: true,
  };

  // Clean up unbooked / zero-confirmed-booking temporary events created during concurrency tests
  await apiRequest(`/api/events/${dupCancelEvt.id}`, { method: "DELETE", cookie: adminCookie });
  if (dupEvtWins[0]?.json?.data?.id) {
    await apiRequest(`/api/events/${dupEvtWins[0].json.data.id}`, {
      method: "DELETE",
      cookie: adminCookie,
    });
  }

  console.log(JSON.stringify(report, null, 2));
}

main().catch((err) => {
  console.error("Staging concurrency verification failed:", err);
  process.exit(1);
});
