# Eventra — Automated Test & Verification Report

- **Execution Date:** 2026-12-10
- **Environment:** Windows (`Node.js v24.18.0`, `npm v11.16.0`), Cloudflare Workers Vitest runtime (`@cloudflare/vitest-plugin` + `workerd` + local D1 SQLite), `wrangler 4.173.0`, Playwright Chrome (`channel: "chrome"`)
- **Repository Commit Head:** Verified against workspace after commit `240f02f`

---

## 1. Executive Summary

| Suite | Command | Executed | Passed | Failed | Skipped | Coverage / Notes |
|---|---|---|---|---|---|---|
| **Backend (API + D1 Workers)** | `npm --workspace @eventra/api run test:coverage` | 36 | 36 | 0 | 0 | **96.06% Lines**, 95.66% Stmts, 81.31% Branches, 100% Functions (`reports/backend/index.html`) |
| **Frontend (React + RTL)** | `npm --workspace @eventra/web run test:coverage` | 18 | 18 | 0 | 0 | **80.36% Lines**, 79.54% Stmts, 75.62% Branches, 70.00% Functions (`reports/frontend/index.html`) |
| **End-to-End Browser (Playwright)** | `npm run test:e2e` | 3 | 3 | 0 | 0 | Customer, Admin & Security flows against `wrangler dev` + D1 (`33.2s`, `reports/e2e/html/index.html`) |
| **Parallel HTTP Concurrency (Local Worker)** | `scripts/verify-staging-concurrency.mjs` | 7 scenarios | 7 | 0 | 0 | Run against live `wrangler dev` HTTP server (`http://127.0.0.1:8791`) |
| **Static Type Checking** | `npm run typecheck` | 3 workspaces | Passed | 0 | 0 | Strict TypeScript (`shared`, `api`, `web`) |
| **Linting** | `npm run lint` | Workspace-wide | Passed | 0 | 0 | ESLint flat config (`0` errors, `0` warnings) |
| **Worker & Static Bundle Build** | `npm run build` | Client + Worker | Passed | 0 | 0 | 33 static assets; `2762.23 KiB` total / `527.88 KiB` gzip (`--dry-run`) |

---

## 2. Backend Test Suite Details (`apps/api`)

Command: `npm --workspace @eventra/api run test:coverage`

- **Test Files:** 9 passed (9 total)
- **Tests:** 36 passed (36 total)
- **Duration:** `40.65s`

### Breakdown by Module & Layer

1. **Unit Tests (`apps/api/tests/unit/`)**:
   - `health.test.ts` (3 tests): `/api/health`, `/api/ready` D1 probe, unknown `/api/*` JSON 404 handling.
   - `auth-crypto.test.ts` (3 tests): Web Crypto `PBKDF2-HMAC-SHA256` (`100,000` iterations, 16-byte random salt), invalid hash rejection, HS256 `jose` JWT signing & expiration handling.
   - `sqlite-errors.test.ts` (3 tests): Mapping SQLite `CHECK`, `UNIQUE`, and trigger `ABORT` messages to typed HTTP `AppError` responses.
2. **Integration Tests (`apps/api/tests/integration/`)**:
   - `auth.test.ts`: Registration with email normalization, duplicate email rejection (`409`), weak password rejection (`400`), role mass-assignment prevention (always `USER`), login verification, `HttpOnly` cookie session restoration (`/api/auth/me`), logout, CSRF header & `Origin` protection, and D1-backed authentication rate limiting (`429`).
   - `events-admin.test.ts`: Admin event creation (`201`), ordinary `USER` rejection (`403`), unique uppercase normalized `eventCode` enforcement (`409`), event updates (including preserving existing booking prices and rejecting past reschedules with confirmed bookings), safe soft-deletion policy (`409` when confirmed bookings exist; allowed otherwise), and atomic `/add-seats`.
   - `events-discovery.test.ts`: Upcoming-only non-deleted filtering on `/api/events`, case-insensitive server-side search (`q`, `name`, `venue`, `category`, date range, INR price range, `availableOnly`, `sort`, pagination), inverted range rejection (`400`).
   - `bookings.test.ts`: Transactional booking (`201`), exact remaining inventory booking, insufficient inventory / sold-out / past-event / boundary `startsAt <= now` rejections, non-positive/fractional quantity rejection, historical price snapshot preservation after admin price update, personal booking history (`/api/bookings/me`), owner-only cancellation (`/api/bookings/:id/cancel`), duplicate cancellation prevention (`409`), non-owner & admin-on-other-user cancellation rejection (`403`), post-start cancellation rejection (`409`), and retained cancelled booking records.
   - `security-and-edge-cases.test.ts`: OpenAPI `/api/openapi.json` validation, malformed JSON handling, HTTPS `Secure` cookie attribute, SQLite trigger invariant enforcement against direct mutations.
3. **Database Concurrency Tests (`apps/api/tests/concurrency/bookings-concurrency.test.ts`, 4 tests)**:
   - **Last-seat competition:** 20 simultaneous booking requests for 1 available seat -> exactly `1` `201 Created`, `19` `409` conflicts, `availableSeats === 0`.
   - **Multi-ticket competition:** 5 seats with simultaneous 4-ticket requests -> exactly `1` succeeds, `availableSeats === 1`.
   - **Concurrent duplicate cancellations:** Multiple simultaneous cancel requests -> inventory restored exactly once (`availableSeats` matches capacity), subsequent requests return `409`.
   - **Mixed operation overlap:** Concurrent bookings, cancellations, `add-seats`, price updates, and soft-deletion -> invariant `totalSeats = availableSeats + sum(CONFIRMED tickets)` holds after every run.

### Backend Coverage Breakdown (`v8`)

| Area | Statements | Branches | Functions | Lines |
|---|---|---|---|---|
| **All API Files** | **95.66%** | **81.31%** | **100%** | **96.06%** |
| `src/errors/` | 100% | 78.57% | 100% | 100% |
| `src/middleware/` | 91.11% | 73.41% | 100% | 92.18% |
| `src/modules/auth/` | 98.52% | 88.23% | 100% | 100% |
| `src/modules/bookings/` | 94.93% | 84.37% | 100% | 94.93% |
| `src/modules/events/` | 98.01% | 82.97% | 100% | 98.00% |
| `src/utils/` | 91.66% | 84.21% | 100% | 91.48% |

---

## 3. Frontend Test Suite Details (`apps/web`)

Command: `npm --workspace @eventra/web run test:coverage`

- **Test Files:** 8 passed (8 total)
- **Tests:** 18 passed (18 total)
- **Duration:** `25.81s`
- **Coverage:** **80.36% Lines**, 79.54% Statements, 75.62% Branches, 70.00% Functions (`reports/frontend/index.html`)

### Test Files Executed
- `src/tests/EventCard.test.tsx` (2 tests)
- `src/tests/AuthForms.test.tsx` (2 tests)
- `src/tests/BookingAndCancel.test.tsx` (2 tests)
- `src/tests/AdminDialogs.test.tsx` (1 test)
- `src/tests/EventsAndBookingsPages.test.tsx` (2 tests)
- `src/tests/AdminAndNavigation.test.tsx` (3 tests)
- `src/tests/RemainingPages.test.tsx` (3 tests)
- `src/tests/AdditionalCoverage.test.tsx` (3 tests)

---

## 4. End-to-End Browser Verification (`e2e/eventra.spec.ts`)

Command: `npm run test:e2e` (starts `wrangler dev` with fresh local D1 migrations + idempotent demo seed)

- **Browser Engine:** Chromium / Google Chrome (`channel: "chrome"`)
- **Executed:** 3 tests | **Passed:** 3 | **Failed:** 0 | **Duration:** `33.2s`
- **Console / Page Errors:** `0` unexpected `console.error` or `pageerror` events

### Verified Scenarios
1. **Customer End-to-End Flow:** Registration -> event discovery -> logout/login -> category & INR price filtering -> event details -> ticket quantity stepper (`2` tickets) -> transactional booking confirmation & booking reference display -> My Bookings inspection -> seat decrement verification -> booking cancellation dialog -> seat restoration & browser reload persistence.
2. **Administrator End-to-End Flow:** Admin login -> dashboard metrics & event management table -> create new event -> verify visibility in customer discovery -> edit event details -> atomic seat inventory addition -> duplicate event code rejection -> deletion block on event with confirmed bookings -> deletion of clean event -> responsive mobile viewport discovery (`375px`) & booking view (`390px`).
3. **Security End-to-End Flow:** Customer login -> direct navigation to `/admin` denied -> direct `POST /api/events` rejected (`403`) -> cross-user booking cancellation attempt rejected (`403`) without altering seat inventory.

---

## 5. Parallel HTTP Concurrency Verification (`scripts/verify-staging-concurrency.mjs`)

Executed via live HTTP `fetch` calls against local `wrangler dev` (`http://127.0.0.1:8791`):

| Scenario | Attempts / Operations | Outcome | Final Inventory State |
|---|---|---|---|
| Last-seat competition | 20 parallel `POST /book` (1 ticket) | `1` HTTP 201, `19` HTTP 409 | `0` seats remaining |
| Multi-ticket competition | 2 parallel `POST /book` (4 tickets on 5 seats) | `1` HTTP 201, `1` HTTP 409 | `1` seat remaining |
| Duplicate concurrent cancel | 5 parallel `POST /cancel` (3 tickets) | `1` HTTP 200, `4` HTTP 409 | `10` / `10` seats restored |
| Overlapping book + add-seats + price update | Concurrent `POST /book` (2) + `POST /add-seats` (5) + `PUT` price | All succeeded; booking kept old price (`100000`) | `totalSeats=15`, `availableSeats=13`, new price `125000` |
| Booking vs soft-delete race | Concurrent `POST /book` (1) + `DELETE` | `DELETE` won (`200`), `POST /book` returned `404` | Deleted cleanly without orphan booking |
| Concurrent duplicate event code | 2 parallel `POST /events` differing only in case | `1` HTTP 201, `1` HTTP 409 | Single event row created |
| Concurrent duplicate email | 2 parallel `POST /auth/register` differing in case | `1` HTTP 201, `1` HTTP 409 | Single user row created |

---

## 6. Remote Cloudflare Verification & Known Limitations

- **Verified Remotely:**
  - Cloudflare D1 databases provisioned: `eventra-staging-db` (`37127a90-b117-4ba1-a68e-c485c36ea1c7`) and `eventra-production-db` (`df624e8b-68ec-485b-9d6b-6ceec729b5dd`).
  - Remote `eventra-staging-db` migrated (`0001`–`0005` + `d1_migrations`) and seeded; invariant query confirmed `invariant_diff = 0` across all 7 events.
- **Pending / Blocked on Local CLI Auth:**
  - Remote Worker deployment (`npm run deploy:staging` and `npm run deploy:production`), remote Worker HTTP concurrency execution against `https://eventra-staging.kunalkhaire302.workers.dev`, and production D1 migration/deployment remain unexecuted because local `npx wrangler whoami` reports `You are not authenticated. Please run wrangler login.`
- **Known Runtime Trade-Offs & Limitations:**
  - Cloudflare Workers enforces a hard limit of `100,000` PBKDF2 iterations in `crypto.subtle.deriveBits` (`NotSupportedError` above 100k) alongside Free Plan 10ms CPU limits (`docs/DECISIONS.md` ADR-003).
  - Stateless JWT logout clears the HTTP-only cookie; without a server-side token revocation blocklist, a previously issued JWT remains cryptographically valid until its 24h `exp` (`docs/DECISIONS.md` ADR-004).
  - Local Playwright verification runs with `channel: "chrome"` (`msedge` crashes in the sandboxed Windows environment).
